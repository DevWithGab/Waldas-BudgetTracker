import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests if it exists
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// ============================================
// WALLET API
// ============================================
export const walletAPI = {
    getAll: async () => {
        const response = await api.get('/wallets');
        return response.data;
    },
    getById: async (id) => {
        const response = await api.get(`/wallets/${id}`);
        return response.data;
    },
    create: async (walletData) => {
        const response = await api.post('/wallets', walletData);
        return response.data;
    },
    update: async (id, walletData) => {
        const response = await api.put(`/wallets/${id}`, walletData);
        return response.data;
    },
    delete: async (id) => {
        const response = await api.delete(`/wallets/${id}`);
        return response.data;
    },
};

// ============================================
// TRANSACTION API
// ============================================
export const transactionAPI = {
    getAll: async () => {
        const response = await api.get('/transactions');
        return response.data;
    },
    getById: async (id) => {
        const response = await api.get(`/transactions/${id}`);
        return response.data;
    },
    getByWallet: async (walletId) => {
        const response = await api.get(`/transactions/wallet/${walletId}`);
        return response.data;
    },
    create: async (transactionData) => {
        const response = await api.post('/transactions', transactionData);
        return response.data;
    },
    update: async (id, transactionData) => {
        const response = await api.put(`/transactions/${id}`, transactionData);
        return response.data;
    },
    delete: async (id) => {
        const response = await api.delete(`/transactions/${id}`);
        return response.data;
    },
};

// ============================================
// BUDGET API
// ============================================
export const budgetAPI = {
    getAll: async (queryParams = '') => {
        const response = await api.get(`/budgets${queryParams}`);
        return response.data;
    },
    create: async (budgetData) => {
        const response = await api.post('/budgets', budgetData);
        return response.data;
    },
    update: async (id, budgetData) => {
        const response = await api.put(`/budgets/${id}`, budgetData);
        return response.data;
    },
    delete: async (id) => {
        const response = await api.delete(`/budgets/${id}`);
        return response.data;
    },
};

// ============================================
// SAVINGS API
// ============================================
export const savingsAPI = {
    getAll: async () => {
        const response = await api.get('/savings');
        return response.data;
    },
    create: async (savingsData) => {
        const response = await api.post('/savings', savingsData);
        return response.data;
    },
    update: async (id, savingsData) => {
        const response = await api.put(`/savings/${id}`, savingsData);
        return response.data;
    },
    delete: async (id) => {
        const response = await api.delete(`/savings/${id}`);
        return response.data;
    },
};

export default api;
