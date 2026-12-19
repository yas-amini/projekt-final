import { useLocation } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import useApiData from '../useApiData';
import './Home.css'; // Reusing Home.css for the grid
import './SearchResultsPage.css'; // Specific styles for this page

function SearchResultsPage() {
  const location = useLocation();
  const searchTerm = new URLSearchParams(location.search).get('q') || '';

  return <SearchResults key={searchTerm} searchTerm={searchTerm} />;
}

function SearchResults({ searchTerm }) {
  const { data, loading, error, retry } = useApiData(searchTerm
    ? `http://localhost:4000/api/search?q=${encodeURIComponent(searchTerm)}`
    : null);
  const products = Array.isArray(data) ? data : [];
  const failed = error || (searchTerm && !loading && !Array.isArray(data));

  return (
    <main className="search-results-page">
      <section className="search-info">
        {/* The "Sök produkt" heading can be removed if the main header search is sufficient */}
        <h1>Sökresultat för: "{searchTerm}"</h1>
        {loading ? (
          <p className="results-count">Laddar...</p>
        ) : !failed && (
          <p className="results-count">{products.length} {products.length === 1 ? "produkt" : "produkter"}</p>
        )}
      </section>

      {failed && (
        <div>
          <p role="alert">Kunde inte hämta sökresultaten.</p>
          <button type="button" onClick={retry}>Försök igen</button>
        </div>
      )}
      <section className="products-section">
        <div className="products-grid">
          {!loading && !failed && products.length === 0 && searchTerm ? (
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
