export interface CategoryResponse {
  id: number;
  name: string;
  slug: string;
  description: string | null;
}

export interface MediaResponse {
  id: number;
  type: string;
  url: string;
  title: string | null;
  alt: string | null;
  sortOrder: number;
}

export interface VariantAttributeResponse {
  id: number;
  name: string;
  value: string;
}

export interface VariantResponse {
  id: number;
  sku: string;
  price: number;
  stock: number;
  isActive: boolean;
  attributes: Record<string, string>;
  media: MediaResponse[];
}

export interface ProductResponse {
  id: number;
  name: string;
  description: string | null;
  slug: string;
  isActive: boolean;
  category: CategoryResponse;
  variants: VariantResponse[];
  media: MediaResponse[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductListResponse {
  id: number;
  name: string;
  slug: string;
  category: CategoryResponse;
  variants: VariantResponse[];
  media: MediaResponse[];
  createdAt: Date;
}

export interface OrderItemResponse {
  id: number;
  variantId: number;
  sku: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface OrderResponse {
  id: number;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  totalAmount: number;
  items: OrderItemResponse[];
  payment: PaymentResponse | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaymentResponse {
  id: number;
  transactionId: string;
  amount: number;
  status: string;
  paymentMethod: string | null;
  createdAt: Date;
}
