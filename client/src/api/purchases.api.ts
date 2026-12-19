import authApi from './auth.api';

export const PurchasesAPI = {
  getPurchases: () => authApi.get('/student/purchases').then(res => res.data),
  getPurchaseById: (id: string) => authApi.get(`/student/purchases/${id}`).then(res => res.data),
};
