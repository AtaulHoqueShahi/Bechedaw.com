export type Role = "admin" | "user" | "seller";
export type SellerStatus = "pending" | "approved" | "rejected" | null;

export interface User {
  _id: string;
  id?: string;
  name: string;
  email: string;
  image?: string | null;
  phone?: string;
  address?: string;
  role: Role;
  sellerStatus?: SellerStatus;
  businessName?: string;
  businessDescription?: string;
  isBanned?: boolean;
  wishlist?: string[];
  createdAt?: string;
}

export interface Category {
  _id: string;
  id?: string;
  name: string;
  description?: string;
  image?: string;
  isActive?: boolean;
  listingCount?: number;
}

export interface Listing {
  _id: string;
  id?: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  category?: Category | null;
  condition: "new" | "like-new" | "used" | "refurbished";
  location: string;
  sellerId: string;
  seller?: { _id: string; name: string; image?: string | null; businessName?: string } | null;
  status: "pending" | "approved" | "rejected" | "sold" | "active" | "deleted";
  isFeatured?: boolean;
  views?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Order {
  _id: string;
  id?: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  listingTitle?: string;
  listingImage?: string;
  amount: number;
  status: string;
  paymentStatus: string;
  shippingAddress?: Record<string, string>;
  stripeSessionId?: string | null;
  listing?: Listing | null;
  buyer?: { _id: string; name: string; email: string; image?: string | null } | null;
  seller?: { _id: string; name: string; email: string; image?: string | null; businessName?: string } | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Payment {
  _id: string;
  orderId: string;
  transactionId?: string | null;
  amount: number;
  method?: string;
  status: string;
  buyerId?: string;
  sellerId?: string;
  buyer?: { _id: string; name: string; email: string } | null;
  seller?: { _id: string; name: string; email: string } | null;
  createdAt?: string;
}

export interface Review {
  _id: string;
  orderId: string;
  reviewerId: string;
  sellerId: string;
  listingId: string;
  rating: number;
  comment: string;
  reviewer?: { _id: string; name: string; image?: string | null } | null;
  createdAt?: string;
}

export interface SellerApplication {
  _id: string;
  userId: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: "pending" | "approved" | "rejected";
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  user?: User | null;
  createdAt?: string;
}

export interface AppNotification {
  _id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt?: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  pagination?: Pagination;
  checkoutUrl?: string | null;
  stripeError?: string | null;
}
