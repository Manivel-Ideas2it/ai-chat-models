#!/usr/bin/env python3
"""
Setup script for Ollama models
This script helps users install the required Ollama models for AI Fiesta
"""

import asyncio
import aiohttp
import json
import sys
from typing import List, Dict

# Models to install
REQUIRED_MODELS = [
    "llama3:8b",
    "mistral:7b",
    "phi3.5:3.8b",
    "gemma2:9b",
    "codellama:7b",
    "starcoder:7b",
    "qwen:7b",
    "tinyllama:1.1b"
]

OPTIONAL_MODELS = [
    "llama3:70b",
    "mixtral:8x7b",
    "wizardcoder:7b",
    "replit-code:3b"
]

class OllamaSetup:
    def __init__(self, base_url: str = "http://localhost:11434"):
        self.base_url = base_url
        self.session = None
    
    async def get_session(self):
        if self.session is None:
            self.session = aiohttp.ClientSession()
        return self.session
    
    async def close_session(self):
        if self.session:
            await self.session.close()
            self.session = None
    
    async def check_ollama_status(self) -> bool:
        """Check if Ollama is running"""
        try:
            session = await self.get_session()
            async with session.get(f"{self.base_url}/api/tags") as response:
                return response.status == 200
        except Exception as e:
            print(f"❌ Ollama is not running: {e}")
            return False
    
    async def get_installed_models(self) -> List[str]:
        """Get list of installed models"""
        try:
            session = await self.get_session()
            async with session.get(f"{self.base_url}/api/tags") as response:
                if response.status == 200:
                    data = await response.json()
                    return [model["name"] for model in data.get("models", [])]
                return []
        except Exception as e:
            print(f"Error getting installed models: {e}")
            return []
    
    async def install_model(self, model_name: str) -> bool:
        """Install a model"""
        try:
            session = await self.get_session()
            print(f"📥 Installing {model_name}...")
            
            payload = {
                "name": model_name
            }
            
            async with session.post(
                f"{self.base_url}/api/pull",
                json=payload
            ) as response:
                if response.status == 200:
                    print(f"✅ Successfully installed {model_name}")
                    return True
                else:
                    error_text = await response.text()
                    print(f"❌ Failed to install {model_name}: {error_text}")
                    return False
        except Exception as e:
            print(f"❌ Error installing {model_name}: {e}")
            return False
    
    async def setup_models(self, models: List[str], required: bool = True):
        """Setup models"""
        print(f"\n{'='*50}")
        print(f"Setting up {'required' if required else 'optional'} models...")
        print(f"{'='*50}")
        
        installed_models = await self.get_installed_models()
        
        for model in models:
            if model in installed_models:
                print(f"✅ {model} is already installed")
            else:
                success = await self.install_model(model)
                if not success and required:
                    print(f"❌ Failed to install required model {model}")
                    return False
        
        return True

async def main():
    print("🚀 AI Fiesta - Ollama Setup")
    print("="*50)
    
    setup = OllamaSetup()
    
    # Check if Ollama is running
    print("🔍 Checking Ollama status...")
    if not await setup.check_ollama_status():
        print("\n❌ Ollama is not running!")
        print("Please install and start Ollama first:")
        print("1. Visit https://ollama.ai")
        print("2. Download and install Ollama")
        print("3. Start Ollama")
        print("4. Run this script again")
        return
    
    print("✅ Ollama is running!")
    
    # Install required models
    success = await setup.setup_models(REQUIRED_MODELS, required=True)
    if not success:
        print("\n❌ Failed to install required models")
        return
    
    # Ask about optional models
    print(f"\n{'='*50}")
    print("Optional Models")
    print(f"{'='*50}")
    print("The following models are optional but recommended:")
    for model in OPTIONAL_MODELS:
        print(f"  - {model}")
    
    install_optional = input("\nWould you like to install optional models? (y/N): ").lower().strip()
    if install_optional in ['y', 'yes']:
        await setup.setup_models(OPTIONAL_MODELS, required=False)
    
    await setup.close_session()
    
    print(f"\n{'='*50}")
    print("✅ Setup complete!")
    print(f"{'='*50}")
    print("You can now start the AI Fiesta backend:")
    print("cd backend")
    print("uvicorn app.main:app --reload")
    print("\nAnd the frontend:")
    print("cd frontend")
    print("npm install")
    print("npm run dev")

if __name__ == "__main__":
    asyncio.run(main())
