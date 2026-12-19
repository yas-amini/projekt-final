// App.jsx - Root component of the app
// Controls layout + routing + page structure

import { Routes, Route, useLocation } from "react-router-dom";
// Routes → Container for all route paths
// Route → Maps URL path to a component
// useLocation → Hook that gives current URL info

import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import BenefitsSection from "./components/BenefitsSection";
import ProductDetailPage from "./pages/ProductDetailPage";
import SearchResultsPage from "./pages/SearchResultsPage";
import AdminProductListPage from "./pages/admin/AdminProductListPage";
import AdminNewProductPage from "./pages/admin/AdminNewProductPage";
import "./App.css";

function App() {
  // Hook → Gets current URL
  const location = useLocation();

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
      {!isAdminPage && <Header />}

      {/* Main content container */}
      <div className="content-area">
        <main>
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
            <Route path="/products/:slug" element={<ProductDetailPage />} />

            {/* Search page */}
            <Route path="/search" element={<SearchResultsPage />} />

            {/* Admin pages */}
            <Route path="/admin/products" element={<AdminProductListPage />} />

            <Route
              path="/admin/products/new"
              element={<AdminNewProductPage />}
            />
          </Routes>
        </main>
      </div>

      {/* Hide these for admin pages */}
      {!isAdminPage && <BenefitsSection />}
      {!isAdminPage && <Footer />}
    </div>
  );
}

export default App;
