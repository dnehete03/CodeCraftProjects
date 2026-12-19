import authApi from './auth.api';

export const CheckoutAPI = {
  checkout: (couponCode?: string) => 
    authApi.post('/student/checkout', { couponCode }).then(res => res.data),
  validateCoupon: (code: string, cartTotal: number) =>
    authApi.post('/student/checkout/validate-coupon', { code, cartTotal }).then(res => res.data),
};
