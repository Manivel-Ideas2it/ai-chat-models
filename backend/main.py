from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import httpx
import json
from typing import List

# Import our modules
from database import get_db, engine
from models import Base
from schemas import (
    ModelCreate, ModelResponse, ModelUpdate, 
    ChatRequest, ChatResponse, 
    TestApiKeyRequest, TestApiKeyResponse
)
from crud import (
    get_models, get_model, create_model, update_model, delete_model, get_model_by_name,
    create_chat_message, get_chat_messages
)
from models import ChatMessage

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="ModelMatrix API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API key validation functions
async def validate_openai_key(api_key: str) -> bool:
    """Validate OpenAI API key"""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                "https://api.openai.com/v1/models",
                headers={"Authorization": f"Bearer {api_key}"}
            )
            return response.status_code == 200
    except:
        return False

async def validate_gemini_key(api_key: str) -> bool:
    """Validate Google Gemini API key"""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"https://generativelanguage.googleapis.com/v1beta/models?key={api_key}"
            )
            return response.status_code == 200
    except:
        return False

async def validate_huggingface_key(api_key: str) -> bool:
    """Validate Hugging Face API key"""
    try:
        async with httpx.AsyncClient() as client:
            # Test the Inference API directly since that's what we actually use
            response = await client.post(
                "https://api-inference.huggingface.co/models/microsoft/DialoGPT-medium",
                headers={"Authorization": f"Bearer {api_key}"},
                json={"inputs": "test"},
                timeout=10.0  # Reduced timeout for faster validation
            )
            # Accept both 200 (success) and 503 (model loading) as valid
            return response.status_code in [200, 503]
    except:
        return False

# Model management endpoints
@app.post("/api/test-api-key", response_model=TestApiKeyResponse)
async def test_api_key(request: TestApiKeyRequest):
    """Test an API key without saving it"""
    
    # Validate API key based on model type
    is_valid = False
    error_message = ""
    
    try:
        if request.type == "openai":
            is_valid = await validate_openai_key(request.api_key)
            if not is_valid:
                error_message = "Invalid OpenAI API key. Please check your key and try again."
        elif request.type == "gemini":
            is_valid = await validate_gemini_key(request.api_key)
            if not is_valid:
                error_message = "Invalid Google Gemini API key. Please check your key and try again."
        elif request.type == "huggingface":
            is_valid = await validate_huggingface_key(request.api_key)
            if not is_valid:
                error_message = "Invalid Hugging Face API key. Please check your key and try again."
        else:
            # For custom models, assume valid
            is_valid = True
            error_message = "Custom model type - validation skipped."
    except Exception as e:
        is_valid = False
        error_message = f"Validation error: {str(e)}"
    
    return TestApiKeyResponse(
        valid=is_valid,
        message="API key is valid!" if is_valid else error_message
    )

@app.post("/api/models", response_model=ModelResponse)
async def create_model_endpoint(model: ModelCreate, db: Session = Depends(get_db)):
    """Create a new AI model"""
    
    # Validate API key based on model type
    is_valid = False
    if model.type == "openai":
        is_valid = await validate_openai_key(model.api_key)
    elif model.type == "gemini":
        is_valid = await validate_gemini_key(model.api_key)
    elif model.type == "huggingface":
        is_valid = await validate_huggingface_key(model.api_key)
    else:
        # For custom models, assume valid
        is_valid = True
    
    if not is_valid:
        raise HTTPException(status_code=400, detail="Invalid API key")
    
    # Check for duplicate model name
    existing_model = get_model_by_name(db, model.name)
    if existing_model:
        raise HTTPException(status_code=400, detail="Model with this name already exists")
    
    # Create new model
    db_model = create_model(db, model)
    return db_model

@app.get("/api/models", response_model=List[ModelResponse])
async def get_models_endpoint(db: Session = Depends(get_db)):
    """Get all models"""
    return get_models(db)

@app.get("/api/debug/models")
async def debug_models(db: Session = Depends(get_db)):
    """Debug endpoint to see all models with their details"""
    models = get_models(db)
    debug_models = []
    for model in models:
        debug_model = {
            "id": model.id,
            "name": model.name,
            "type": model.type,
            "description": model.description,
            "is_enabled": model.is_enabled,
            "has_api_key": bool(model.api_key),
            "api_key_length": len(model.api_key) if model.api_key else 0
        }
        debug_models.append(debug_model)
    
    return {
        "total_models": len(models),
        "models": debug_models
    }

