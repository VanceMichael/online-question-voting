import api from './client';
import type { User } from '../types';

export interface AuthResponse {
  access_token: string;
  token_type: string;
}

export const register = async (email: string, password: string): Promise<User> => {
  const response = await api.post<User>('/auth/register', { email, password });
  return response.data;
};

export const login = async (email: string, password: string): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>('/auth/login', { email, password });
  return response.data;
};

export const getCurrentUser = async (): Promise<User> => {
  const response = await api.get<User>('/auth/me');
  return response.data;
};
