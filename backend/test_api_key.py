#!/usr/bin/env python3
"""
Test script for API key validation endpoint
"""

import requests
import json

BASE_URL = "http://localhost:8000"

def test_api_key_endpoint():
    """Test the API key validation endpoint"""
    print("Testing API key validation endpoint...")
    
    # Test with invalid OpenAI key
    test_data = {
        "type": "openai",
        "api_key": "sk-invalid-key-123456789"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/api/test-api-key", json=test_data)
        print(f"Status: {response.status_code}")
        print(f"Response: {response.json()}")
        
        if response.status_code == 200:
            print("✅ API key validation endpoint is working!")
            result = response.json()
            if not result.get("valid"):
                print("✅ Correctly identified invalid API key")
            else:
                print("❌ Unexpectedly marked invalid key as valid")
        else:
            print("❌ API key validation endpoint failed")
            
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    print("API Key Validation Test")
    print("=" * 50)
    test_api_key_endpoint()
    print("\nTest completed!")
