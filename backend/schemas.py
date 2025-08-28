from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

# Model schemas
class ModelBase(BaseModel):
    name: str
    type: str
    description: Optional[str] = None

class ModelCreate(ModelBase):
    api_key: str

class ModelUpdate(BaseModel):
    name: Optional[str] = None
    type: Optional[str] = None
    api_key: Optional[str] = None
    description: Optional[str] = None
    is_enabled: Optional[bool] = None

class ModelResponse(ModelBase):
    id: int
    is_enabled: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# User schemas
class UserBase(BaseModel):
    email: str
    name: str

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    email: Optional[str] = None
    name: Optional[str] = None
    password: Optional[str] = None

class UserResponse(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# Chat schemas
class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    content: str
    model_id: int

# API Key test schemas
class TestApiKeyRequest(BaseModel):
    type: str
    api_key: str

class TestApiKeyResponse(BaseModel):
    valid: bool
    message: str
