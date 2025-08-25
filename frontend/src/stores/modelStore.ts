import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Model {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  is_enabled: boolean;
}

interface ModelStore {
  models: Model[];
  visibleModels: Record<string, boolean>; // Controls which models show in ChatInterface
  chatEnabledModels: Record<string, boolean>; // Controls which models can chat
  setModels: (models: Model[]) => void;
  toggleVisibility: (id: string) => void; // Sidebar control
  toggleChatEnabled: (id: string) => void; // ChatInterface control
  setModelVisible: (id: string, visible: boolean) => void;
  setModelChatEnabled: (id: string, enabled: boolean) => void;
  deleteModel: (id: string) => void; // Delete model from store
  getVisibleModels: () => Model[];
  getChatEnabledModels: () => Model[];
}

export const useModelStore = create<ModelStore>()(
  persist(
    (set, get) => ({
      models: [],
      visibleModels: {},
      chatEnabledModels: {},
      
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
    }),
    {
      name: 'model-store',
      version: 2, // Increment version for new state structure
    }
  )
);
