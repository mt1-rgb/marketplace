import { ajaxRequest } from './helpers/ajaxHelper';
import { create } from 'zustand';

export const useCompanyAPIStore = create((set) => ({
  apis: [],
  loading: false,
  error: '',
  fetchCompanyAPIs: async () => {
    set({ loading: true, error: '' });
    try {
      const response = await ajaxRequest({
        type: 'ps_get_company_apis',
        data: {}
      });
      if (response.success) {
        set({ apis: response.data.apis || [], loading: false });
      } else {
        set({ error: response.data?.message || 'Failed to load APIs', loading: false });
      }
    } catch (err) {
      set({ error: 'Error loading APIs', loading: false });
    }
  },
}));