@app.put("/api/models/{model_id}", response_model=ModelResponse)
async def update_model_endpoint(model_id: int, model_update: ModelUpdate, db: Session = Depends(get_db)):
    """Update an existing AI model"""
    
    # Find the model to update
    db_model = get_model(db, model_id)
    if not db_model:
        raise HTTPException(status_code=404, detail="Model not found")
    
    # If API key is being updated, validate it
    if model_update.api_key:
        is_valid = False
        if model_update.type or db_model.type == "openai":
            is_valid = await validate_openai_key(model_update.api_key)
        elif model_update.type or db_model.type == "gemini":
            is_valid = await validate_gemini_key(model_update.api_key)
        elif model_update.type or db_model.type == "huggingface":
            is_valid = await validate_huggingface_key(model_update.api_key)
        else:
            # For custom models, assume valid
            is_valid = True
        
        if not is_valid:
            raise HTTPException(status_code=400, detail="Invalid API key")
    
    # Check for duplicate model name (excluding current model)
    if model_update.name:
        existing_model = get_model_by_name(db, model_update.name)
        if existing_model and existing_model.id != model_id:
            raise HTTPException(status_code=400, detail="Model with this name already exists")
    
    # Update the model
    updated_model = update_model(db, model_id, model_update)
    if not updated_model:
        raise HTTPException(status_code=404, detail="Model not found")
    
    return updated_model

@app.delete("/api/models/{model_id}")
async def delete_model_endpoint(model_id: int, db: Session = Depends(get_db)):
    """Delete a model"""
    success = delete_model(db, model_id)
    if not success:
        raise HTTPException(status_code=404, detail="Model not found")
    return {"message": "Model deleted successfully"}

# Chat endpoint
@app.post("/api/chat/{model_id}", response_model=ChatResponse)
async def chat_with_model(model_id: int, request: ChatRequest, db: Session = Depends(get_db)):
    """Chat with a specific model"""
    
    # Find model
    model = get_model(db, model_id)
    if not model:
        raise HTTPException(status_code=404, detail=f"Model with ID '{model_id}' not found")
    
    # Check if model has API key
    if not model.api_key:
        raise HTTPException(status_code=400, detail="Model has no API key configured")
    
    # Call appropriate API based on model type
    try:
        if model.type == "openai":
            response = await call_openai_api(model.api_key, request.message)
        elif model.type == "gemini":
            response = await call_gemini_api(model.api_key, request.message)
        elif model.type == "huggingface":
            response = await call_huggingface_api(model.api_key, request.message)
        elif model.type == "custom":
#             # Mock response for custom models with well-structured formatting
            response = f"""# Response from {model.name}

# ## Your Message:
# "{request.message}"

# ## Detailed Response:

# ### JavaScript Methods Overview

# JavaScript methods are essential for manipulating data and interacting with the web. Here's a comprehensive breakdown:

# #### 1. **String Methods**
# - `toUpperCase()` - Convert to uppercase
# - `toLowerCase()` - Convert to lowercase
# - `split()` - Split string into array
# - `replace()` - Replace text in string
# - `trim()` - Remove whitespace

# #### 2. **Array Methods**
# - `push()` - Add element to end
# - `pop()` - Remove last element
# - `shift()` - Remove first element
# - `unshift()` - Add element to beginning
# - `slice()` - Extract portion of array
# - `splice()` - Add/remove elements
# - `map()` - Transform each element
# - `filter()` - Filter elements
# - `reduce()` - Reduce to single value

# #### 3. **Number Methods**
# - `toFixed()` - Format decimal places
# - `toString()` - Convert to string
# - `parseInt()` - Parse integer
# - `parseFloat()` - Parse decimal

# #### 4. **Object Methods**
# - `Object.keys()` - Get object keys
# - `Object.values()` - Get object values
# - `Object.entries()` - Get key-value pairs
# - `Object.assign()` - Copy properties

# ### Learning Tips:
# 1. **Practice regularly** with real projects
# 2. **Use browser console** for testing
# 3. **Read documentation** for each method
# 4. **Build small projects** to apply knowledge

# ### Example Code:
# ```javascript
# // String methods
# const text = "  Hello World  ";
# console.log(text.trim().toUpperCase()); // "HELLO WORLD"

# // Array methods
# const numbers = [1, 2, 3, 4, 5];
# const doubled = numbers.map(n => n * 2);
# console.log(doubled); // [2, 4, 6, 8, 10]
# ```

# This response is from the custom model '{model.name}' and demonstrates structured formatting."""
        else:
            raise HTTPException(status_code=400, detail=f"Unsupported model type: {model.type}")
        
        # Save chat message to database
        create_chat_message(db, model_id, request.message, response)
        
        return ChatResponse(content=response, model_id=model_id)
        
    except HTTPException:
        # Re-raise HTTP exceptions as-is
        raise
    except Exception as e:
        print(f"Chat error for model {model_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Chat error: {str(e)}")

