import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { CartProvider } from '../../../context/CartContext';
import { ThemeProvider } from '../../../context/ThemeContext';
import Cart from './Cart';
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

function renderCart(cartItems: CartItem[] = []) {
  localStorage.setItem('cart', JSON.stringify(cartItems));
  return render(
    <MemoryRouter>
      <ThemeProvider>
        <CartProvider>
          <Cart />
        </CartProvider>
      </ThemeProvider>
    </MemoryRouter>,
  );
}

describe('Cart Page', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('shows empty state when cart is empty', () => {
    renderCart();
    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
    expect(screen.getByText('Browse Products')).toBeInTheDocument();
  });

  it('displays cart items with correct details', () => {
    renderCart([mockItem]);
    expect(screen.getByText('SmartFeeder One')).toBeInTheDocument();
    expect(screen.getByText('$97.49')).toBeInTheDocument();
    expect(screen.getByText('$129.99')).toBeInTheDocument();
    expect(screen.getByText('25% OFF')).toBeInTheDocument();
  });

  it('shows correct total', () => {
    renderCart([mockItem]);
    // $194.98 appears in both line total and order summary
    const prices = screen.getAllByText('$194.98');
    expect(prices.length).toBeGreaterThanOrEqual(2);
  });

  it('increments item quantity', async () => {
    const user = userEvent.setup();
    renderCart([mockItem]);

    const increaseBtn = screen.getByLabelText('Increase quantity of SmartFeeder One');
    await user.click(increaseBtn);

    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('decrements item quantity', async () => {
    const user = userEvent.setup();
    renderCart([mockItem]);

    const decreaseBtn = screen.getByLabelText('Decrease quantity of SmartFeeder One');
    await user.click(decreaseBtn);

    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('removes item when clicking remove button', async () => {
    const user = userEvent.setup();
    renderCart([mockItem]);

    const removeBtn = screen.getByLabelText('Remove SmartFeeder One from cart');
    await user.click(removeBtn);

    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
  });

  it('clears entire cart', async () => {
    const user = userEvent.setup();
    renderCart([mockItem]);

    const clearBtn = screen.getByText('Clear Cart');
    await user.click(clearBtn);

    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
  });

  it('has link to proceed to checkout', () => {
    renderCart([mockItem]);
    const checkoutLink = screen.getByText('Proceed to Checkout');
    expect(checkoutLink).toBeInTheDocument();
    expect(checkoutLink.closest('a')).toHaveAttribute('href', '/checkout');
  });

  it('has link to continue shopping', () => {
    renderCart([mockItem]);
    const continueLink = screen.getByText(/Continue Shopping/);
    expect(continueLink.closest('a')).toHaveAttribute('href', '/products');
  });
});
