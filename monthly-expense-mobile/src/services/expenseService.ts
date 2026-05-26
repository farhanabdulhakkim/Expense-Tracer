import { api } from './api';

export const getExpenses = async (timeframe?: string) => {
  const response = await api.get('/expenses', { params: { timeframe } });
  return response.data;
};

export const createExpense = async (expenseData: any) => {
  const response = await api.post('/expenses', expenseData);
  return response.data;
};

export const updateExpense = async (id: string, expenseData: any) => {
  const response = await api.put(`/expenses/${id}`, expenseData);
  return response.data;
};

export const deleteExpense = async (id: string) => {
  const response = await api.delete(`/expenses/${id}`);
  return response.data;
};

export const getExpenseSummary = async (timeframe?: string) => {
  const response = await api.get('/expenses/summary', { params: { timeframe } });
  return response.data;
};

export const getCategorySummary = async (timeframe?: string) => {
  const response = await api.get('/expenses/category-summary', { params: { timeframe } });
  return response.data;
};

export const getMonthlyTrends = async () => {
  const response = await api.get('/expenses/monthly-trends');
  return response.data;
};

export const getTopCategory = async (timeframe?: string) => {
  const response = await api.get('/expenses/top-category', { params: { timeframe } });
  return response.data;
};

export const getRecentExpenses = async (timeframe?: string) => {
  const response = await api.get('/expenses/recent', { params: { timeframe } });
  return response.data;
};