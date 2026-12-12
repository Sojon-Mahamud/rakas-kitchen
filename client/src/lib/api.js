import axios from 'axios';

const api = axios.create({
  baseURL: 'https://rakas-kitchen.onrender.com/api',
});

export default api;

// Production build trigger
