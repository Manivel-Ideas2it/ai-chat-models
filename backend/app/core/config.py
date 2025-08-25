from pydantic_settings import BaseSettings
from typing import Optional, Dict, Any
import os

class Settings(BaseSettings):
    # Database
    database_url: str = "sqlite:///./aifiesta.db"
    
    # Security
    secret_key: str = "your-secret-key-change-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    
    # LLM Providers
    huggingface_api_key: Optional[str] = None
    together_api_key: Optional[str] = None
    anthropic_api_key: Optional[str] = None
    replicate_api_key: Optional[str] = None
    
    # Ollama settings
    ollama_base_url: str = "http://localhost:11434"
    
    # Rate limiting
    max_requests_per_minute: int = 60
    max_tokens_per_request: int = 4000
    
    # Model settings
    default_models: list = [
        "llama3:8b",
        "mistral:7b", 
        "phi3.5:3.8b",
        "gemma2:9b"
    ]
    
    # Available models configuration
    available_models: Dict[str, Dict[str, Any]] = {
        "llama3:8b": {
            "name": "Llama 3 8B",
            "provider": "ollama",
            "description": "Meta's latest open-source model with strong reasoning capabilities",
            "max_tokens": 4096,
            "category": "general"
        },
        "mistral:7b": {
            "name": "Mistral 7B",
            "provider": "ollama", 
            "description": "High-performance model with excellent multilingual support",
            "max_tokens": 8192,
            "category": "general"
        },
        "phi3.5:3.8b": {
            "name": "Phi-3.5 3.8B",
            "provider": "ollama",
            "description": "Microsoft's efficient model with excellent reasoning and coding",
            "max_tokens": 4096,
            "category": "reasoning"
        },
        "gemma2:9b": {
            "name": "Gemma 2 9B",
            "provider": "ollama",
            "description": "Google's balanced model with good performance and efficiency",
            "max_tokens": 8192,
            "category": "general"
        },
        "codellama:7b": {
            "name": "Code Llama 7B",
            "provider": "ollama",
            "description": "Specialized for code generation and programming tasks",
            "max_tokens": 4096,
            "category": "coding"
        },
        "starcoder:7b": {
            "name": "StarCoder 7B",
            "provider": "ollama",
            "description": "Code generation model trained on GitHub code",
            "max_tokens": 8192,
            "category": "coding"
        },
        "qwen:7b": {
            "name": "Qwen 7B",
            "provider": "ollama",
            "description": "Strong multilingual model with good reasoning",
            "max_tokens": 8192,
            "category": "multilingual"
        },
        "tinyllama:1.1b": {
            "name": "TinyLlama 1.1B",
            "provider": "ollama",
            "description": "Lightweight model for quick responses",
            "max_tokens": 2048,
            "category": "lightweight"
        }
    }
    
    class Config:
        env_file = ".env"

settings = Settings()
