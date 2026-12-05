from sqlalchemy import Column, Integer, String, Text, Date, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class Item(Base):
    __tablename__ = "items"
    id = Column(Integer, primary_key=True, index=True)
    item_type = Column(String(10), nullable=False)  # lost or found
    item_name = Column(String(120), nullable=False)
    category = Column(String(80), nullable=False)
    description = Column(Text, default="")
    location = Column(String(160), nullable=False)
    report_date = Column(Date, nullable=False)
    reporter_name = Column(String(100), nullable=False)
    contact = Column(String(120), default="")
    status = Column(String(30), default="Open")
    created_at = Column(DateTime, default=datetime.utcnow)
    claims = relationship("Claim", back_populates="item", cascade="all, delete-orphan")

class Claim(Base):
    __tablename__ = "claims"
    id = Column(Integer, primary_key=True, index=True)
    item_id = Column(Integer, ForeignKey("items.id"), nullable=False)
    claimant_name = Column(String(100), nullable=False)
    contact = Column(String(120), default="")
    message = Column(Text, default="")
    status = Column(String(30), default="Pending")
    created_at = Column(DateTime, default=datetime.utcnow)
    item = relationship("Item", back_populates="claims")
