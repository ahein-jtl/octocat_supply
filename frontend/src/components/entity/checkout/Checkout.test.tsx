import { render, screen } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { CartProvider } from '../../../context/CartContext';
import { ThemeProvider } from '../../../context/ThemeContext';
import Checkout from './Checkout';
import { CartItem } from '../../../types/cart';

const mockItem: CartItem = {
  productId: 1,
  name: 'SmartFeeder One',
  price: 97.49,
  originalPrice: 129.99,
  imgName: 'feeder.png',
  quantity: 2,
  discount: 0.25,
};

function renderCheckout(cartItems: CartItem[] = []) {
  localStorage.setItem('cart', JSON.stringify(cartItems));
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <ThemeProvider>
          <CartProvider>
            <Checkout />
          </CartProvider>
        </ThemeProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Checkout Page', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('shows empty state when cart is empty', () => {
    renderCheckout();
    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
    expect(screen.getByText('Browse Products')).toBeInTheDocument();
  });

  it('shows checkout form when cart has items', () => {
    renderCheckout([mockItem]);
    expect(screen.getByText('Checkout')).toBeInTheDocument();
    expect(screen.getByLabelText('Order Name *')).toBeInTheDocument();
    expect(screen.getByLabelText('Branch *')).toBeInTheDocument();
    expect(screen.getByLabelText('Notes (optional)')).toBeInTheDocument();
  });

  it('shows order summary with items', () => {
    renderCheckout([mockItem]);
    expect(screen.getByText(/SmartFeeder One/)).toBeInTheDocument();
    // $194.98 appears in both the line item and total
    const prices = screen.getAllByText('$194.98');
    expect(prices.length).toBeGreaterThanOrEqual(1);
  });

  it('has disabled submit button when form is empty', () => {
    renderCheckout([mockItem]);
    const submitBtn = screen.getByText('Place Order');
    expect(submitBtn).toBeDisabled();
  });

  it('has a back to cart link', () => {
    renderCheckout([mockItem]);
    const backLink = screen.getByText(/Back to Cart/);
    expect(backLink.closest('a')).toHaveAttribute('href', '/cart');
  });
});
