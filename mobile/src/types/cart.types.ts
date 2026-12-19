// Cart type definitions
export interface CartItem {
  id: string; // cart item id
  projectId: string;
  title: string;
  price: number; // price per unit (from backend, includes GST)
  quantity: number; // always 1 for digital projects
  thumbnailUrl?: string;
}

export interface CartResponse {
  items: CartItem[];
  subtotal: number; // sum of item prices
  gst: number; // GST amount calculated by backend
  total: number; // subtotal + gst
}
