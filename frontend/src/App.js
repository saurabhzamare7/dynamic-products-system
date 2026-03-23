import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import AddProductForm from "./components/AddProductForm";
import ProductList from "./components/ProductList";
import ProductDetails from "./components/ProductDetails";
import CategoryManagement from "./components/CategoryManagement";

function App() {
  return (
    <Router>
      <div style={{ minHeight: "100vh", backgroundColor: "#f5f5f5" }}>
        <header style={{
          backgroundColor: "#fff",
          borderBottom: "1px solid #ddd",
          padding: "15px 20px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
        }}>
          <div style={{
            maxWidth: "1200px",
            margin: "0 auto",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}>
            <h1 style={{
              margin: 0,
              color: "#333",
              fontSize: "24px",
              fontWeight: "bold"
            }}>
              Dynamic Product System
            </h1>
            <nav>
              <button
                onClick={() => window.location.href = "/"}
                style={{
                  backgroundColor: "#007bff",
                  color: "white",
                  border: "none",
                  padding: "8px 16px",
                  borderRadius: "4px",
                  cursor: "pointer",
                  marginRight: "10px"
                }}
              >
                Products
              </button>
              <button
                onClick={() => window.location.href = "/categories"}
                style={{
                  backgroundColor: "#28a745",
                  color: "white",
                  border: "none",
                  padding: "8px 16px",
                  borderRadius: "4px",
                  cursor: "pointer"
                }}
              >
                Manage Categories
              </button>
            </nav>
          </div>
        </header>

        <main style={{ padding: "0" }}>
          <Routes>
            <Route path="/" element={<ProductList />} />
            <Route path="/add-product" element={<AddProductForm />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/categories" element={<CategoryManagement />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;