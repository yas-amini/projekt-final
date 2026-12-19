// Home.jsx - Home page

import { useState, useEffect } from "react";
// useState → React Hook (stores changing data + triggers re-render)
// useEffect → React Hook (runs code after render / on updates)

import ProductCard from "../components/ProductCard";
import HeroSection from "../components/HeroSection";
import BenefitsSection from "../components/BenefitsSection";
import "./Home.css";

function Home() {
  // useState Hook:
  // - products = current data
  // - setProducts = function to update data
  // - [] = initial value (empty array)
  // -> Updates trigger re-render
  const [products, setProducts] = useState([]);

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
      <HeroSection />

      <section className="products-section">
        <h2>Populära Produkter</h2>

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
