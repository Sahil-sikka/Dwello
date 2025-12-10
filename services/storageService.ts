
import { User } from '../types';
import { CURRENT_USER as DEFAULT_USER } from '../constants';

const STORAGE_KEYS = {
  CURRENT_USER: 'homie_current_user',
  IS_LOGGED_IN: 'homie_is_logged_in',
};

export const storageService = {
  saveUser: (user: User) => {
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } catch (e) {
      console.error("Failed to save user", e);
    }
  },

  getUser: (): User => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error("Failed to load user", e);
    }
    return DEFAULT_USER;
  },

  setLoggedIn: (status: boolean) => {
    localStorage.setItem(STORAGE_KEYS.IS_LOGGED_IN, JSON.stringify(status));
  },

  isLoggedIn: (): boolean => {
    const stored = localStorage.getItem(STORAGE_KEYS.IS_LOGGED_IN);
    return stored ? JSON.parse(stored) : false;
  },
  
  clearSession: () => {
      localStorage.removeItem(STORAGE_KEYS.IS_LOGGED_IN);
      // We keep the user profile for convenience, but log them out
  }
};
