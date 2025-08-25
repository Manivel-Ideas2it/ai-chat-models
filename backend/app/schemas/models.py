from pydantic import BaseModel
from typing import List, Optional, Dict, Any

class ModelResponse(BaseModel):
    id: str
    name: str
    provider: str
    description: str
    category: str
    max_tokens: int
    is_enabled: bool
    is_available: Optional[bool] = None

class ModelListResponse(BaseModel):
    models: List[ModelResponse]
    total: int

class ModelStatusResponse(BaseModel):
    model_id: str
    is_available: bool

class ModelComparisonResponse(BaseModel):
    responses: List[Dict[str, Any]]
    metrics: Dict[str, Any]
