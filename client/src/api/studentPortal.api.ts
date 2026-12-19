import authApi from './auth.api';

export interface WishlistItem {
  _id: string;
  title: string;
  price: number;
  discountPrice?: number | null;
  thumbnail?: string;
  slug: string;
  category?: { name: string; slug: string } | string;
}

export interface WishlistData {
  _id: string;
  student: string;
  projects: WishlistItem[];
}

export interface CartItem {
  project: {
    _id: string;
    title: string;
    price: number;
    discountPrice?: number | null;
    thumbnail?: string;
    slug: string;
    zipFile?: string;
    category?: { name: string } | string;
  };
  quantity: number;
  price: number;
  discount: number;
}

export interface CartData {
  _id: string;
  student: string;
  items: CartItem[];
}

export interface PurchasedProject {
  projectId: string;
  title: string;
  price: number;
  orderId: string;
  purchaseDate: string;
  downloadAccess: boolean;
  downloadUrl: string;
  zipFile?: string;
  thumbnail?: string;
  category?: string;
  version?: string;
  license?: string;
  description?: string;
  slug?: string;
}

export interface StudentDownloadItem {
  id: string;
  projectName: string;
  version: string;
  downloadedAt: string;
  fileSize: string;
  downloadCount: number;
  latestVersion: string;
  downloadUrl: string;
  orderId?: string;
}

export interface StudentOrderItem {
  id: string;
  orderId: string;
  orderDate: string;
  items: { title: string; price: number }[];
  itemsCount: number;
  paymentMethod: string;
  paymentStatus: string;
  amount: number;
  orderStatus: string;
  downloadAccess: boolean;
  invoiceUrl: string;
}

export interface StudentNotification {
  _id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface NotificationResponse {
  notifications: StudentNotification[];
  unreadCount: number;
}

export const StudentPortalAPI = {
  // Wishlist
  getWishlist: () =>
    authApi.get<{ success: boolean; data: WishlistData }>('/student/wishlist').then((res) => res.data),

  addToWishlist: (projectId: string) =>
    authApi.post<{ success: boolean; message: string; data: WishlistData }>('/student/wishlist', { projectId }).then((res) => res.data),

  removeFromWishlist: (projectId: string) =>
    authApi.delete<{ success: boolean; message: string; data: WishlistData }>(`/student/wishlist/${projectId}`).then((res) => res.data),

  // Cart
  getCart: () =>
    authApi.get<{ success: boolean; data: CartData }>('/student/cart').then((res) => res.data),

  addToCart: (projectId: string) =>
    authApi.post<{ success: boolean; message: string; data: CartData }>('/student/cart', { projectId }).then((res) => res.data),

  removeFromCart: (projectId: string) =>
    authApi.delete<{ success: boolean; message: string; data: CartData }>(`/student/cart/${projectId}`).then((res) => res.data),

  clearCart: () =>
    authApi.delete<{ success: boolean; message: string; data: CartData }>('/student/cart/clear').then((res) => res.data),

  // 1. Purchased Projects
  getPurchasedProjects: () =>
    authApi.get<{ success: boolean; count: number; data: PurchasedProject[] }>('/student/purchased-projects').then((res) => res.data),

  // Alias for backward compatibility
  getPurchases: () =>
    authApi.get<{ success: boolean; count: number; data: PurchasedProject[] }>('/student/purchased-projects').then((res) => res.data),

  // 2. Downloads
  getDownloads: () =>
    authApi.get<{ success: boolean; count: number; data: StudentDownloadItem[] }>('/student/downloads').then((res) => res.data),

  logDownload: (orderId: string, url: string) =>
    authApi.post<{ success: boolean; data: any }>('/student/downloads/log', { orderId, url }).then((res) => res.data),

  // 3. Orders
  getOrders: () =>
    authApi.get<{ success: boolean; count: number; data: StudentOrderItem[] }>('/student/orders').then((res) => res.data),

  // Notifications
  getNotifications: () =>
    authApi.get<{ success: boolean; data: NotificationResponse }>('/student/notifications').then((res) => res.data),

  markNotificationRead: (id: string) =>
    authApi.patch<{ success: boolean; data: NotificationResponse }>(`/student/notifications/${id}/read`).then((res) => res.data),

  markAllNotificationsRead: () =>
    authApi.patch<{ success: boolean; data: NotificationResponse }>('/student/notifications/read-all').then((res) => res.data),

  deleteNotification: (id: string) =>
    authApi.delete<{ success: boolean; data: NotificationResponse }>(`/student/notifications/${id}`).then((res) => res.data),

  clearAllNotifications: () =>
    authApi.delete<{ success: boolean; data: NotificationResponse }>('/student/notifications/delete-all').then((res) => res.data),
};
