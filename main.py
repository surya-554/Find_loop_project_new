from datetime import date, datetime, timedelta
from difflib import SequenceMatcher
import re
from pathlib import Path

from fastapi import FastAPI, Depends, HTTPException
from fastapi.responses import RedirectResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import func

from database import Base, engine, get_db, SessionLocal
from models import Item, Claim

BASE_DIR = Path(__file__).resolve().parent
Base.metadata.create_all(bind=engine)
app = FastAPI(title="FindLoop API", description="Smart Lost & Found Management System", version="1.0.0")
app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")
app.mount("/pages", StaticFiles(directory=BASE_DIR / "static" / "pages", html=True), name="pages")

class ItemCreate(BaseModel):
    item_type: str
    item_name: str = Field(min_length=2, max_length=120)
    category: str
    description: str = ""
    location: str
    report_date: date
    reporter_name: str
    contact: str = ""

class ItemUpdate(BaseModel):
    item_name: str | None = None
    category: str | None = None
    description: str | None = None
    location: str | None = None
    status: str | None = None

class ClaimCreate(BaseModel):
    item_id: int
    claimant_name: str
    contact: str = ""
    message: str = ""

class ClaimStatusUpdate(BaseModel):
    status: str

def item_dict(item):
    return {"id": item.id, "item_type": item.item_type, "item_name": item.item_name,
            "category": item.category, "description": item.description, "location": item.location,
            "report_date": item.report_date.isoformat(), "reporter_name": item.reporter_name,
            "contact": item.contact, "status": item.status,
            "created_at": item.created_at.isoformat() if item.created_at else ""}

def claim_dict(claim):
    return {"id": claim.id, "item_id": claim.item_id, "item_name": claim.item.item_name,
            "item_location": claim.item.location, "claimant_name": claim.claimant_name,
            "contact": claim.contact, "message": claim.message, "status": claim.status,
            "created_at": claim.created_at.isoformat() if claim.created_at else ""}

def seed_data():
    db = SessionLocal()
    try:
        if db.query(Item).count() == 0:
            today = date.today()
            samples = [
                Item(item_type="lost", item_name="Black Wireless Headphones", category="Electronics", description="Black over-ear headphones with a small silver logo", location="Central Library", report_date=today-timedelta(days=2), reporter_name="Aarav", contact="aarav@example.com"),
                Item(item_type="found", item_name="Wireless Headphones", category="Electronics", description="Black headphones found near the library reading area", location="Central Library", report_date=today-timedelta(days=1), reporter_name="Meera", contact="meera@example.com"),
                Item(item_type="lost", item_name="Blue Water Bottle", category="Accessories", description="Blue steel bottle with a white sticker", location="Sports Complex", report_date=today-timedelta(days=3), reporter_name="Kavin", contact="kavin@example.com"),
                Item(item_type="found", item_name="Blue Steel Bottle", category="Accessories", description="Blue bottle with white label found beside the court", location="Sports Complex", report_date=today-timedelta(days=2), reporter_name="Nila", contact="nila@example.com"),
                Item(item_type="found", item_name="Brown Wallet", category="Accessories", description="Small brown wallet found near cafeteria", location="Cafeteria", report_date=today, reporter_name="Demo Admin", contact="admin@findloop.local"),
            ]
            db.add_all(samples)
            db.commit()
    finally:
        db.close()
seed_data()

@app.get("/")
def home():
    return RedirectResponse(url="/pages/dashboard/Dashboard.html")

@app.get("/api/health")
def health():
    return {"status": "ok", "message": "FindLoop API is running"}

@app.get("/api/items")
def get_items(item_type: str | None = None, search: str | None = None,
              category: str | None = None, location: str | None = None,
              db: Session = Depends(get_db)):
    query = db.query(Item)
    if item_type in ("lost", "found"):
        query = query.filter(Item.item_type == item_type)
    if search:
        term = f"%{search.strip()}%"
        query = query.filter((Item.item_name.ilike(term)) | (Item.description.ilike(term)))
    if category:
        query = query.filter(Item.category.ilike(f"%{category}%"))
    if location:
        query = query.filter(Item.location.ilike(f"%{location}%"))
    return [item_dict(x) for x in query.order_by(Item.created_at.desc()).all()]

