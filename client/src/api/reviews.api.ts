import { api } from '../services/api';

export const ReviewsAPI = {
  addReview: async (projectId: string, rating: number, comment: string) => {
    const res = await api.post('/student/reviews', { projectId, rating, comment });
    return res.data;
  },
  updateReview: async (reviewId: string, rating: number, comment: string) => {
    const res = await api.put(`/student/reviews/${reviewId}`, { rating, comment });
    return res.data;
  },
  deleteReview: async (reviewId: string) => {
    const res = await api.delete(`/student/reviews/${reviewId}`);
    return res.data;
  }
};
