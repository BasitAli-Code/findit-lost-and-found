import hashlib
import json
from math import isclose
from unittest.mock import patch
import sqlite3
from contextlib import contextmanager
from pathlib import Path

from fastapi.testclient import TestClient
from main import app
from database import get_db


class LocalDB:
    def __init__(self):
        self.conn = sqlite3.connect(":memory:", check_same_thread=False)
        self.conn.row_factory = lambda cur, row: dict(zip([c[0] for c in cur.description], row))
        schema = Path("fastapi/schema.sql").read_text()
        self.conn.execute(schema.split(";")[1].replace("private.", ""))
        for line in schema.splitlines():
            if "ADD COLUMN" in line:
                column = line.split("EXISTS ")[1].split()[0]
                self.conn.execute(f"ALTER TABLE lost_found_reports ADD COLUMN {column} text")
        self.conn.commit()

    def transaction(self):
        return self.conn

    @contextmanager
    def cursor(self, **kwargs):
        yield self

    def execute(self, sql, params):
        self.result = self.conn.execute(sql.replace("private.", "").replace("%s", "?"), params)

    def fetchone(self):
        return self.result.fetchone()

    def fetchall(self):
        return self.result.fetchall()


def test_reports():
    db = LocalDB()
    app.dependency_overrides[get_db] = lambda: db
    client = TestClient(app)
    try:
        assert client.get("/api/reports/unknown").status_code == 404
        assert client.post("/api/match", json={"reportId": "bad"}).status_code == 404
        data = dict(item_name="telescope", item_category="other", location="Library",
                    description="Purple telescope with engraved stars", date="2026-01-01",
                    phone_number="03001234567")
        assert client.post("/api/reports/lost", data={}).status_code == 422
        lost = client.post("/api/reports/lost", data=data).json()["reportId"]
        assert client.get(f"/api/reports/{lost.lower()}").json()["report_id"] == lost
        found = client.post("/api/reports/found", data=data).json()
        assert found["matches"][0]["report_id"] == lost
        assert isclose(found["matches"][0]["similarity_score_bert"], 1, abs_tol=1e-5)
        result = client.post("/api/match", json={"reportId": lost.lower()}).json()
        assert result["matches"][0]["report_id"] == found["reportId"]
        assert result["matches"][0]["image_urls"] == []
        match = result["matches"][0]
        assert isclose(match["similarity_score"],
                       (match["similarity_score_bert"] + match["similarity_score_tfidf"]) / 2)
        with patch.dict("os.environ", CLOUDINARY_CLOUD_NAME="demo",
                        CLOUDINARY_API_KEY="test", CLOUDINARY_API_SECRET="secret"):
            photos = []
            for _ in range(2):
                fields = client.post("/api/photos/sign").json()["fields"]
                pid = fields["public_id"]
                photos.append({
                    "public_id": pid, "version": 123,
                    "secure_url": f"https://res.cloudinary.com/demo/image/upload/v123/{pid}.jpg",
                    "signature": hashlib.sha1(f"public_id={pid}&version=123secret".encode()).hexdigest(),
                })
            response = client.post("/api/reports/lost", data={**data, "photos": json.dumps(photos)})
            rid = response.json()["reportId"]
            saved = client.get(f"/api/reports/{rid}").json()
            assert saved["image_urls"] == [photo["secure_url"] for photo in photos]
            row = db.conn.execute("SELECT * FROM lost_found_reports WHERE report_id=?", (rid,)).fetchone()
            assert row["cloudinary_public_id"] == photos[0]["public_id"]
            assert row["cloudinary_public_id_2"] == photos[1]["public_id"]
            photos[0]["secure_url"] = "https://example.org/image.jpg"
            assert client.post("/api/reports/found", data={**data, "photos": json.dumps(photos)}).status_code == 422
    finally:
        app.dependency_overrides.clear()
        db.conn.close()


if __name__ == "__main__":
    test_reports()
    print("Report checks passed")

