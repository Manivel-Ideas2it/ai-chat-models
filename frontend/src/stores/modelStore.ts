import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { llmApi, type Model as ApiModel } from '../api/llmApi';

interface Model {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  is_enabled: boolean;
  provider?: string;
  category?: string;
  max_tokens?: number;
  is_available?: boolean;
}

interface ModelStore {
  models: Model[];
  visibleModels: Record<string, boolean>; // Controls which models show in ChatInterface
  chatEnabledModels: Record<string, boolean>; // Controls which models can chat
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setModels: (models: Model[]) => void;
  toggleVisibility: (id: string) => void; // Sidebar control
  toggleChatEnabled: (id: string) => void; // ChatInterface control
  setModelVisible: (id: string, visible: boolean) => void;
  setModelChatEnabled: (id: string, enabled: boolean) => void;
  deleteModel: (id: string) => void; // Delete model from store
  getVisibleModels: () => Model[];
  getChatEnabledModels: () => Model[];
  
  // API Actions
  fetchModels: () => Promise<void>;
  checkModelAvailability: (modelId: string) => Promise<boolean>;
  refreshModelsStatus: () => Promise<void>;
}

export const useModelStore = create<ModelStore>()(
  persist(
    (set, get) => ({
      models: [],
      visibleModels: {},
      chatEnabledModels: {},
      isLoading: false,
      error: null,
      
      setModels: (models: Model[]) => {
        const initialVisible: Record<string, boolean> = {};
        const initialChatEnabled: Record<string, boolean> = {};
        models.forEach((m) => {
          initialVisible[m.id] = m.is_enabled;
          initialChatEnabled[m.id] = false; // Chat disabled by default
        });
        set({ models, visibleModels: initialVisible, chatEnabledModels: initialChatEnabled });
      },
      
      toggleVisibility: (id: string) => {
        set((state) => {
          const newVisible = !state.visibleModels[id];
          return {
            visibleModels: {
              ...state.visibleModels,
              [id]: newVisible,
            },
            // When visibility is enabled, disable chat by default
            // When visibility is disabled, also disable chat
            chatEnabledModels: {
              ...state.chatEnabledModels,
              [id]: false, // Always disable chat when toggling visibility
            },
          };
        });
      },

      toggleChatEnabled: (id: string) => {
        set((state) => {
          const newChatEnabled = !state.chatEnabledModels[id];
          return {
            chatEnabledModels: {
              ...state.chatEnabledModels,
              [id]: newChatEnabled,
            },
          };
        });
      },
      
      setModelVisible: (id: string, visible: boolean) => {
        set((state) => ({
          visibleModels: {
            ...state.visibleModels,
            [id]: visible,
          },
          // When visibility is enabled, disable chat by default
          // When visibility is disabled, also disable chat
          chatEnabledModels: {
            ...state.chatEnabledModels,
            [id]: false, // Always disable chat when setting visibility
          },
        }));
      },

      setModelChatEnabled: (id: string, enabled: boolean) => {
        set((state) => ({
          chatEnabledModels: {
            ...state.chatEnabledModels,
            [id]: enabled,
          },
        }));
      },

      deleteModel: (id: string) => {
        set((state) => ({
          models: state.models.filter((model) => model.id !== id),
          visibleModels: {
            ...state.visibleModels,
            [id]: false,
          },
          chatEnabledModels: {
            ...state.chatEnabledModels,
            [id]: false,
          },
        }));
      },
      
      getVisibleModels: () => {
        const { models, visibleModels } = get();
        return models.filter((model) => visibleModels[model.id]);
      },

      getChatEnabledModels: () => {
        const { models, chatEnabledModels } = get();
        return models.filter((model) => chatEnabledModels[model.id]);
      },

      // API Actions
      fetchModels: async () => {
        set({ isLoading: true, error: null });
        try {
          const response = await llmApi.getAvailableModels();
          const models: Model[] = response.models.map((apiModel: ApiModel) => ({
            id: apiModel.id,
            name: apiModel.name,
            description: apiModel.description,
            is_enabled: apiModel.is_enabled,
            provider: apiModel.provider,
            category: apiModel.category,
            max_tokens: apiModel.max_tokens,
            is_available: apiModel.is_available,
          }));
          
          const { setModels } = get();
          setModels(models);
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to fetch models' });
        } finally {
          set({ isLoading: false });
        }
      },

      checkModelAvailability: async (modelId: string): Promise<boolean> => {
        try {
          const response = await llmApi.checkModelAvailability(modelId);
          return response.is_available;
        } catch (error) {
          console.error('Error checking model availability:', error);
          return false;
        }
      },

      refreshModelsStatus: async () => {
        try {
          const response = await llmApi.getModelsStatus();
          const models: Model[] = response.models.map((apiModel: ApiModel) => ({
            id: apiModel.id,
            name: apiModel.name,
            description: apiModel.description,
            is_enabled: apiModel.is_enabled,
            provider: apiModel.provider,
            category: apiModel.category,
            max_tokens: apiModel.max_tokens,
            is_available: apiModel.is_available,
          }));
          
          set((state) => ({
            models: models.map(model => ({
              ...model,
              // Preserve existing visibility and chat enabled states
              is_enabled: state.visibleModels[model.id] ?? model.is_enabled,
            }))
          }));
        } catch (error) {
          console.error('Error refreshing models status:', error);
        }
      },
    }),
    {
      name: 'model-store',
      version: 3, // Increment version for new state structure with API integration
    }
  )
);
