"""
SecForge Application Template
=============================
A FastAPI application with React frontend, ready for deployment on AWS App Runner.

Features:
- Health check endpoint for App Runner
- CORS configured for frontend integration
- Static file serving for React frontend
- Optional database support (uncomment imports when needed)

To add database support:
1. Uncomment the database imports below
2. Update requirements.txt with: sqlalchemy, psycopg2-binary
3. Set DATABASE_URL environment variable
"""
import os
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, Response

# Explicit MIME types for common static files
MIME_TYPES = {
    ".js": "application/javascript",
    ".mjs": "application/javascript",
    ".css": "text/css",
    ".html": "text/html",
    ".json": "application/json",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".ttf": "font/ttf",
    ".eot": "application/vnd.ms-fontobject",
}

# Uncomment for database support:
# from database import engine, Base
# Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=os.getenv("APP_NAME", "SecForge App"),
    description="Application deployed via SecForge",
    version="1.0.0",
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure for your domain in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static files directory - checked at runtime
STATIC_DIR = Path("/app/static")


def get_static_dir() -> Path:
    """Get static directory, with fallback for local dev."""
    if STATIC_DIR.exists():
        return STATIC_DIR
    # Fallback for local development
    local_dist = Path(__file__).parent.parent / "frontend" / "dist"
    if local_dist.exists():
        return local_dist
    return STATIC_DIR


@app.get("/health")
@app.get("/api/health")
async def health_check():
    """Health check endpoint for App Runner."""
    return {
        "status": "healthy",
        "environment": os.getenv("ENVIRONMENT", "development"),
    }


# Add your API routes below
# Example:
# @app.get("/api/items")
# async def get_items():
#     return {"items": []}


@app.get("/")
async def serve_root():
    """Serve index.html at root."""
    static_dir = get_static_dir()
    index_path = static_dir / "index.html"
    if index_path.exists():
        return FileResponse(index_path, media_type="text/html")
    return {
        "message": "Welcome to your SecForge application!",
        "docs": "/docs",
        "health": "/health",
        "note": "Frontend not found. Build with 'cd frontend && npm run build'"
    }


@app.get("/{full_path:path}")
async def serve_static_or_spa(full_path: str):
    """Serve static files or fallback to index.html for SPA routing."""
    static_dir = get_static_dir()
    
    # Try to serve the exact file
    file_path = static_dir / full_path
    if file_path.is_file():
        # Get MIME type from extension
        ext = file_path.suffix.lower()
        mime_type = MIME_TYPES.get(ext, "application/octet-stream")
        return FileResponse(file_path, media_type=mime_type)
    
    # For SPA: return index.html for non-file routes
    index_path = static_dir / "index.html"
    if index_path.exists():
        return FileResponse(index_path, media_type="text/html")
    
    return Response(content="Not found", status_code=404)
