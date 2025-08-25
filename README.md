# AI Fiesta - Open Source LLM Comparison Platform

🚀 **AI Fiesta** is a free, open-source platform that allows you to compare multiple large language models (LLMs) side-by-side in a unified chat interface. Built with React, TypeScript, and FastAPI.

## ✨ Features

- **Multi-Model Chat**: Interact with multiple LLMs simultaneously
- **Side-by-Side Comparison**: Compare responses from different models
- **Free & Open Source**: No payment required, all features free
- **Local Deployment**: Run models locally with Ollama for privacy
- **Modern UI**: Beautiful, responsive interface built with React
- **Real-time Metrics**: Response times, token usage, and performance metrics
- **Model Categories**: General, coding, reasoning, multilingual, and lightweight models

## 🎯 Supported Models

### Primary Models
- **Llama 3 8B** - Meta's latest model with strong reasoning
- **Mistral 7B** - High-performance multilingual model
- **Phi-3.5 3.8B** - Microsoft's efficient reasoning model
- **Gemma 2 9B** - Google's balanced performance model

### Specialized Models
- **Code Llama 7B** - Programming and code generation
- **StarCoder 7B** - Code generation from GitHub
- **Qwen 7B** - Multilingual tasks
- **TinyLlama 1.1B** - Lightweight quick responses

## 🛠️ Quick Start

### Prerequisites

1. **Node.js** (v18 or higher)
2. **Python** (v3.8 or higher)
3. **Ollama** - [Download here](https://ollama.ai)

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd Aifiesta
```

### 2. Setup Ollama Models

```bash
# Install and start Ollama first, then run:
cd backend
python setup_ollama.py
```

This will install the required models automatically.

### 3. Start the Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`

### 4. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173`

## 📁 Project Structure

```
Aifiesta/
├── backend/                 # FastAPI backend
│   ├── app/
│   │   ├── api/routes/     # API endpoints
│   │   ├── core/           # Configuration
│   │   ├── models/         # Database models
│   │   ├── schemas/        # Pydantic schemas
│   │   └── services/       # Business logic
│   ├── setup_ollama.py     # Ollama setup script
│   └── requirements.txt    # Python dependencies
├── frontend/               # React frontend
│   ├── src/
│   │   ├── api/           # API client
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── stores/        # State management
│   │   └── types/         # TypeScript types
│   └── package.json       # Node dependencies
└── docs/                  # Documentation
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the backend directory:

```env
# Database
DATABASE_URL=sqlite:///./aifiesta.db

# Security
SECRET_KEY=your-secret-key-change-in-production

# LLM Providers (optional)
HUGGINGFACE_API_KEY=your-huggingface-key
TOGETHER_API_KEY=your-together-key
ANTHROPIC_API_KEY=your-anthropic-key

# Ollama settings
OLLAMA_BASE_URL=http://localhost:11434
```

### API Configuration

The backend supports multiple LLM providers:

- **Ollama** (default) - Local deployment
- **Hugging Face** - Cloud inference
- **Together AI** - Cloud deployment
- **Anthropic** - Claude models

## 🚀 Usage

### 1. Model Selection

- Use the sidebar to select which models to display
- Toggle models on/off for chat sessions
- View model categories and descriptions

### 2. Chat Interface

- Type your prompt in the chat input
- Select which models should respond
- View side-by-side responses
- Compare response times and token usage

### 3. Model Comparison

- Use the compare feature for detailed metrics
- See which model is fastest
- Identify the most efficient model
- Track performance over time

## 🔌 API Endpoints

### Models
- `GET /api/v1/models` - Get all available models
- `GET /api/v1/models/{model_id}` - Get specific model
- `GET /api/v1/models/category/{category}` - Get models by category
- `POST /api/v1/models/{model_id}/check` - Check model availability

### Chat
- `POST /api/v1/chat/generate` - Generate responses from multiple models
- `POST /api/v1/chat/single/{model_id}` - Generate response from single model
- `POST /api/v1/chat/compare` - Compare models with metrics
- `GET /api/v1/chat/models/status` - Get all models status

## 🛡️ Security

- No user data is stored permanently
- All API keys are optional and configurable
- Local deployment with Ollama ensures privacy
- HTTPS support for production deployment

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- [Ollama](https://ollama.ai) for local model deployment
- [Meta](https://ai.meta.com) for Llama models
- [Mistral AI](https://mistral.ai) for Mistral models
- [Microsoft](https://microsoft.com) for Phi models
- [Google](https://ai.google) for Gemma models

## 📞 Support

- Create an issue for bugs or feature requests
- Check the documentation in the `docs/` folder
- Join our community discussions

---

**Made with ❤️ for the open-source AI community**
