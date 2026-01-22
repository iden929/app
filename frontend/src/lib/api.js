import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API_BASE = `${BACKEND_URL}/api`;

// Create axios instance
const api = axios.create({
    baseURL: API_BASE,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle auth errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authApi = {
    login: (credentials) => api.post('/auth/login', credentials),
    getMe: () => api.get('/auth/me'),
};

// Sales API
export const salesApi = {
    create: (sale) => api.post('/sales', sale),
    getAll: (params) => api.get('/sales', { params }),
    delete: (id) => api.delete(`/sales/${id}`),
};

// Inventory API
export const inventoryApi = {
    create: (item) => api.post('/inventory', item),
    getAll: (params) => api.get('/inventory', { params }),
    update: (id, data) => api.put(`/inventory/${id}`, data),
    delete: (id) => api.delete(`/inventory/${id}`),
};

// Customers API
export const customersApi = {
    create: (customer) => api.post('/customers', customer),
    getAll: (params) => api.get('/customers', { params }),
    getOne: (id) => api.get(`/customers/${id}`),
    delete: (id) => api.delete(`/customers/${id}`),
};

// Repairs API
export const repairsApi = {
    create: (repair) => api.post('/repairs', repair),
    getAll: (params) => api.get('/repairs', { params }),
    update: (id, data) => api.put(`/repairs/${id}`, data),
    delete: (id) => api.delete(`/repairs/${id}`),
};

// Stats API
export const statsApi = {
    getDashboard: () => api.get('/stats/dashboard'),
    getSalesByCategory: (period) => api.get('/stats/sales-by-category', { params: { period } }),
    getDailySales: (days) => api.get('/stats/daily-sales', { params: { days } }),
};

// Services API
export const servicesApi = {
    create: (service) => api.post('/services', service),
    getAll: (params) => api.get('/services', { params }),
    update: (id, data) => api.put(`/services/${id}`, data),
    delete: (id) => api.delete(`/services/${id}`),
};

// Warranties API
export const warrantiesApi = {
    create: (warranty) => api.post('/warranties', warranty),
    getAll: (params) => api.get('/warranties', { params }),
    getOne: (id) => api.get(`/warranties/${id}`),
    delete: (id) => api.delete(`/warranties/${id}`),
};

export default api;
