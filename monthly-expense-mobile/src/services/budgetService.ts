import { api } from './api';

export const setBudget = async (budgetData: any) => {
  const response = await api.post('/budget', budgetData);
  return response.data;
};

export const getBudgetStatus = async () => {
  const response = await api.get('/budget/status');
  return response.data;
};