@app.post("/api/items")
def create_item(data: ItemCreate, db: Session = Depends(get_db)):
    if data.item_type not in ("lost", "found"):
        raise HTTPException(400, "Item type must be lost or found")
    item = Item(**data.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item_dict(item)

@app.get("/api/items/{item_id}")
def get_item(item_id: int, db: Session = Depends(get_db)):
    item = db.query(Item).filter(Item.id == item_id).first()
    if not item:
        raise HTTPException(404, "Item not found")
    return item_dict(item)

@app.put("/api/items/{item_id}")
def update_item(item_id: int, data: ItemUpdate, db: Session = Depends(get_db)):
    item = db.query(Item).filter(Item.id == item_id).first()
    if not item:
        raise HTTPException(404, "Item not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(item, key, value)
    db.commit()
    db.refresh(item)
    return item_dict(item)

@app.delete("/api/items/{item_id}")
def delete_item(item_id: int, db: Session = Depends(get_db)):
    item = db.query(Item).filter(Item.id == item_id).first()
    if not item:
        raise HTTPException(404, "Item not found")
    db.delete(item)
    db.commit()
    return {"message": "Report deleted successfully"}

def match_score(lost, found):
    score = 0
    reasons = []
    if lost.category.lower() == found.category.lower():
        score += 40
        reasons.append("Same category")
    name_score = SequenceMatcher(None, lost.item_name.lower(), found.item_name.lower()).ratio()
    if name_score >= 0.35:
        score += round(name_score * 30)
        reasons.append("Similar item name")
    if lost.location.lower() == found.location.lower():
        score += 20
        reasons.append("Same location")
    elif lost.location.lower() in found.location.lower() or found.location.lower() in lost.location.lower():
        score += 12
        reasons.append("Nearby/similar location")
    words_lost = set(re.findall(r"[a-z0-9]+", lost.description.lower()))
    words_found = set(re.findall(r"[a-z0-9]+", found.description.lower()))
    common = words_lost & words_found - {"with", "the", "and", "near", "found", "item"}
    if common:
        score += min(10, len(common) * 3)
        reasons.append("Description keywords match")
    return min(score, 100), reasons

@app.get("/api/matches")
def get_matches(db: Session = Depends(get_db)):
    lost_items = db.query(Item).filter(Item.item_type == "lost", Item.status == "Open").all()
    found_items = db.query(Item).filter(Item.item_type == "found", Item.status == "Open").all()
    results = []
    for lost in lost_items:
        for found in found_items:
            score, reasons = match_score(lost, found)
            name_similarity = SequenceMatcher(None, lost.item_name.lower(), found.item_name.lower()).ratio()
            same_or_similar_location = (lost.location.lower() == found.location.lower()
                                        or lost.location.lower() in found.location.lower()
                                        or found.location.lower() in lost.location.lower())
            # Avoid suggesting reports that only share a broad category.
            if score >= 35 and (same_or_similar_location or name_similarity >= 0.55):
                results.append({"score": score, "reasons": reasons,
                                "lost_item": item_dict(lost), "found_item": item_dict(found)})
    return sorted(results, key=lambda x: x["score"], reverse=True)

@app.get("/api/claims")
def get_claims(db: Session = Depends(get_db)):
    return [claim_dict(c) for c in db.query(Claim).order_by(Claim.created_at.desc()).all()]

@app.post("/api/claims")
def create_claim(data: ClaimCreate, db: Session = Depends(get_db)):
    item = db.query(Item).filter(Item.id == data.item_id, Item.item_type == "found").first()
    if not item:
        raise HTTPException(404, "Found item not found")
    claim = Claim(**data.model_dump())
    db.add(claim)
    db.commit()
    db.refresh(claim)
    return claim_dict(claim)

@app.patch("/api/claims/{claim_id}")
def update_claim(claim_id: int, data: ClaimStatusUpdate, db: Session = Depends(get_db)):
    if data.status not in ("Approved", "Rejected", "Pending"):
        raise HTTPException(400, "Status must be Approved, Rejected or Pending")
    claim = db.query(Claim).filter(Claim.id == claim_id).first()
    if not claim:
        raise HTTPException(404, "Claim not found")
    claim.status = data.status
    if data.status == "Approved":
        claim.item.status = "Claimed"
    elif claim.item.status == "Claimed":
        claim.item.status = "Open"
    db.commit()
    db.refresh(claim)
    return claim_dict(claim)

@app.get("/api/stats")
def get_stats(db: Session = Depends(get_db)):
    total_lost = db.query(Item).filter(Item.item_type == "lost").count()
    total_found = db.query(Item).filter(Item.item_type == "found").count()
    pending = db.query(Claim).filter(Claim.status == "Pending").count()
    approved = db.query(Claim).filter(Claim.status == "Approved").count()
    open_items = db.query(Item).filter(Item.status == "Open").count()
    return {"total_lost": total_lost, "total_found": total_found,
            "pending_claims": pending, "approved_claims": approved, "open_items": open_items}
