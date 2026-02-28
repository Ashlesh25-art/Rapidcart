import { XMarkIcon } from '@heroicons/react/24/outline';
import useCart from '../../hooks/useCart';

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart();

  return (
    <div className="flex items-center space-x-4 p-4 border-b">
      <img
        src={item.image}
        alt={item.name}
        className="h-20 w-20 object-cover rounded-lg"
      />
      
      <div className="flex-1">
        <h3 className="font-medium text-lg">{item.name}</h3>
        <p className="text-green-600 font-semibold">₹{Math.round(item.price)}</p>
        
        <div className="flex items-center space-x-3 mt-2">
          <button
            onClick={() => updateQuantity(item.id, item.quantity - 1)}
            className="w-8 h-8 rounded-full border flex items-center justify-center hover:bg-gray-100"
          >
            -
          </button>
          <span className="text-lg font-medium">{item.quantity}</span>
          <button
            onClick={() => updateQuantity(item.id, item.quantity + 1)}
            className="w-8 h-8 rounded-full border flex items-center justify-center hover:bg-gray-100"
          >
            +
          </button>
        </div>
      </div>
      
      <div className="text-right">
        <p className="text-xl font-bold text-green-600">
          ₹{Math.round(item.price * item.quantity)}
        </p>
        
        <button
          onClick={() => removeFromCart(item.id)}
          className="p-2 hover:bg-gray-100 rounded-full mt-2"
        >
          <XMarkIcon className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};

export default CartItem;
