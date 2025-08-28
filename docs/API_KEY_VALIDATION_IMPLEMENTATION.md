# API Key Validation and Model Management Implementation

## Overview
This document outlines the implementation of proper API key validation and model management functionality in the AI Fiesta application.

## Issues Found and Fixed

### 1. **Frontend Not Using Backend API for Model Creation**
**Problem**: The frontend was only doing client-side validation and storing models locally without calling the backend API.

**Solution**: Updated `SettingsPage.tsx` to properly integrate with the backend API:
- Added proper API calls to `/api/models` endpoint
- Implemented error handling for API responses
- Added loading states and user feedback

### 2. **Missing Model Type Selection**
**Problem**: The frontend didn't have a field for selecting the model type, which is required by the backend for proper API key validation.

**Solution**: Added model type selection dropdown with options:
- OpenAI (GPT-3.5/4)
- Google Gemini
- Hugging Face
- Custom Model

### 3. **No API Key Validation on Frontend**
**Problem**: The frontend only did basic validation (checking if the field is not empty).

**Solution**: Added comprehensive validation:
- Basic format validation for different API key types
- OpenAI keys must start with "sk-"
- Length validation for Gemini and Hugging Face keys
- Backend validation for actual API key testing

### 4. **Missing Backend Update Endpoint**
**Problem**: The backend didn't have a PUT endpoint for updating models.

**Solution**: Added `/api/models/{model_id}` PUT endpoint with:
- API key validation
- Duplicate name checking
- Proper error handling

### 5. **No Test API Key Feature**
**Problem**: Users couldn't test their API keys before saving the model.

**Solution**: Added dedicated test API key functionality:
- New `/api/test-api-key` endpoint
- "Test API Key" button in both add and edit forms
- Real-time validation feedback
- Visual indicators for test results

## Implementation Details

### Frontend Changes (`frontend/src/pages/SettingsPage.tsx`)

#### 1. Enhanced Model State
```typescript
const [newModel, setNewModel] = useState({
  name: '',
  apiKey: '',
  type: 'openai', // Added model type selection
});

// API key testing state
const [isTestingApiKey, setIsTestingApiKey] = useState(false);
const [apiKeyTestResult, setApiKeyTestResult] = useState<{
  valid: boolean;
  message: string;
} | null>(null);
```

#### 2. Test API Key Function
```typescript
const testApiKey = async () => {
  if (!newModel.apiKey.trim()) {
    showToast('Please enter an API key to test', 'error');
    return;
  }

  if (newModel.type === 'custom') {
    showToast('Custom model type - validation skipped', 'success');
    return;
  }

  setIsTestingApiKey(true);
  setApiKeyTestResult(null);

  try {
    const response = await axios.post('/api/test-api-key', {
      type: newModel.type,
      api_key: newModel.apiKey.trim()
    });

    const result = response.data;
    setApiKeyTestResult(result);
    
    if (result.valid) {
      showToast('API key is valid!', 'success');
    } else {
      showToast(result.message, 'error');
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.detail || 'Failed to test API key';
    setApiKeyTestResult({
      valid: false,
      message: errorMessage
    });
    showToast(errorMessage, 'error');
  } finally {
    setIsTestingApiKey(false);
  }
};
```

#### 3. Enhanced UI with Test Button
```typescript
<Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
  <Button
    variant="outlined"
    onClick={testApiKey}
    disabled={isTestingApiKey || !newModel.apiKey.trim() || newModel.type === 'custom'}
    sx={{
      color: '#00ffe7',
      borderColor: '#00ffe7',
      fontWeight: 600,
      '&:hover': { 
        borderColor: '#00e6d1',
        bgcolor: 'rgba(0,255,231,0.1)'
      },
      '&:disabled': {
        color: 'rgba(255,255,255,0.3)',
        borderColor: 'rgba(255,255,255,0.2)'
      },
      flex: 1,
    }}
  >
    {isTestingApiKey ? 'Testing...' : 'Test API Key'}
  </Button>
  
  <Button
    variant="contained"
    onClick={handleSaveNewModel}
    sx={{
      bgcolor: '#00ffe7',
      color: '#222',
      fontWeight: 600,
      '&:hover': { bgcolor: '#00e6d1' },
      '&:focus': { outline: 'none'},
      flex: 1,
    }}
  >
    Save Model
  </Button>
</Box>
```

#### 4. Visual Feedback for Test Results
```typescript
helperText={
  errors.apiKey || 
  (apiKeyTestResult && (
    <span style={{ color: apiKeyTestResult.valid ? '#00ffe7' : '#ff6b6b' }}>
      {apiKeyTestResult.message}
    </span>
  ))
}
```

### Backend Changes (`backend/main.py`)

