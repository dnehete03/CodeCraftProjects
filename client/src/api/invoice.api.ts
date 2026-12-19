import authApi from './auth.api';

export interface InvoiceProject {
  projectId: string;
  projectName: string;
  price: number;
  discount: number;
  quantity: number;
  subtotal: number;
  gstAmount: number;
  total: number;
}

export interface Invoice {
  _id: string;
  invoiceNumber: string;
  studentId: {
    _id: string;
    fullName: string;
    email: string;
  } | string;
  orderId: string;
  paymentId: string;
  projects: InvoiceProject[];
  subtotal: number;
  discount: number;
  gstPercentage: number;
  gstAmount: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalAmount: number;
  currency: string;
  invoicePdf?: string;
  invoiceStatus: 'Paid' | 'Unpaid' | 'Refunded';
  studentGstNumber?: string;
  billingAddress?: {
    line1?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export const InvoiceAPI = {
  getStudentInvoices: () =>
    authApi.get('/invoice/student/invoices').then((res) => res.data),

  getInvoice: (id: string) =>
    authApi.get(`/invoice/${id}`).then((res) => res.data),

  downloadInvoiceUrl: (id: string) =>
    `${authApi.defaults.baseURL}/invoice/download/${id}`,
};
