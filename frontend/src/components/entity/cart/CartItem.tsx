import { useTheme } from '../../../context/ThemeContext';
import { CartItem as CartItemType } from '../../../types/cart';

interface CartItemProps {
  item: CartItemType;
  onUpdateQuantity: (productId: number, quantity: number) => void;
  onRemove: (productId: number) => void;
}

export default function CartItem({ item, onUpdateQuantity, onRemove }: CartItemProps) {
  const { darkMode } = useTheme();
  const hasDiscount = item.discount > 0;
  const lineTotal = item.price * item.quantity;

  return (
    <div
      className={`flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-lg ${
        darkMode ? 'bg-gray-800' : 'bg-white'
      } shadow-sm transition-colors duration-300`}
    >
      <img
        src={`/${item.imgName}`}
        alt={item.name}
        className={`w-20 h-20 object-contain rounded-lg ${
          darkMode ? 'bg-gray-700' : 'bg-gray-100'
        } p-2`}
      />

      <div className="flex-grow min-w-0">
        <h3
          className={`text-lg font-semibold ${
            darkMode ? 'text-light' : 'text-gray-800'
          } transition-colors duration-300`}
        >
          {item.name}
        </h3>
        <div className="flex items-center gap-2 mt-1">
          {hasDiscount && (
            <span className="text-gray-500 line-through text-sm">
              ${item.originalPrice.toFixed(2)}
            </span>
          )}
          <span className="text-primary font-bold">${item.price.toFixed(2)}</span>
          {hasDiscount && (
            <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
              {Math.round(item.discount * 100)}% OFF
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div
          className={`flex items-center space-x-3 ${
            darkMode ? 'bg-gray-700' : 'bg-gray-200'
          } rounded-lg p-1 transition-colors duration-300`}
        >
          <button
            onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
            className={`w-8 h-8 flex items-center justify-center ${
              darkMode ? 'text-light' : 'text-gray-700'
            } hover:text-primary transition-colors duration-300`}
            aria-label={`Decrease quantity of ${item.name}`}
          >
            <span aria-hidden="true">-</span>
          </button>
          <span
            className={`${
              darkMode ? 'text-light' : 'text-gray-800'
            } min-w-[2rem] text-center transition-colors duration-300`}
          >
            {item.quantity}
          </span>
          <button
            onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
            className={`w-8 h-8 flex items-center justify-center ${
              darkMode ? 'text-light' : 'text-gray-700'
            } hover:text-primary transition-colors duration-300`}
            aria-label={`Increase quantity of ${item.name}`}
          >
            <span aria-hidden="true">+</span>
          </button>
        </div>

        <span
          className={`text-lg font-bold min-w-[5rem] text-right ${
            darkMode ? 'text-light' : 'text-gray-800'
          }`}
        >
          ${lineTotal.toFixed(2)}
        </span>

        <button
          onClick={() => onRemove(item.productId)}
          className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
          aria-label={`Remove ${item.name} from cart`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
