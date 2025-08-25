const API_BASE_URL = 'http://localhost:8000/api/v1';

export interface Model {
  id: string;
  name: string;
  provider: string;
  description: string;
  category: string;
  max_tokens: number;
  is_enabled: boolean;
  is_available?: boolean;
}

export interface ChatRequest {
  prompt: string;
  model_ids: string[];
  system_prompt?: string;
  max_tokens?: number;
  temperature?: number;
}

export interface ChatResponse {
  content: string;
  model_id: string;
  response_time: number;
  tokens_used: number;
  metadata: Record<string, any>;
}

export interface MultiModelResponse {
  responses: ChatResponse[];
  total_time: number;
  total_tokens: number;
}

export interface ModelComparison {
  responses: ChatResponse[];
  metrics: {
    fastest_model: string;
    fastest_time: number;
    most_efficient_model: string;
    least_tokens: number;
    total_tokens: number;
    average_time: number;
  };
}

class LLMApi {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Models API
  async getAvailableModels(): Promise<{ models: Model[]; total: number }> {
    return this.request<{ models: Model[]; total: number }>('/models');
  }

  async getModel(modelId: string): Promise<Model> {
    return this.request<Model>(`/models/${modelId}`);
  }

  async getModelsByCategory(category: string): Promise<{ models: Model[]; category: string; total: number }> {
    return this.request<{ models: Model[]; category: string; total: number }>(`/models/category/${category}`);
  }

  async getModelsByProvider(provider: string): Promise<{ models: Model[]; provider: string; total: number }> {
    return this.request<{ models: Model[]; provider: string; total: number }>(`/models/providers/${provider}`);
  }

  async checkModelAvailability(modelId: string): Promise<{ model_id: string; is_available: boolean }> {
    return this.request<{ model_id: string; is_available: boolean }>(`/models/${modelId}/check`, {
      method: 'POST',
    });
  }

  async getModelsStatus(): Promise<{ models: Model[]; total: number; available: number }> {
    return this.request<{ models: Model[]; total: number; available: number }>('/chat/models/status');
  }

  // Chat API
  async generateResponses(request: ChatRequest): Promise<MultiModelResponse> {
    return this.request<MultiModelResponse>('/chat/generate', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async generateSingleResponse(modelId: string, request: ChatRequest): Promise<ChatResponse> {
    return this.request<ChatResponse>(`/chat/single/${modelId}`, {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async compareModels(request: ChatRequest): Promise<ModelComparison> {
    return this.request<ModelComparison>('/chat/compare', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // Health check
  async healthCheck(): Promise<{ status: string }> {
    return this.request<{ status: string }>('/health');
  }
}

// Export singleton instance
export const llmApi = new LLMApi();

// Export for testing or custom configuration
export { LLMApi };
