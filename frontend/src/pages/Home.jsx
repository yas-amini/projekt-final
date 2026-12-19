// Home.jsx - Home page

import { useLocation } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
// useState → React Hook (stores changing data + triggers re-render)
// useEffect → React Hook (runs code after render / on updates)

import ProductCard from "../components/ProductCard";
import HeroSection from "../components/HeroSection";
import useApiData from "../useApiData";
import "./Home.css";

function Home() {
  // useState Hook:
  // - products = current data
  // - setProducts = function to update data
  // - [] = initial value (empty array)
  // -> Updates trigger re-render
  const { data, loading, error, retry } = useApiData("http://localhost:4000/api/products");
  const products = Array.isArray(data) ? data : [];
  const failed = error || (!loading && !Array.isArray(data));
  const [heroReady, setHeroReady] = useState(false);
  const heading = useRef(null);
  const { hash } = useLocation();

  useEffect(() => {
    if (hash === "#kollektionen" && heroReady && products.length) {
      heading.current.focus({ preventScroll: true });
      heading.current.scrollIntoView();
    }
  }, [hash, heroReady, products.length]);

  return (
    // JSX = UI returned to the screen
    <main className="home">
      {/* Reusable component */}
      <HeroSection onReady={setHeroReady} />

      <section className="products-section">
        <div className="collection-heading">
          <h2 id="kollektionen" tabIndex={-1} ref={heading}>Kollektionen</h2>
          {!loading && !failed && <span>{Math.min(products.length, 8)} plagg</span>}
        </div>

        {loading && <p role="status">Laddar produkter...</p>}
        {failed && (
          <div>
            <p role="alert">Kunde inte hämta produkterna.</p>
            <button type="button" onClick={retry}>Försök igen</button>
          </div>
        )}
        {!loading && !failed && !products.length && <p>Inga produkter hittades.</p>}
        <div className="products-grid">
          {/* 
            slice(0, 8) → show first 8 products
            map() → loop through array
            key → helps React track items
          */}
          {products.slice(0, 8).map((product) => (
            <ProductCard
              key={product.id}
              product={product} // pass product data to component
            />
          ))}
        </div>
      </section>
    </main>
  );
}

export default Home;
