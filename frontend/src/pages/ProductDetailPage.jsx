// ProductDetailPage.jsx - Displays full details for a single product

import { useParams, Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import useApiData from '../useApiData';
import { formatPrice } from '../formatPrice';
import './ProductDetailPage.css'; // Dedicated CSS for this page

function ProductDetailPage({ onAdd }) {
  const { slug } = useParams();
  // A new slug gets fresh state immediately, including after a failed request.
  return <ProductDetails key={slug} slug={slug} onAdd={onAdd} />;
}

function ProductDetails({ slug, onAdd }) {
  const { data: product, loading, error, retry } = useApiData(
    `http://localhost:4000/api/products/${encodeURIComponent(slug)}`,
  );
  const { data: allProducts } = useApiData('http://localhost:4000/api/products');
  // Recommendations are optional: their failure must not hide the main product.
  const similarProducts = Array.isArray(allProducts)
    ? allProducts.filter(p => p.slug !== slug).slice(0, 3)
    : [];

  if (loading) {
    return <main className="product-detail-page">Laddar produkt...</main>;
  }

  if (error?.status === 404) {
    return (
      <main className="product-detail-page">
        <h1>Produkt hittades inte.</h1>
        <Link to="/#kollektionen">Tillbaka till kollektionen</Link>
      </main>
    );
  }

  if (error) {
    return (
      <main className="product-detail-page">
        <p role="alert">Kunde inte hämta produkten.</p>
        <button type="button" onClick={retry}>Försök igen</button>
      </main>
    );
  }

  if (!product) {
    return <main className="product-detail-page">Produkt hittades inte.</main>;
  }

  return (
    <main className="product-detail-page">
      <nav className="breadcrumbs" aria-label="Brödsmulor">
        <Link to="/">Start</Link>
        <span aria-hidden="true">/</span>
        <Link to="/#kollektionen">Kollektionen</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>
      <section className="product-main-details">
        <div className="product-image-container">
          <img src={product.image} alt={product.name} className="product-detail-image" />
        </div>
        
        <div className="product-info-panel">
          <h1>{product.name}</h1>
          <p className="product-price">{formatPrice(product.price)}</p>
          <button type="button" className="add-to-bag" aria-haspopup="dialog"
            onClick={() => onAdd(product)}>
            Lägg i varukorg
          </button>
          <p className="product-description">{product.description}</p>
          <dl className="product-attributes">
            {product.brand && <><dt>Märke</dt><dd>{product.brand}</dd></>}
            {product.sku && <><dt>Artikelnummer</dt><dd>{product.sku}</dd></>}
          </dl>
          <Link className="collection-return" to="/#kollektionen">
            <span aria-hidden="true">←</span> Tillbaka till kollektionen
          </Link>
        </div>
      </section>

      {/* Similar Products Section */}
      {similarProducts.length > 0 && (
        <section className="similar-products-section">
          <h2>Fler plagg</h2>
          <div className="products-grid">
            {similarProducts.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export default ProductDetailPage;
