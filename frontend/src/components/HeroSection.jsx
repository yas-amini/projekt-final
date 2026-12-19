// HeroSection.jsx
// Purpose: Fetch hero item on load and show one random item

import React, { useState, useEffect } from "react";
// useState → React Hook (stores changing data)
// useEffect → React Hook (runs after render / handles side effects like fetching)

import "./HeroSection.css";

function HeroSection({ onReady }) {
  // STATE HOOKS
  // selectedItem → stores the hero item to display
  const [selectedItem, setSelectedItem] = useState(null);

  // loading → controls loading UI
  const [loading, setLoading] = useState(true);

  // error → stores error message if fetch fails
  const [error, setError] = useState(null);

  // ===============================
  // 🔁 COMPONENT LIFECYCLE PHASE
  // ===============================
  // Mount Phase:
  // - Component is added to the DOM
  // - useEffect runs once (because of [])
  // - Fetch data from backend
  // ===============================

  useEffect(() => {
    const fetchHeroItem = async () => {
      try {
        const response = await fetch("http://localhost:4000/api/hero-items");

        // If backend returns error
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Failed to fetch hero item");
        }

        const data = await response.json();

        // If data exists → pick one random item
        if (data.length > 0) {
          const randomIndex = Math.floor(Math.random() * data.length);
          setSelectedItem(data[randomIndex]); // update state → triggers re-render
        } else {
          setError("No hero item found.");
        }
      } catch (e) {
        // If request fails → store error
        setError(e.message);
        console.error("Error fetching hero item:", e);
      } finally {
        // Always runs → loading finished
        setLoading(false);
        onReady(true);
      }
    };

    fetchHeroItem();
  }, [onReady]);
  // [] = run once after mount
  // No dependencies → does NOT re-run on updates

  // ===============================
  // 🔄 RENDER PHASE
  // ===============================

  // If still loading → show loading UI
  if (loading) {
    return <section className="hero-section loading">Laddar…</section>;
  }

  // If error OR no item → render nothing
  if (error || !selectedItem) {
    return null;
  }

  // Normal render (after data is fetched)
  return (
    <section className="hero-section">
      <div className="hero-content">
        {/* Image from selected hero item */}
        <div className="hero-image-container">
          <img src={selectedItem.image_url} alt="Två modeller i ribbstickade plagg i brunt och benvitt" />
        </div>

        {/* Text/CTA from selected hero item */}
        <div className="hero-text-container">
          <span className="edition">Kapselkollektion 01</span>
          <h1>{selectedItem.cta_text}</h1>
          <p>Mjuka stickningar, skarp kavaj och tvättad denim. Åtta plagg att bära tillsammans.</p>
          <a className="collection-button" href="#kollektionen">Upptäck kollektionen</a>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
