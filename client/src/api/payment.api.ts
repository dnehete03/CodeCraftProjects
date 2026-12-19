import authApi from './auth.api';

export interface CreateOrderResponse {
  razorpayOrderId: string;
  amount: number;
  currency: string;
  key: string;
  cartTotal: number;
  discountAmount: number;
  finalTotal: number;
}

export interface VerifyPaymentPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  couponCode?: string;
}

export const PaymentAPI = {
  /** Create a Razorpay order from the student's current cart */
  createOrder: (couponCode?: string): Promise<{ success: boolean; data: CreateOrderResponse }> =>
    authApi.post('/payment/create-order', { couponCode }).then(res => res.data),

  /** Verify signature + create Order + Purchase records + clear cart */
  verifyPayment: (payload: VerifyPaymentPayload): Promise<{ success: boolean; data: any }> =>
    authApi.post('/payment/verify', payload).then(res => res.data),

  /** Notify server about a payment failure from Razorpay modal */
  reportFailure: (razorpay_order_id: string, error_code?: string, error_description?: string) =>
    authApi
      .post('/payment/failed', { razorpay_order_id, error_code, error_description })
      .then(res => res.data)
      .catch(() => null), // non-critical, don't propagate
};
