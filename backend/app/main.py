from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import chat, models, users, projects
from app.core.config import settings

app = FastAPI(
    title="AI Fiesta API",
    description="Open-source LLM comparison platform",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],  # React dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(chat.router, prefix="/api/v1", tags=["chat"])
app.include_router(models.router, prefix="/api/v1", tags=["models"])
app.include_router(users.router, prefix="/api/v1", tags=["users"])
app.include_router(projects.router, prefix="/api/v1", tags=["projects"])

@app.get("/")
async def root():
    return {"message": "AI Fiesta API - Open-source LLM comparison platform"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
