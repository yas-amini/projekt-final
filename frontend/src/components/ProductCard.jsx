// ProductCard.jsx - Displays a single product
import { Link } from 'react-router-dom';
import { formatPrice } from '../formatPrice';
import './ProductCard.css';

// {product} Receives product data from parent component
function ProductCard({ product }) {
  return (
    <Link to={`/products/${product.slug}`} className="product-card">
      <div className="product-image">
        <img src={product.image} alt="" />
      </div>
      
      <div className="product-info">
        <h3 className="product-name">{product.name}</h3>
        <p className="product-price">{formatPrice(product.price)}</p>
      </div>
    </Link>
  );
}

export default ProductCard;
