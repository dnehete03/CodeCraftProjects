import authApi from './auth.api';
import type { Invoice } from './invoice.api';

export interface GetInvoicesResponse {
  success: boolean;
  total?: number;
  page?: number;
  limit?: number;
  invoices: Invoice[];
}

export const AdminInvoiceAPI = {
  getInvoices: (params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    dateRange?: string;
    minAmount?: number;
    maxAmount?: number;
    exportFormat?: string;
  }) => authApi.get<GetInvoicesResponse>('/admin/invoices', { params }).then((res) => res.data),

  emailInvoice: (id: string) =>
    authApi.post<{ success: boolean; message: string }>(`/admin/invoices/${id}/email`).then((res) => res.data),
};
