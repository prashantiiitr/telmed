import api from './api';

export const requestOtp = (email, role='patient') => {
  return api.post('/api/auth/request-otp', { email, role });
};

export const verifyOtp = (email, otp) => {
  return api.post('/api/auth/verify-otp', { email, otp });
};

export const getMe = () => api.get('/api/auth/me');
