// App.jsx - Root component of the app
// Controls layout + routing + page structure

import { useEffect, useRef } from "react";
import useCart from "./useCart";
import CartDrawer from "./components/CartDrawer";
import { Routes, Route, Link, useLocation } from "react-router-dom";
// Routes → Container for all route paths
// Route → Maps URL path to a component
// useLocation → Hook that gives current URL info

import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import ProductDetailPage from "./pages/ProductDetailPage";
import SearchResultsPage from "./pages/SearchResultsPage";
import AdminProductListPage from "./pages/admin/AdminProductListPage";
import AdminNewProductPage from "./pages/admin/AdminNewProductPage";
import "./App.css";

function App() {
  // Hook → Gets current URL
  const location = useLocation();
  const cart = useCart();
  const drawer = useRef(null);

  function openCart() {
    drawer.current.showModal();
  }

  function addToCart(product) {
    cart.add(product);
    openCart();
  }

  useEffect(() => {
    if (!location.hash) window.scrollTo(0, 0);
  }, [location]);

  // Check if user is on an admin page
  // Used to hide header/footer for admin layout
  const isAdminPage = location.pathname.startsWith("/admin");

  // ===============================
  // 🔁 COMPONENT RENDER FLOW
  // ===============================
  // 1. App mounts
  // 2. useLocation reads current URL
  // 3. Layout decides what to show
  // 4. Routes render matching page
  // ===============================

  return (
    <div className="app">
      {/* Show header ONLY if NOT admin page */}
      {!isAdminPage && <Header count={cart.count} onOpenCart={openCart} />}
      {!isAdminPage && <CartDrawer ref={drawer} cart={cart} key={location.key} />}

      {/* Main content container */}
      <div className="content-area">
          {/* Routing system
              - Matches URL
              - Renders correct page component
          */}
          <Routes>
            {/* Home page */}
            <Route path="/" element={<Home />} />

            {/* Product detail page
                :slug = dynamic URL parameter
            */}
            <Route path="/products/:slug" element={<ProductDetailPage onAdd={addToCart} />} />

            {/* Search page */}
            <Route path="/search" element={<SearchResultsPage />} />

            {/* Admin pages */}
            <Route path="/admin/products" element={<AdminProductListPage />} />

            <Route
              path="/admin/products/new"
              element={<AdminNewProductPage />}
            />
            <Route path="*" element={
              <main>
                <h1>Sidan hittades inte</h1>
                <p>Adressen finns inte eller har ändrats.</p>
                <Link to="/">Till startsidan</Link>
              </main>
            } />
          </Routes>
      </div>

      {/* Hide these for admin pages */}
      {!isAdminPage && <Footer />}
    </div>
  );
}

export default App;
