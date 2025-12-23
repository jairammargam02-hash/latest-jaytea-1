import { FormSubmission } from '../types';
import { FORMSPREE_ENDPOINT } from '../constants';

const STORAGE_KEY = 'jaytea_submissions';

export const FormService = {
  getSubmissions: (): FormSubmission[] => {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  },

  // Saves to local storage AND sends to Formspree
  submit: async (type: 'contact' | 'franchise', data: any): Promise<boolean> => {
    // 1. Save to Local Storage (Simulating DB for Admin Panel)
    try {
      const submissions = FormService.getSubmissions();
      const newSubmission: FormSubmission = {
        id: `sub-${Date.now()}`,
        type,
        data,
        date: new Date().toISOString(),
        status: 'new'
      };
      submissions.unshift(newSubmission);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
    } catch (e) {
      console.error("Local save failed", e);
    }

    // 2. Submit to Formspree
    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });
      return response.ok;
    } catch (e) {
      console.error("Formspree submit failed", e);
      return false;
    }
  },
  
  markAsRead: (id: string) => {
    const submissions = FormService.getSubmissions();
    const index = submissions.findIndex(s => s.id === id);
    if(index >= 0) {
      submissions[index].status = 'read';
      localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
    }
  }
};