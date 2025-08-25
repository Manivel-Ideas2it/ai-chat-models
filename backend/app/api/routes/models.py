from fastapi import APIRouter, HTTPException, Depends
from typing import List, Dict, Any
from app.services.llm_service import llm_service
from app.schemas.models import ModelResponse, ModelListResponse

router = APIRouter()

@router.get("/models", response_model=ModelListResponse)
async def get_available_models():
    """Get list of all available models"""
    try:
        models = await llm_service.get_available_models()
        return {
            "models": models,
            "total": len(models)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/models/{model_id}", response_model=ModelResponse)
async def get_model(model_id: str):
    """Get specific model details"""
    try:
        models = await llm_service.get_available_models()
        model = next((m for m in models if m["id"] == model_id), None)
        
        if not model:
            raise HTTPException(status_code=404, detail="Model not found")
        
        # Check availability
        is_available = await llm_service.check_model_availability(model_id)
        model["is_available"] = is_available
        
        return model
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/models/category/{category}")
async def get_models_by_category(category: str):
    """Get models by category (general, coding, reasoning, etc.)"""
    try:
        models = await llm_service.get_available_models()
        filtered_models = [m for m in models if m["category"] == category]
        
        return {
            "models": filtered_models,
            "category": category,
            "total": len(filtered_models)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/models/{model_id}/check")
async def check_model_availability(model_id: str):
    """Check if a specific model is available"""
    try:
        is_available = await llm_service.check_model_availability(model_id)
        return {
            "model_id": model_id,
            "is_available": is_available
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/models/providers/{provider}")
async def get_models_by_provider(provider: str):
    """Get models by provider (ollama, huggingface, together, etc.)"""
    try:
        models = await llm_service.get_available_models()
        filtered_models = [m for m in models if m["provider"] == provider]
        
        return {
            "models": filtered_models,
            "provider": provider,
            "total": len(filtered_models)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
