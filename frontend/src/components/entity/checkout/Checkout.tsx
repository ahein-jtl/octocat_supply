import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useQuery, useMutation } from 'react-query';
import { api } from '../../../api/config';
import { useTheme } from '../../../context/ThemeContext';
import { useCart } from '../../../context/CartContext';
import OrderConfirmation from './OrderConfirmation';

interface Branch {
  branchId: number;
  name: string;
  location: string;
}

const fetchBranches = async (): Promise<Branch[]> => {
  const { data } = await axios.get(`${api.baseURL}${api.endpoints.branches}`);
  return data;
};

export default function Checkout() {
  const { darkMode } = useTheme();
  const { items, totalPrice, clearCart } = useCart();
  const [customerName, setCustomerName] = useState('');
  const [branchId, setBranchId] = useState<number | ''>('');
  const [notes, setNotes] = useState('');
  const [confirmedOrderId, setConfirmedOrderId] = useState<number | null>(null);

  const { data: branches, isLoading: branchesLoading } = useQuery('branches', fetchBranches);

  const orderMutation = useMutation(
    async () => {
      const orderResponse = await axios.post(`${api.baseURL}${api.endpoints.orders}`, {
        branchId: branchId,
        orderDate: new Date().toISOString(),
        name: customerName,
        description: notes || undefined,
        status: 'pending',
      });
      const orderId = orderResponse.data.orderId;

      await Promise.all(
        items.map((item) =>
          axios.post(`${api.baseURL}${api.endpoints.orderDetails}`, {
            orderId,
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.price,
          }),
        ),
      );

      return orderId;
    },
    {
      onSuccess: (orderId: number) => {
        setConfirmedOrderId(orderId);
        clearCart();
      },
    },
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || branchId === '') return;
    orderMutation.mutate();
  };

  const inputClass = `w-full px-4 py-2 rounded-lg border focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-300 ${
    darkMode
      ? 'bg-gray-700 text-light border-gray-600'
      : 'bg-white text-gray-800 border-gray-300'
  }`;

  const labelClass = `block text-sm font-medium mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`;

  if (confirmedOrderId) {
    return (
      <div
        className={`min-h-screen ${darkMode ? 'bg-dark' : 'bg-gray-100'} pt-20 pb-16 px-4 transition-colors duration-300`}
      >
        <div className="max-w-2xl mx-auto">
          <OrderConfirmation orderId={confirmedOrderId} />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div
        className={`min-h-screen ${darkMode ? 'bg-dark' : 'bg-gray-100'} pt-20 pb-16 px-4 transition-colors duration-300`}
      >
        <div className="max-w-2xl mx-auto">
          <div
            className={`flex flex-col items-center justify-center text-center py-20 rounded-lg ${
              darkMode ? 'bg-gray-800' : 'bg-white'
            } shadow-sm border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}
          >
            <p
              className={`${darkMode ? 'text-light' : 'text-gray-800'} text-xl font-medium mb-2`}
            >
              Your cart is empty
            </p>
            <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-6`}>
              Add some products before checking out.
            </p>
            <Link
              to="/products"
              className="bg-primary hover:bg-accent text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              Browse Products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen ${darkMode ? 'bg-dark' : 'bg-gray-100'} pt-20 pb-16 px-4 transition-colors duration-300`}
    >
      <div className="max-w-6xl mx-auto">
        <h1
          className={`text-3xl font-bold ${darkMode ? 'text-light' : 'text-gray-800'} mb-6 transition-colors duration-300`}
        >
          Checkout
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <form
              onSubmit={handleSubmit}
              className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-sm p-6 transition-colors duration-300`}
            >
              <h2
                className={`text-xl font-bold ${darkMode ? 'text-light' : 'text-gray-800'} mb-4`}
              >
                Order Details
              </h2>

              <div className="space-y-4">
                <div>
                  <label htmlFor="customerName" className={labelClass}>
                    Order Name *
                  </label>
                  <input
                    id="customerName"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter order name"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="branch" className={labelClass}>
                    Branch *
                  </label>
                  <select
                    id="branch"
                    value={branchId}
                    onChange={(e) => setBranchId(Number(e.target.value))}
                    className={inputClass}
                    required
                  >
                    <option value="">
                      {branchesLoading ? 'Loading branches...' : 'Select a branch'}
                    </option>
                    {branches?.map((branch) => (
                      <option key={branch.branchId} value={branch.branchId}>
                        {branch.name} — {branch.location}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="notes" className={labelClass}>
                    Notes (optional)
                  </label>
                  <textarea
                    id="notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Any special instructions..."
                    rows={3}
                    className={inputClass}
                  />
                </div>
              </div>

              {orderMutation.isError && (
                <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-lg">
                  Failed to place order. Please try again.
                </div>
              )}

              <button
                type="submit"
                disabled={orderMutation.isLoading || !customerName.trim() || branchId === ''}
                className={`w-full mt-6 px-6 py-3 rounded-lg font-medium transition-colors ${
                  orderMutation.isLoading || !customerName.trim() || branchId === ''
                    ? `${darkMode ? 'bg-gray-700 text-gray-400' : 'bg-gray-200 text-gray-500'} cursor-not-allowed`
                    : 'bg-primary hover:bg-accent text-white'
                }`}
              >
                {orderMutation.isLoading ? 'Placing Order...' : 'Place Order'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-1">
            <div
              className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-sm p-6 sticky top-24 transition-colors duration-300`}
            >
              <h2
                className={`text-xl font-bold ${darkMode ? 'text-light' : 'text-gray-800'} mb-4`}
              >
                Order Summary
              </h2>
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.productId}
                    className={`flex justify-between text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}
                  >
                    <span className="truncate mr-2">
                      {item.name} x{item.quantity}
                    </span>
                    <span className="flex-shrink-0">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
                <div
                  className={`border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'} pt-3 mt-3`}
                >
                  <div className="flex justify-between font-bold text-lg">
                    <span className={darkMode ? 'text-light' : 'text-gray-800'}>Total</span>
                    <span className="text-primary">${totalPrice.toFixed(2)}</span>
                  </div>
                </div>
              </div>
              <Link
                to="/cart"
                className={`block text-center mt-4 ${darkMode ? 'text-primary hover:text-accent' : 'text-primary hover:text-accent'} font-medium transition-colors`}
              >
                &larr; Back to Cart
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
