#!/usr/bin/env python3
"""
Test script for chat functionality debugging
"""

import requests
import json

BASE_URL = "http://localhost:8000"

def test_debug_models():
    """Check what models are in the database"""
    print("Checking models in database...")
    
    try:
        response = requests.get(f"{BASE_URL}/api/debug/models")
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"Total models: {data['total_models']}")
            for model in data['models']:
                print(f"  - ID: {model['id']}, Name: {model['name']}, Type: {model['type']}, Has API Key: {model['has_api_key']}")
        else:
            print(f"Error: {response.text}")
    except Exception as e:
        print(f"Error: {e}")

def test_chat_with_model(model_id: str, message: str = "Hello, how are you?"):
    """Test chatting with a specific model"""
    print(f"\nTesting chat with model {model_id}...")
    
    chat_data = {
        "message": message,
        "model_id": model_id
    }
    
    try:
        response = requests.post(f"{BASE_URL}/api/chat/{model_id}", json=chat_data)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Success! Response: {data['content'][:100]}...")
        else:
            print(f"❌ Error: {response.text}")
            
    except Exception as e:
        print(f"❌ Exception: {e}")

def test_model_creation():
    """Test creating a model with a test API key"""
    print("\nTesting model creation...")
    
    model_data = {
        "name": "Test Model",
        "type": "openai",
        "api_key": "sk-test-key-123456789",
        "description": "Test model for debugging"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/api/models", json=model_data)
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Model created: {data['id']}")
            return data['id']
        else:
            print(f"❌ Error: {response.text}")
            return None
    except Exception as e:
        print(f"❌ Exception: {e}")
        return None

if __name__ == "__main__":
    print("Chat Debugging Test")
    print("=" * 50)
    
    # Check current models
    test_debug_models()
    
    # Test with model-1 specifically
    test_chat_with_model("model-1")
    
    # Create a test model if needed
    print("\n" + "=" * 50)
    print("Creating test model...")
    test_model_id = test_model_creation()
    
    if test_model_id:
        test_chat_with_model(test_model_id)
    
    print("\nDebug test completed!")

