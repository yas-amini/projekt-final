// Home.jsx - Home page

import { useLocation } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
// useState → React Hook (stores changing data + triggers re-render)
// useEffect → React Hook (runs code after render / on updates)

import ProductCard from "../components/ProductCard";
import HeroSection from "../components/HeroSection";
import "./Home.css";

function Home() {
  // useState Hook:
  // - products = current data
  // - setProducts = function to update data
  // - [] = initial value (empty array)
  // -> Updates trigger re-render
  const [products, setProducts] = useState([]);
  const [heroReady, setHeroReady] = useState(false);
  const heading = useRef(null);
  const { hash } = useLocation();

  useEffect(() => {
    if (hash === "#kollektionen" && heroReady && products.length) {
      heading.current.focus({ preventScroll: true });
      heading.current.scrollIntoView();
    }
  }, [hash, heroReady, products.length]);

  // useEffect Hook:
  // - Runs after component renders
  // - [] = runs once on page load
  // - Good for fetching data
  useEffect(() => {
    fetch("http://localhost:4000/api/products")
      .then((res) => res.json()) // convert response to data
      .then((data) => setProducts(data)) // store data in state
      .catch((err) => console.error(err));
  }, []); // Empty array = run only once

  return (
    // JSX = UI returned to the screen
    <main className="home">
      {/* Reusable component */}
      <HeroSection onReady={setHeroReady} />

      <section className="products-section">
        <div className="collection-heading">
          <h2 id="kollektionen" tabIndex={-1} ref={heading}>Kollektionen</h2>
          <span>{Math.min(products.length, 8)} plagg</span>
        </div>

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
