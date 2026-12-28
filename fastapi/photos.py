import hashlib
import hmac
import os
import time
from uuid import uuid4

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field, TypeAdapter, ValidationError

router = APIRouter()


def credentials():
    cloud = os.getenv("CLOUDINARY_CLOUD_NAME", "").strip()
    key = os.getenv("CLOUDINARY_API_KEY", "").strip()
    secret = os.getenv("CLOUDINARY_API_SECRET", "").strip()
    if not all((cloud, key, secret)):
        raise HTTPException(503, "Photo uploads are not configured. You can submit without photos.")
    return cloud, key, secret


@router.post("/api/photos/sign")
def sign_upload():
    cloud, key, secret = credentials()
    params = {
        "overwrite": "false",
        "public_id": "findit/" + uuid4().hex,
        "timestamp": str(int(time.time())),
    }
    data = "&".join(f"{k}={v}" for k, v in sorted(params.items()))
    signature = hashlib.sha256((data + secret).encode()).hexdigest()
    return {"cloud": cloud, "fields": {**params, "api_key": key, "signature": signature}}


class Photo(BaseModel):
    public_id: str = Field(pattern=r"^findit/[a-f0-9]{32}$")
    version: int = Field(gt=0)
    signature: str = Field(pattern=r"^([a-f0-9]{40}|[a-f0-9]{64})$")
    secure_url: str


def photo_columns(raw):
    try:
        photos = TypeAdapter(list[Photo]).validate_json(raw)
    except ValidationError as exc:
        raise HTTPException(422, "Invalid photo details.") from exc
    if len(photos) > 2:
        raise HTTPException(422, "Choose up to two photos.")
    columns = [None] * 4
    for i, photo in enumerate(photos):
        cloud, _, secret = credentials()
        data = f"public_id={photo.public_id}&version={photo.version}{secret}"
        algorithm = "sha256" if len(photo.signature) == 64 else "sha1"
        expected = hashlib.new(algorithm, data.encode()).hexdigest()
        base = f"https://res.cloudinary.com/{cloud}/image/upload/v{photo.version}/{photo.public_id}"
        if not hmac.compare_digest(expected, photo.signature) or photo.secure_url not in [
            base + ext for ext in (".jpg", ".jpeg", ".png", ".webp")
        ]:
            raise HTTPException(422, "Could not verify the uploaded photo.")
        columns[2*i:2*i+2] = [photo.public_id, photo.secure_url]
    return columns
