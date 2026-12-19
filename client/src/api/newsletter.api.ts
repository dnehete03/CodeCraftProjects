import authApi from './auth.api';

export interface NewsletterSubscribeResponse {
  success: boolean;
  message: string;
  alreadySubscribed?: boolean;
  emailSent?: boolean;
  data?: {
    email: string;
    subscribedAt: string;
  };
}

export const NewsletterAPI = {
  subscribe: (email: string, source: string = 'footer') =>
    authApi
      .post<NewsletterSubscribeResponse>('/newsletter/subscribe', { email, source })
      .then((res) => res.data),
};

export default NewsletterAPI;
