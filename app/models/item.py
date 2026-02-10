"""
Example Item model.
Replace or extend this for your own data models.
"""
import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Text
from database import Base


class Item(Base):
    """Example item model - customize for your needs."""
    
    __tablename__ = "items"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    created_by = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def __repr__(self):
        return f"<Item {self.name}>"
