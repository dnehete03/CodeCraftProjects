import authApi from './auth.api';

export interface SupportTicketItem {
  _id: string;
  studentId: string;
  subject: string;
  category: string;
  priority: 'Low' | 'Medium' | 'High';
  description: string;
  attachment?: string;
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  createdAt: string;
  updatedAt: string;
}

export interface SupportTicketResponse {
  success: boolean;
  message?: string;
  data: SupportTicketItem;
}

export interface SupportTicketsResponse {
  success: boolean;
  data: SupportTicketItem[];
}

export const SupportAPI = {
  createTicket: (formData: FormData) =>
    authApi
      .post<SupportTicketResponse>('/support/ticket', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((res) => res.data),

  getMyTickets: () =>
    authApi.get<SupportTicketsResponse>('/support/my-tickets').then((res) => res.data),
};
