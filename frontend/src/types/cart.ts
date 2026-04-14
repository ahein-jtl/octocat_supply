export interface CartItem {
  productId: number;
  name: string;
  price: number;
  originalPrice: number;
  imgName: string;
  quantity: number;
  discount: number;
}

export interface CheckoutFormData {
  customerName: string;
  branchId: number;
  notes: string;
}
