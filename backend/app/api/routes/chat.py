from fastapi import APIRouter, HTTPException, Depends
from typing import List, Dict, Any, Optional
from pydantic import BaseModel
from app.services.llm_service import llm_service

router = APIRouter()

class ChatRequest(BaseModel):
    prompt: str
    model_ids: List[str]
    system_prompt: Optional[str] = None
    max_tokens: Optional[int] = None
    temperature: Optional[float] = 0.7

class ChatResponse(BaseModel):
    responses: List[Dict[str, Any]]
    total_time: int
    total_tokens: int

@router.post("/chat/generate", response_model=ChatResponse)
async def generate_responses(request: ChatRequest):
    """Generate responses from multiple models"""
    try:
        if not request.model_ids:
            raise HTTPException(status_code=400, detail="At least one model must be specified")
        
        if not request.prompt.strip():
            raise HTTPException(status_code=400, detail="Prompt cannot be empty")
        
        # Generate responses from all specified models
        responses = await llm_service.generate_responses_parallel(
            model_ids=request.model_ids,
            prompt=request.prompt,
            system_prompt=request.system_prompt,
            max_tokens=request.max_tokens,
            temperature=request.temperature
        )
        
        # Calculate totals
        total_time = max(r.get("response_time", 0) for r in responses)
        total_tokens = sum(r.get("tokens_used", 0) for r in responses)
        
        return {
            "responses": responses,
            "total_time": total_time,
            "total_tokens": total_tokens
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/chat/single/{model_id}")
async def generate_single_response(model_id: str, request: ChatRequest):
    """Generate response from a single model"""
    try:
        if not request.prompt.strip():
            raise HTTPException(status_code=400, detail="Prompt cannot be empty")
        
        response = await llm_service.generate_response(
            model_id=model_id,
            prompt=request.prompt,
            system_prompt=request.system_prompt,
            max_tokens=request.max_tokens,
            temperature=request.temperature
        )
        
        return response
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/chat/models/status")
async def get_models_status():
    """Get status of all available models"""
    try:
        models = await llm_service.get_available_models()
        status_results = []
        
        for model in models:
            is_available = await llm_service.check_model_availability(model["id"])
            status_results.append({
                **model,
                "is_available": is_available
            })
        
        return {
            "models": status_results,
            "total": len(status_results),
            "available": sum(1 for m in status_results if m["is_available"])
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/chat/compare")
async def compare_models(request: ChatRequest):
    """Compare responses from multiple models with detailed metrics"""
    try:
        if len(request.model_ids) < 2:
            raise HTTPException(status_code=400, detail="At least 2 models required for comparison")
        
        responses = await llm_service.generate_responses_parallel(
            model_ids=request.model_ids,
            prompt=request.prompt,
            system_prompt=request.system_prompt,
            max_tokens=request.max_tokens,
            temperature=request.temperature
        )
        
        # Calculate comparison metrics
        fastest_model = min(responses, key=lambda x: x.get("response_time", float('inf')))
        most_efficient = min(responses, key=lambda x: x.get("tokens_used", float('inf')))
        
        comparison = {
            "responses": responses,
            "metrics": {
                "fastest_model": fastest_model["model_id"],
                "fastest_time": fastest_model["response_time"],
                "most_efficient_model": most_efficient["model_id"],
                "least_tokens": most_efficient["tokens_used"],
                "total_tokens": sum(r.get("tokens_used", 0) for r in responses),
                "average_time": sum(r.get("response_time", 0) for r in responses) / len(responses)
            }
        }
        
        return comparison
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
