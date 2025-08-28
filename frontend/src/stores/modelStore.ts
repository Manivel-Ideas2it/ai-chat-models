import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';

interface Model {
  id: number;
  name: string;
  description?: string;
  icon?: string;
  is_enabled: boolean;
  type?: string;
  api_key?: string;
}

interface ModelStore {
  models: Model[];
  visibleModels: Record<number, boolean>; // Controls which models show in ChatInterface
  chatEnabledModels: Record<number, boolean>; // Controls which models can chat
  chatHistory: Record<number, any[]>; // Store chat history for each model
  isLoading: boolean; // Track loading state
  setModels: (models: Model[]) => void;
  toggleVisibility: (id: number) => void; // Sidebar control
  toggleChatEnabled: (id: number) => void; // ChatInterface control
  setModelVisible: (id: number, visible: boolean) => void;
  setModelChatEnabled: (id: number, enabled: boolean) => void;
  deleteModel: (id: number) => void; // Delete model from store
  getVisibleModels: () => Model[];
  getChatEnabledModels: () => Model[];
  createModel: (modelData: { name: string; type: string; api_key: string; description?: string }) => Promise<Model>;
  loadModels: () => Promise<void>;
  loadChatHistory: (modelId: number) => Promise<void>;
  clearChatHistory: (modelId: number) => Promise<void>;
  getChatHistory: (modelId: number) => any[];
}

export const useModelStore = create<ModelStore>()(
  persist(
    (set, get) => ({
      models: [],
      visibleModels: {},
      chatEnabledModels: {},
      chatHistory: {},
      isLoading: false, // Initialize loading state
      
      setModels: (models: Model[]) => {
        const { visibleModels, chatEnabledModels } = get();
        const initialVisible: Record<number, boolean> = {};
        const initialChatEnabled: Record<number, boolean> = {};
        models.forEach((m) => {
          // Preserve existing settings or use defaults
          initialVisible[m.id] = visibleModels[m.id] !== undefined ? visibleModels[m.id] : m.is_enabled;
          initialChatEnabled[m.id] = chatEnabledModels[m.id] !== undefined ? chatEnabledModels[m.id] : false;
        });
        set({ models, visibleModels: initialVisible, chatEnabledModels: initialChatEnabled });
      },
      
      loadModels: async () => {
        set({ isLoading: true }); // Set loading to true when starting to fetch
        try {
          const response = await axios.get('/api/models');
          const models = response.data;
          
          // Ensure models is an array
          const modelsArray = Array.isArray(models) ? models : [];
          
          const { visibleModels, chatEnabledModels } = get();
          const initialVisible: Record<number, boolean> = {};
          const initialChatEnabled: Record<number, boolean> = {};
          modelsArray.forEach((m: Model) => {
            // Preserve existing settings or use defaults
            initialVisible[m.id] = visibleModels[m.id] !== undefined ? visibleModels[m.id] : m.is_enabled;
            initialChatEnabled[m.id] = chatEnabledModels[m.id] !== undefined ? chatEnabledModels[m.id] : false;
          });
          set({ models: modelsArray, visibleModels: initialVisible, chatEnabledModels: initialChatEnabled });
        } catch (error) {
          console.error('Failed to load models:', error);
          // Start with empty models array if API fails
          set({ models: [], visibleModels: {}, chatEnabledModels: {} });
        } finally {
          set({ isLoading: false }); // Set loading to false after fetching
        }
      },

      createModel: async (modelData) => {
        try {
          const response = await axios.post('/api/models', modelData);
          const newModel = response.data;
          
          set((state) => ({
            models: [...state.models, newModel],
            visibleModels: {
              ...state.visibleModels,
              [newModel.id]: newModel.is_enabled,
            },
            chatEnabledModels: {
              ...state.chatEnabledModels,
              [newModel.id]: false, // Chat disabled by default
            },
          }));
          
          return newModel;
        } catch (error) {
          console.error('Failed to create model:', error);
          throw error;
        }
      },
      
      toggleVisibility: (id: number) => {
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

      toggleChatEnabled: (id: number) => {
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
      
      setModelVisible: (id: number, visible: boolean) => {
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

      setModelChatEnabled: (id: number, enabled: boolean) => {
        set((state) => ({
          chatEnabledModels: {
            ...state.chatEnabledModels,
            [id]: enabled,
          },
        }));
      },

      deleteModel: async (id: number) => {
        try {
          await axios.delete(`/api/models/${id}`);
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
        } catch (error) {
          console.error('Failed to delete model:', error);
          throw error;
        }
      },
      
      getVisibleModels: () => {
        const { models, visibleModels } = get();
        return models.filter((model) => visibleModels[model.id]);
      },

      getChatEnabledModels: () => {
        const { models, chatEnabledModels } = get();
        return models.filter((model) => chatEnabledModels[model.id]);
      },

      loadChatHistory: async (modelId: number) => {
        try {
          const response = await axios.get(`/api/chat-history/${modelId}`);
          const history = response.data.chat_history || [];
          
          set((state) => ({
            chatHistory: {
              ...state.chatHistory,
              [modelId]: history
            }
          }));
        } catch (error) {
          console.error('Failed to load chat history:', error);
          // Set empty history if API fails
          set((state) => ({
            chatHistory: {
              ...state.chatHistory,
              [modelId]: []
            }
          }));
        }
      },

      clearChatHistory: async (modelId: number) => {
        try {
          await axios.delete(`/api/chat-history/${modelId}`);
          
          set((state) => ({
            chatHistory: {
              ...state.chatHistory,
              [modelId]: []
            }
          }));
        } catch (error) {
          console.error('Failed to clear chat history:', error);
          throw error;
        }
      },

      getChatHistory: (modelId: number) => {
        const { chatHistory } = get();
        return chatHistory[modelId] || [];
      },
    }),
    {
      name: 'model-store',
      version: 2, // Increment version for new state structure
    }
  )
);
