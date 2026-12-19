import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import './Home.css'; // Reusing Home.css for the grid
import './SearchResultsPage.css'; // Specific styles for this page

function SearchResultsPage() {
  const location = useLocation();
  const searchTerm = new URLSearchParams(location.search).get('q') || '';

  return <SearchResults key={searchTerm} searchTerm={searchTerm} />;
}

function SearchResults({ searchTerm }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(Boolean(searchTerm));

  useEffect(() => {
    if (!searchTerm) return;

    const controller = new AbortController();
    fetch(`http://localhost:4000/api/search?q=${encodeURIComponent(searchTerm)}`, {
      signal: controller.signal,
    })
      .then(response => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(error => {
        if (controller.signal.aborted) return;
        console.error('Error fetching search results:', error);
        setLoading(false);
      });

    return () => controller.abort();
  }, [searchTerm]);

  return (
    <main className="search-results-page">
      <section className="search-info">
        {/* The "Sök produkt" heading can be removed if the main header search is sufficient */}
        <h1>Sökresultat för: "{searchTerm}"</h1>
        {loading ? (
          <p className="results-count">Laddar...</p>
        ) : (
          <p className="results-count">{products.length} {products.length === 1 ? "produkt" : "produkter"}</p>
        )}
      </section>

      <section className="products-section">
        <div className="products-grid">
          {!loading && products.length === 0 && searchTerm ? (
            <p>Inga produkter matchade din sökning.</p>
          ) : (
            products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))
          )}
        </div>
      </section>
    </main>
  );
}

export default SearchResultsPage;