@app.get("/api/chat-history/{model_id}")
async def get_chat_history(model_id: int, db: Session = Depends(get_db)):
    """Get chat history for a specific model"""
    
    # Check if model exists
    model = get_model(db, model_id)
    if not model:
        raise HTTPException(status_code=404, detail="Model not found")
    
    # Get chat messages for this model
    messages = get_chat_messages(db, model_id=model_id)
    
    # Format the response
    chat_history = []
    for msg in messages:
        chat_history.append({
            "id": msg.id,
            "user_message": msg.message,
            "ai_response": msg.response,
            "timestamp": msg.created_at.isoformat(),
            "model_id": msg.model_id
        })
    
    return {
        "model_id": model_id,
        "model_name": model.name,
        "total_messages": len(chat_history),
        "chat_history": chat_history
    }

@app.delete("/api/chat-history/{model_id}")
async def clear_chat_history(model_id: int, db: Session = Depends(get_db)):
    """Clear chat history for a specific model"""
    
    # Check if model exists
    model = get_model(db, model_id)
    if not model:
        raise HTTPException(status_code=404, detail="Model not found")
    
    # Delete all chat messages for this model
    deleted_count = db.query(ChatMessage).filter(ChatMessage.model_id == model_id).delete()
    db.commit()
    
    return {
        "message": f"Cleared {deleted_count} chat messages for model '{model.name}'",
        "deleted_count": deleted_count
    }

# API calling functions
async def call_openai_api(api_key: str, message: str) -> str:
    """Call OpenAI API"""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {api_key}"},
                json={
                    "model": "gpt-3.5-turbo",
                    "messages": [{"role": "user", "content": message}],
                    "max_tokens": 1000,
                    "temperature": 0.7
                },
                timeout=30.0
            )
            
            if response.status_code != 200:
                error_data = response.json() if response.headers.get("content-type", "").startswith("application/json") else {}
                error_message = error_data.get("error", {}).get("message", "Unknown error")
                
                # Provide more helpful error messages for common issues
                if response.status_code == 429:
                    raise Exception(f"OpenAI API rate limit exceeded. Please wait and try again. Details: {error_message}")
                elif response.status_code == 401:
                    raise Exception(f"OpenAI API authentication failed. Please check your API key. Details: {error_message}")
                elif response.status_code == 400:
                    raise Exception(f"OpenAI API request error. Please check your input. Details: {error_message}")
                else:
                    raise Exception(f"OpenAI API error ({response.status_code}): {error_message}")
            
            data = response.json()
            if not data.get("choices") or not data["choices"][0].get("message"):
                raise Exception("Invalid response format from OpenAI API")
            
            return data["choices"][0]["message"]["content"]
    except httpx.TimeoutException:
        raise Exception("OpenAI API request timed out")
    except httpx.RequestError as e:
        raise Exception(f"OpenAI API request failed: {str(e)}")

async def call_gemini_api(api_key: str, message: str) -> str:
    """Call Google Gemini API"""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={api_key}",
                json={
                    "contents": [{"parts": [{"text": message}]}]
                },
                timeout=30.0
            )
            
            if response.status_code != 200:
                error_data = response.json() if response.headers.get("content-type", "").startswith("application/json") else {}
                error_message = error_data.get("error", {}).get("message", "Unknown error")
                
                # Provide more helpful error messages for common issues
                if response.status_code == 429:
                    raise Exception(f"Gemini API quota exceeded. Please check your billing and rate limits. Details: {error_message}")
                elif response.status_code == 403:
                    raise Exception(f"Gemini API access denied. Please check your API key and permissions. Details: {error_message}")
                elif response.status_code == 400:
                    raise Exception(f"Gemini API request error. Please check your input. Details: {error_message}")
                else:
                    raise Exception(f"Gemini API error ({response.status_code}): {error_message}")
            
            data = response.json()
            if not data.get("candidates") or not data["candidates"][0].get("content"):
                raise Exception("Invalid response format from Gemini API")
            
            return data["candidates"][0]["content"]["parts"][0]["text"]
    except httpx.TimeoutException:
        raise Exception("Gemini API request timed out")
    except httpx.RequestError as e:
        raise Exception(f"Gemini API request failed: {str(e)}")

async def call_huggingface_api(api_key: str, message: str) -> str:
    """Call Hugging Face API"""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api-inference.huggingface.co/models/microsoft/DialoGPT-medium",
                headers={"Authorization": f"Bearer {api_key}"},
                json={"inputs": message},
                timeout=30.0  # Reduced timeout for faster responses
            )
            
            if response.status_code != 200:
                error_data = response.json() if response.headers.get("content-type", "").startswith("application/json") else {}
                error_message = error_data.get("error", "Unknown error")
                raise Exception(f"Hugging Face API error ({response.status_code}): {error_message}")
            
            data = response.json()
            if not data or not isinstance(data, list) or not data[0].get("generated_text"):
                raise Exception("Invalid response format from Hugging Face API")
            
            return data[0]["generated_text"]
    except httpx.TimeoutException:
        raise Exception("Hugging Face API request timed out")
    except httpx.RequestError as e:
        raise Exception(f"Hugging Face API request failed: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)


