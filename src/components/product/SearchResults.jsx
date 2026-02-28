// SearchResults component placeholder
export default function SearchResults() {
  return <div>Search Results</div>;
}
import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Displays a single product as a search result item.
 * @param {object} props
 * @param {object} props.product - The product data to display.
 * @param {Function} props.onClick - Optional click handler for when the result is selected.
 */
export default function SearchResult({ product, onClick }) {
  if (!product) {
    return null;
  }

  // Assuming price is in USD and needs conversion to INR
  const priceInRupees = (product.price * 83).toFixed(2);

  return (
    <Link
      to={`/product/${product.id}`}
      onClick={onClick}
      className="flex items-center p-3 hover:bg-gray-100 rounded-lg transition-colors"
    >
      <img
        src={product.image}
        alt={product.name}
        className="w-16 h-16 object-cover rounded-md mr-4"
      />
      <div className="flex-1">
        <h4 className="font-semibold text-gray-800">{product.name}</h4>
        <p className="text-primary-600 font-bold">₹{priceInRupees}</p>
      </div>
    </Link>
  );
}