"""
Example Items API router.
Replace or extend this for your own endpoints.
"""
from typing import Optional, List
from fastapi import APIRouter, HTTPException, Depends, Request
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database import get_db
from models import Item

router = APIRouter()


# ============================================
# Schemas (Request/Response models)
# ============================================
class ItemCreate(BaseModel):
    name: str
    description: Optional[str] = None


class ItemResponse(BaseModel):
    id: str
    name: str
    description: Optional[str]
    created_by: str
    created_at: str

    class Config:
        from_attributes = True


# ============================================
# Endpoints
# ============================================
@router.get("/items", response_model=List[ItemResponse])
async def list_items(db: Session = Depends(get_db)):
    """List all items."""
    items = db.query(Item).order_by(Item.created_at.desc()).all()
    return items


@router.post("/items", response_model=ItemResponse, status_code=201)
async def create_item(
    data: ItemCreate,
    request: Request,
    db: Session = Depends(get_db),
):
    """Create a new item."""
    # Get current user from Verified Access headers
    created_by = request.headers.get("x-amzn-oidc-identity", "dev@localhost")
    
    item = Item(
        name=data.name,
        description=data.description,
        created_by=created_by,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.get("/items/{item_id}", response_model=ItemResponse)
async def get_item(item_id: str, db: Session = Depends(get_db)):
    """Get a single item by ID."""
    item = db.query(Item).filter(Item.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return item


@router.delete("/items/{item_id}", status_code=204)
async def delete_item(item_id: str, db: Session = Depends(get_db)):
    """Delete an item."""
    item = db.query(Item).filter(Item.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    db.delete(item)
    db.commit()
