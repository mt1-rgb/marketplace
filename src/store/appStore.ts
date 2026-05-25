import { create } from 'zustand';
import { ajaxRequest } from '../helpers/ajaxHelper';

interface AppState {
  settings: Record<string, any>;
  licenseValid: boolean;
  loading: boolean;
  error: string;
  fetchSettings: () => Promise<void>;
}

export const useAppStore = create<AppState>((set) => ({
  settings: {},
  licenseValid: false,
  loading: true,
  error: '',
  fetchSettings: async () => {
    set({ loading: true, error: '' });
    try {
      const response = await ajaxRequest({
        type: 'ps_get_settings',
        data: {}
      });
      if (response.success) {
        set({ settings: response.data.settings || {}, licenseValid: !!response.data.licenseValid, loading: false });
      } else {
        set({ error: response.data?.message || 'Failed to load settings', loading: false });
      }
    } catch (err) {
      set({ error: 'Error loading settings', loading: false });
    }
  },
}));
