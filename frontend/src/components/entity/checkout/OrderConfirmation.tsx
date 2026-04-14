import { Link } from 'react-router-dom';
import { useTheme } from '../../../context/ThemeContext';

interface OrderConfirmationProps {
  orderId: number;
}

export default function OrderConfirmation({ orderId }: OrderConfirmationProps) {
  const { darkMode } = useTheme();

  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-20 rounded-lg ${
        darkMode ? 'bg-gray-800' : 'bg-white'
      } shadow-sm border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}
    >
      <div className="bg-green-100 rounded-full p-4 mb-6">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-16 w-16 text-green-500"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h2
        className={`text-2xl font-bold ${darkMode ? 'text-light' : 'text-gray-800'} mb-2`}
      >
        Order Placed Successfully!
      </h2>
      <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-2`}>
        Thank you for your order.
      </p>
      <p className={`${darkMode ? 'text-gray-300' : 'text-gray-700'} font-medium mb-6`}>
        Order ID: <span className="text-primary font-bold">#{orderId}</span>
      </p>
      <Link
        to="/products"
        className="bg-primary hover:bg-accent text-white px-6 py-3 rounded-lg font-medium transition-colors"
      >
        Continue Shopping
      </Link>
    </div>
  );
}
