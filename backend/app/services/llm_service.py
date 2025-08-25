import asyncio
import aiohttp
import json
import time
from typing import Dict, List, Optional, Any
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)

class LLMService:
    def __init__(self):
        self.ollama_base_url = settings.ollama_base_url
        self.session = None
    
    async def get_session(self):
        if self.session is None:
            self.session = aiohttp.ClientSession()
        return self.session
    
    async def close_session(self):
        if self.session:
            await self.session.close()
            self.session = None
    
    async def generate_response(
        self, 
        model_id: str, 
        prompt: str, 
        system_prompt: Optional[str] = None,
        max_tokens: Optional[int] = None,
        temperature: float = 0.7
    ) -> Dict[str, Any]:
        """Generate response from a specific model"""
        start_time = time.time()
        
        try:
            model_config = settings.available_models.get(model_id)
            if not model_config:
                raise ValueError(f"Model {model_id} not found in configuration")
            
            provider = model_config.get("provider", "ollama")
            
            if provider == "ollama":
                response = await self._call_ollama(
                    model_id, prompt, system_prompt, max_tokens, temperature
                )
            elif provider == "huggingface":
                response = await self._call_huggingface(
                    model_id, prompt, system_prompt, max_tokens, temperature
                )
            elif provider == "together":
                response = await self._call_together(
                    model_id, prompt, system_prompt, max_tokens, temperature
                )
            else:
                raise ValueError(f"Provider {provider} not supported")
            
            end_time = time.time()
            response_time = int((end_time - start_time) * 1000)  # Convert to milliseconds
            
            return {
                "content": response.get("content", ""),
                "model_id": model_id,
                "response_time": response_time,
                "tokens_used": response.get("tokens_used", 0),
                "metadata": response.get("metadata", {})
            }
            
        except Exception as e:
            logger.error(f"Error generating response for model {model_id}: {str(e)}")
            return {
                "content": f"Error: {str(e)}",
                "model_id": model_id,
                "response_time": 0,
                "tokens_used": 0,
                "metadata": {"error": str(e)}
            }
    
    async def generate_responses_parallel(
        self, 
        model_ids: List[str], 
        prompt: str, 
        system_prompt: Optional[str] = None,
        max_tokens: Optional[int] = None,
        temperature: float = 0.7
    ) -> List[Dict[str, Any]]:
        """Generate responses from multiple models in parallel"""
        tasks = [
            self.generate_response(
                model_id, prompt, system_prompt, max_tokens, temperature
            )
            for model_id in model_ids
        ]
        
        responses = await asyncio.gather(*tasks, return_exceptions=True)
        
        # Handle exceptions
        processed_responses = []
        for i, response in enumerate(responses):
            if isinstance(response, Exception):
                processed_responses.append({
                    "content": f"Error: {str(response)}",
                    "model_id": model_ids[i],
                    "response_time": 0,
                    "tokens_used": 0,
                    "metadata": {"error": str(response)}
                })
            else:
                processed_responses.append(response)
        
        return processed_responses
    
    async def _call_ollama(
        self, 
        model_id: str, 
        prompt: str, 
        system_prompt: Optional[str] = None,
        max_tokens: Optional[int] = None,
        temperature: float = 0.7
    ) -> Dict[str, Any]:
        """Call Ollama API"""
        session = await self.get_session()
        
        payload = {
            "model": model_id,
            "prompt": prompt,
            "stream": False,
            "options": {
                "temperature": temperature,
                "num_predict": max_tokens or 2048
            }
        }
        
        if system_prompt:
            payload["system"] = system_prompt
        
        async with session.post(
            f"{self.ollama_base_url}/api/generate",
            json=payload
        ) as response:
            if response.status == 200:
                data = await response.json()
                return {
                    "content": data.get("response", ""),
                    "tokens_used": data.get("eval_count", 0),
                    "metadata": {
                        "prompt_eval_count": data.get("prompt_eval_count", 0),
                        "eval_count": data.get("eval_count", 0),
                        "eval_duration": data.get("eval_duration", 0)
                    }
                }
            else:
                error_text = await response.text()
                raise Exception(f"Ollama API error: {response.status} - {error_text}")
    
    async def _call_huggingface(
        self, 
        model_id: str, 
        prompt: str, 
        system_prompt: Optional[str] = None,
        max_tokens: Optional[int] = None,
        temperature: float = 0.7
    ) -> Dict[str, Any]:
        """Call Hugging Face Inference API"""
        if not settings.huggingface_api_key:
            raise Exception("Hugging Face API key not configured")
        
        session = await self.get_session()
        
        headers = {
            "Authorization": f"Bearer {settings.huggingface_api_key}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "inputs": prompt,
            "parameters": {
                "max_new_tokens": max_tokens or 512,
                "temperature": temperature,
                "return_full_text": False
            }
        }
        
        async with session.post(
            f"https://api-inference.huggingface.co/models/{model_id}",
            headers=headers,
            json=payload
        ) as response:
            if response.status == 200:
                data = await response.json()
                return {
                    "content": data[0].get("generated_text", ""),
                    "tokens_used": len(data[0].get("generated_text", "").split()),
                    "metadata": {"provider": "huggingface"}
                }
            else:
                error_text = await response.text()
                raise Exception(f"Hugging Face API error: {response.status} - {error_text}")
    
    async def _call_together(
        self, 
        model_id: str, 
        prompt: str, 
        system_prompt: Optional[str] = None,
        max_tokens: Optional[int] = None,
        temperature: float = 0.7
    ) -> Dict[str, Any]:
        """Call Together AI API"""
        if not settings.together_api_key:
            raise Exception("Together AI API key not configured")
        
        session = await self.get_session()
        
        headers = {
            "Authorization": f"Bearer {settings.together_api_key}",
            "Content-Type": "application/json"
        }
        
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})
        
        payload = {
            "model": model_id,
            "messages": messages,
            "max_tokens": max_tokens or 512,
            "temperature": temperature
        }
        
        async with session.post(
            "https://api.together.xyz/v1/chat/completions",
            headers=headers,
            json=payload
        ) as response:
            if response.status == 200:
                data = await response.json()
                return {
                    "content": data["choices"][0]["message"]["content"],
                    "tokens_used": data["usage"]["total_tokens"],
                    "metadata": {
                        "provider": "together",
                        "prompt_tokens": data["usage"]["prompt_tokens"],
                        "completion_tokens": data["usage"]["completion_tokens"]
                    }
                }
            else:
                error_text = await response.text()
                raise Exception(f"Together AI API error: {response.status} - {error_text}")
    
    async def get_available_models(self) -> List[Dict[str, Any]]:
        """Get list of available models"""
        models = []
        for model_id, config in settings.available_models.items():
            models.append({
                "id": model_id,
                "name": config["name"],
                "provider": config["provider"],
                "description": config["description"],
                "category": config["category"],
                "max_tokens": config["max_tokens"],
                "is_enabled": config.get("is_enabled", True)
            })
        return models
    
    async def check_model_availability(self, model_id: str) -> bool:
        """Check if a model is available and ready to use"""
        try:
            if model_id in settings.available_models:
                provider = settings.available_models[model_id]["provider"]
                if provider == "ollama":
                    return await self._check_ollama_model(model_id)
                # Add checks for other providers as needed
                return True
            return False
        except Exception as e:
            logger.error(f"Error checking model availability for {model_id}: {str(e)}")
            return False
    
    async def _check_ollama_model(self, model_id: str) -> bool:
        """Check if Ollama model is available"""
        try:
            session = await self.get_session()
            async with session.get(f"{self.ollama_base_url}/api/tags") as response:
                if response.status == 200:
                    data = await response.json()
                    models = [model["name"] for model in data.get("models", [])]
                    return model_id in models
                return False
        except Exception as e:
            logger.error(f"Error checking Ollama model {model_id}: {str(e)}")
            return False

# Global instance
llm_service = LLMService()
