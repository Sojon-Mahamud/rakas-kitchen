import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'https://rakas-kitchen.onrender.com/api',
});

export default api;

// Production build trigger
