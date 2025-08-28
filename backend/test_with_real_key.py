#!/usr/bin/env python3
"""
Test script for chat functionality with real API key
"""

import requests
import json
import os

BASE_URL = "http://localhost:8000"

def create_model_with_real_key(api_key: str, model_name: str = "Test GPT-3.5"):
    """Create a model with a real API key"""
    print(f"Creating model '{model_name}' with real API key...")
    
    model_data = {
        "name": model_name,
        "type": "openai",
        "api_key": api_key,
        "description": "Test model with real API key"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/api/models", json=model_data)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Model created successfully!")
            print(f"   ID: {data['id']}")
            print(f"   Name: {data['name']}")
            print(f"   Type: {data['type']}")
            return data['id']
        else:
            print(f"❌ Error: {response.text}")
            return None
    except Exception as e:
        print(f"❌ Exception: {e}")
        return None

def test_chat_with_model(model_id: str, message: str = "Hello, how are you?"):
    """Test chatting with a specific model"""
    print(f"\nTesting chat with model {model_id}...")
    print(f"Message: '{message}'")
    
    chat_data = {
        "message": message
    }
    
    try:
        response = requests.post(f"{BASE_URL}/api/chat/{model_id}", json=chat_data)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Success!")
            print(f"Response: {data['content']}")
        else:
            print(f"❌ Error: {response.text}")
            
    except Exception as e:
        print(f"❌ Exception: {e}")

def main():
    print("Real API Key Test")
    print("=" * 50)
    
    # Get API key from user
    api_key = input("Enter your OpenAI API key (or press Enter to skip): ").strip()
    
    if not api_key:
        print("No API key provided. Skipping test.")
        return
    
    if not api_key.startswith("sk-"):
        print("Warning: API key doesn't start with 'sk-'. This might not be a valid OpenAI key.")
        continue_test = input("Continue anyway? (y/N): ").strip().lower()
        if continue_test != 'y':
            return
    
    # Create model
    model_id = create_model_with_real_key(api_key)
    
    if model_id:
        # Test chat
        test_chat_with_model(model_id)
        
        # Test with a more complex message
        test_chat_with_model(model_id, "What is the capital of France and why is it famous?")
    
    print("\nTest completed!")

if __name__ == "__main__":
    main()
