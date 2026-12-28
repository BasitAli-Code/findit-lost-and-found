import re
from typing import Literal

import pandas as pd
from pydantic import BaseModel
from psycopg.rows import dict_row

from NLP.TF_IDF.matching import find_matches
from NLP.TF_IDF.preprocessing import clean_text, prepare_report_text
from datetime import date as Date
from uuid import uuid4

from fastapi import APIRouter, Depends, Form, HTTPException
from psycopg import Connection, Error

from database import get_db
from photos import photo_columns

router = APIRouter()


@router.post("/api/reports/{report_type}", status_code=201)
def submit_report(
    report_type: Literal["lost", "found"],
    item_name: str = Form(max_length=200),
    item_category: str = Form(max_length=100),
    description: str = Form(max_length=5000),
    location: str = Form(max_length=200),
    date: Date = Form(),
    phone_number: str = Form(max_length=30),
    color: str = Form("", max_length=100),
    brand_or_material: str = Form("", max_length=200),
    distinctive_features: str = Form("", max_length=1000),
    photos: str = Form("[]", max_length=4096),
    db: Connection = Depends(get_db),
):
    description = description.strip()
    phone_number = phone_number.strip()
    if not all(value.strip() for value in (item_name, item_category, location)):
        raise HTTPException(422, "Enter the item name, category and location.")
    if len(description) < 10:
        raise HTTPException(422, "Use at least 10 characters for the description.")
    if not re.fullmatch(r"\+?[\d ().-]{7,20}", phone_number) or sum(
        ch.isdigit() for ch in phone_number
    ) < 7:
        raise HTTPException(422, "Please enter a valid phone number.")
    report_id = report_type[0].upper() + uuid4().hex.upper()
    cleaned = clean_text(description)
    images = photo_columns(photos)

    try:
        with db.transaction():
            db.execute(
                """INSERT INTO private.lost_found_reports
                   (report_id, report_type, item_name, item_category, description,
                    location, date, color, brand_or_material, distinctive_features,
                    preprocessed_description, phone_number,
                    cloudinary_public_id, image_url, cloudinary_public_id_2, image_url_2)
                   VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
                (report_id, report_type, item_name.strip(), item_category.strip(), description,
                 location.strip(), date.isoformat(), color.strip(), brand_or_material.strip(),
                 distinctive_features.strip(), cleaned, phone_number, *images),
            )
            matches = match_report(db, read_report(db, report_id))
    except Error as exc:
        raise HTTPException(503, "Could not save the report. Please try again.") from exc
    return {"reportId": report_id, "matches": matches}

COLUMNS = """report_id, report_type, item_name, item_category, description,
             location, date, color, brand_or_material, distinctive_features,
             image_url, image_url_2"""


def public_report(row):
    row["image_urls"] = [url for url in (row.pop("image_url"), row.pop("image_url_2")) if url]
    return row


def read_report(db, report_id):
    with db.cursor(row_factory=dict_row) as cursor:
        cursor.execute(
            f"SELECT {COLUMNS} FROM private.lost_found_reports WHERE upper(report_id) = %s",
            (report_id.strip().upper(),),
        )
        row = cursor.fetchone()
    if not row:
        raise HTTPException(404, "Report ID not found.")
    return public_report(row)


def match_report(db, report):
    opposite = "found" if report["report_type"] == "lost" else "lost"
    with db.cursor(row_factory=dict_row) as cursor:
        cursor.execute(
            f"SELECT {COLUMNS}, phone_number FROM private.lost_found_reports WHERE report_type = %s",
            (opposite,),
        )
        candidates = cursor.fetchall()
    if not candidates:
        return []

    query = prepare_report_text({k: v or "" for k, v in report.items()})
    scores = find_matches(query, report["report_type"], pd.DataFrame(candidates))
    best = scores[scores.similarity_score >= 0.35].nlargest(5, "similarity_score")
    return [public_report(row) for row in best.to_dict("records")]


@router.get("/api/reports/{report_id}")
def get_report(report_id: str, db: Connection = Depends(get_db)):
    return read_report(db, report_id)


class MatchRequest(BaseModel):
    reportId: str


@router.post("/api/match")
def check_matches(request: MatchRequest, db: Connection = Depends(get_db)):
    report = read_report(db, request.reportId)
    return {"report": report, "matches": match_report(db, report)}
