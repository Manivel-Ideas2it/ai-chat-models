#!/usr/bin/env python3
"""
Test script for ModelMatrix API
"""

import requests
import json

BASE_URL = "http://localhost:8000"

def test_create_model():
    """Test creating a new model"""
    print("Testing model creation...")
    
    model_data = {
        "name": "Test GPT-3.5",
        "type": "openai",
        "api_key": "sk-test-key-123456789",
        "description": "Test model for development"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/api/models", json=model_data)
        print(f"Status: {response.status_code}")
        print(f"Response: {response.json()}")
        return response.json() if response.status_code == 200 else None
    except Exception as e:
        print(f"Error: {e}")
        return None

def test_get_models():
    """Test getting all models"""
    print("\nTesting get models...")
    
    try:
        response = requests.get(f"{BASE_URL}/api/models")
        print(f"Status: {response.status_code}")
        print(f"Response: {response.json()}")
        return response.json() if response.status_code == 200 else None
    except Exception as e:
        print(f"Error: {e}")
        return None

def test_chat(model_id):
    """Test chatting with a model"""
    print(f"\nTesting chat with model {model_id}...")
    
    chat_data = {
        "message": "Hello, how are you?",
        "model_id": model_id
    }
    
    try:
        response = requests.post(f"{BASE_URL}/api/chat/{model_id}", json=chat_data)
        print(f"Status: {response.status_code}")
        print(f"Response: {response.json()}")
        return response.json() if response.status_code == 200 else None
    except Exception as e:
        print(f"Error: {e}")
        return None

if __name__ == "__main__":
    print("ModelMatrix API Test")
    print("=" * 50)
    
    # Test model creation
    model = test_create_model()
    
    # Test getting models
    models = test_get_models()
    
    # Test chat if model was created
    if model and model.get('id'):
        test_chat(model['id'])
    
    print("\nTest completed!")


