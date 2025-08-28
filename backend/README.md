# ModelMatrix Backend

FastAPI backend for the ModelMatrix AI chat application.

## Setup

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Run the Server
```bash
# Option 1: Using the run script
python run.py

# Option 2: Using uvicorn directly
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

### 3. API Documentation
Once running, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## API Endpoints

### Models
- `POST /api/models` - Create a new AI model
- `GET /api/models` - Get all models
- `DELETE /api/models/{model_id}` - Delete a model

### Chat
- `POST /api/chat/{model_id}` - Chat with a specific model

## Supported Model Types

- **OpenAI** - GPT-3.5-turbo, GPT-4
- **Google Gemini** - Gemini Pro
- **Hugging Face** - Various open models
- **Custom** - Any custom model

## Environment Variables

Create a `.env` file for configuration:
```env
# API Keys (for testing)
OPENAI_API_KEY=your_openai_key
GEMINI_API_KEY=your_gemini_key
HUGGINGFACE_API_KEY=your_hf_key
```

## Development

The backend uses in-memory storage for simplicity. For production, consider:
- Database integration (PostgreSQL, MongoDB)
- API key encryption
- Rate limiting
- Authentication
- Logging