#### 1. New Test API Key Endpoint
```python
@app.post("/api/test-api-key")
async def test_api_key(type: str, api_key: str):
    """Test an API key without saving it"""
    
    # Validate API key based on model type
    is_valid = False
    error_message = ""
    
    try:
        if type == "openai":
            is_valid = await validate_openai_key(api_key)
            if not is_valid:
                error_message = "Invalid OpenAI API key. Please check your key and try again."
        elif type == "gemini":
            is_valid = await validate_gemini_key(api_key)
            if not is_valid:
                error_message = "Invalid Google Gemini API key. Please check your key and try again."
        elif type == "huggingface":
            is_valid = await validate_huggingface_key(api_key)
            if not is_valid:
                error_message = "Invalid Hugging Face API key. Please check your key and try again."
        else:
            # For custom models, assume valid
            is_valid = True
            error_message = "Custom model type - validation skipped."
    except Exception as e:
        is_valid = False
        error_message = f"Validation error: {str(e)}"
    
    return {
        "valid": is_valid,
        "message": "API key is valid!" if is_valid else error_message
    }
```

#### 2. Enhanced API Key Validation
The backend already had comprehensive API key validation for different services:

```python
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
            response = await client.get(
                "https://huggingface.co/api/whoami",
                headers={"Authorization": f"Bearer {api_key}"}
            )
            return response.status_code == 200
    except:
        return False
```

#### 3. Added Model Update Endpoint
```python
@app.put("/api/models/{model_id}", response_model=ModelResponse)
async def update_model(model_id: str, model: ModelCreate):
    """Update an existing AI model"""
    
    # Find the model to update
    model_index = next((i for i, m in enumerate(models_db) if m["id"] == model_id), None)
    if model_index is None:
        raise HTTPException(status_code=404, detail="Model not found")
    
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
    
    # Check for duplicate model name (excluding current model)
    if any(m["name"].lower() == model.name.lower() and m["id"] != model_id for m in models_db):
        raise HTTPException(status_code=400, detail="Model with this name already exists")
    
    # Update the model
    models_db[model_index] = {
        "id": model_id,
        "name": model.name,
        "type": model.type,
        "description": model.description or "AI Model",
        "is_enabled": models_db[model_index]["is_enabled"],  # Preserve enabled status
        "api_key": model.api_key  # In production, encrypt this
    }
    
    # Return updated model without API key
    return {**models_db[model_index], "api_key": None}
```

## API Endpoints

### Models Management
- `POST /api/models` - Create a new AI model with API key validation
- `GET /api/models` - Get all models (API keys not returned)
- `PUT /api/models/{model_id}` - Update an existing model with API key validation
- `DELETE /api/models/{model_id}` - Delete a model

### API Key Testing
- `POST /api/test-api-key` - Test an API key without saving it

### Chat
- `POST /api/chat/{model_id}` - Chat with a specific model

## Supported Model Types

1. **OpenAI** - GPT-3.5-turbo, GPT-4
   - API Key Format: `sk-...`
   - Validation: Tests against OpenAI API

2. **Google Gemini** - Gemini Pro
   - API Key Format: Google API key
   - Validation: Tests against Gemini API

3. **Hugging Face** - Various open models
   - API Key Format: Hugging Face token
   - Validation: Tests against Hugging Face API

4. **Custom** - Any custom model
   - No specific validation (assumes valid)

## Security Considerations

1. **API Key Storage**: Currently stored in memory (for development)
2. **API Key Transmission**: Sent over HTTPS
3. **API Key Display**: Never returned in API responses
4. **Validation**: Real-time validation against actual APIs
5. **Test Endpoint**: Separate endpoint for testing without saving

## Future Improvements

1. **Database Integration**: Store models in a proper database
2. **API Key Encryption**: Encrypt API keys at rest
3. **Rate Limiting**: Add rate limiting for API calls
4. **User Authentication**: Add user-specific model management
5. **Audit Logging**: Log model creation, updates, and deletions
6. **Environment Variables**: Support for default API keys in environment
7. **Caching**: Cache API key validation results to reduce API calls

## Testing

The implementation includes comprehensive error handling and user feedback:
- Frontend validation with immediate feedback
- Backend validation with detailed error messages
- Toast notifications for success/error states
- Loading states during API calls
- **Test API Key feature** for validation before saving

## Usage

### Adding a New Model
1. Navigate to Settings page
2. Select "Add AI Model" section
3. Choose model type from dropdown
4. Enter model name and API key
5. **Optional**: Click "Test API Key" to validate before saving
6. Click "Save Model" - backend will validate the API key
7. If validation passes, model is added and available for use
8. If validation fails, error message is displayed

### Testing API Keys
1. Enter an API key in the form
2. Click "Test API Key" button
3. Wait for validation result
4. View feedback in toast notification and form helper text
5. Valid keys show green success message
6. Invalid keys show red error message with details

### Editing Models
1. Click edit icon on any model
2. Modify name, type, or API key
3. **Optional**: Test the API key before saving
4. Click "Save Changes" to update the model

The same process applies for editing existing models through the edit dialog.
