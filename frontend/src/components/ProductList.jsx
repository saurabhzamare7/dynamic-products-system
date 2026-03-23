import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCategories } from "../api/categoryApi";
import { getProducts } from "../api/productApi";
import FilterSidebar from "./FilterSidebar";

export default function ProductList() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(false);
  const [currentFilters, setCurrentFilters] = useState({});

  useEffect(() => {
    getCategories().then((res) => setCategories(res.data));
    fetchProducts(); // Initial load
  }, []);

  useEffect(() => {
    if (Object.keys(currentFilters).length > 0) {
      fetchProducts(currentFilters);
    }
  }, [currentFilters]);

  const fetchProducts = async (filters = {}) => {
    try {
      setLoading(true);
      const response = await getProducts(filters);

      
      const returnedData = response.data;
      const productsFromResponse = Array.isArray(returnedData)
        ? returnedData
        : returnedData.products || [];
      const paginationFromResponse = Array.isArray(returnedData)
        ? {
            currentPage: 1,
            totalPages: 1,
            totalProducts: returnedData.length,
            hasNext: false,
            hasPrev: false
          }
        : returnedData.pagination || {};

      setProducts(productsFromResponse);
      setPagination(paginationFromResponse);
    } catch (error) {
      console.error("Error fetching products:", error);
      setProducts([]);
      setPagination({});
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (filters) => {
    setCurrentFilters(filters);
  };

  const handlePageChange = (page) => {
    setCurrentFilters({ ...currentFilters, page });
  };

  const handleViewProduct = (productId) => {
    navigate(`/product/${productId}`);
  };

  const renderPagination = () => {
    if (!pagination.totalPages || pagination.totalPages <= 1) return null;

    const pages = [];
    const { currentPage, totalPages } = pagination;

    // Show max 5 page buttons
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, startPage + 4);

    if (endPage - startPage < 4) {
      startPage = Math.max(1, endPage - 4);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return (
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: "10px",
        marginTop: "20px",
        flexWrap: "wrap"
      }}>
        {/* Previous Button */}
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={!pagination.hasPrev}
          style={{
            padding: "8px 12px",
            border: "1px solid #ddd",
            backgroundColor: pagination.hasPrev ? "#007bff" : "#f8f9fa",
            color: pagination.hasPrev ? "white" : "#6c757d",
            borderRadius: "4px",
            cursor: pagination.hasPrev ? "pointer" : "not-allowed"
          }}
        >
          Previous
        </button>

        {/* Page Numbers */}
        {pages.map(page => (
          <button
            key={page}
            onClick={() => handlePageChange(page)}
            style={{
              padding: "8px 12px",
              border: "1px solid #ddd",
              backgroundColor: page === currentPage ? "#007bff" : "white",
              color: page === currentPage ? "white" : "#333",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            {page}
          </button>
        ))}

        {/* Next Button */}
        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={!pagination.hasNext}
          style={{
            padding: "8px 12px",
            border: "1px solid #ddd",
            backgroundColor: pagination.hasNext ? "#007bff" : "#f8f9fa",
            color: pagination.hasNext ? "white" : "#6c757d",
            borderRadius: "4px",
            cursor: pagination.hasNext ? "pointer" : "not-allowed"
          }}
        >
          Next
        </button>
      </div>
    );
  };

  return (
    <div style={{ display: "flex", gap: "30px", padding: "20px", minHeight: "100vh" }}>
      <FilterSidebar categories={categories} onFilterChange={handleFilterChange} />

      <div style={{ flex: 1 }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px"
        }}>
          <h2 style={{ margin: 0 }}>
            Products {pagination.totalProducts ? `(${pagination.totalProducts})` : ""}
          </h2>
          <button
            onClick={() => navigate("/add-product")}
            style={{
              backgroundColor: "#28a745",
              color: "white",
              border: "none",
              padding: "10px 20px",
              borderRadius: "4px",
              cursor: "pointer",
              fontWeight: "bold"
            }}
          >
            Add New Product
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "50px" }}>
            <div>Loading products...</div>
          </div>
        ) : products.length === 0 ? (
          <div style={{
            textAlign: "center",
            padding: "50px",
            backgroundColor: "#f8f9fa",
            borderRadius: "8px"
          }}>
            <h3 style={{ color: "#6c757d", marginBottom: "10px" }}>No products found</h3>
            <p style={{ color: "#6c757d" }}>
              Try adjusting your filters or add some products to get started.
            </p>
          </div>
        ) : (
          <>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
              gap: "20px",
              marginBottom: "20px"
            }}>
              {products.map((product) => (
                <div
                  key={product._id}
                  style={{
                    border: "1px solid #ddd",
                    borderRadius: "8px",
                    padding: "20px",
                    backgroundColor: "white",
                    cursor: "pointer",
                    transition: "box-shadow 0.2s",
                    boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.boxShadow = "0 4px 8px rgba(0,0,0,0.15)"}
                  onMouseLeave={(e) => e.currentTarget.style.boxShadow = "0 2px 4px rgba(0,0,0,0.1)"}
                  onClick={() => handleViewProduct(product._id)}
                >
                  {/* Product Image */}
                  {product.imageUrl && (
                    <div style={{ marginBottom: "15px" }}>
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        style={{
                          width: "100%",
                          height: "200px",
                          objectFit: "cover",
                          borderRadius: "4px"
                        }}
                      />
                    </div>
                  )}

                  {/* Product Info */}
                  <h3 style={{
                    margin: "0 0 10px 0",
                    color: "#333",
                    fontSize: "18px",
                    lineHeight: "1.3"
                  }}>
                    {product.name}
                  </h3>

                  <p style={{
                    color: "#666",
                    margin: "0 0 10px 0",
                    fontSize: "14px"
                  }}>
                    Category: <strong>{product.category?.name || "Unknown"}</strong>
                  </p>

                  {product.price && (
                    <p style={{
                      fontSize: "20px",
                      fontWeight: "bold",
                      color: "#28a745",
                      margin: "0 0 15px 0"
                    }}>
                      ${product.price}
                    </p>
                  )}

                  {/* Key Attributes */}
                  {product.category?.attributes && product.category.attributes.length > 0 && (
                    <div style={{ marginBottom: "15px" }}>
                      {product.category.attributes.slice(0, 3).map((attr) => {
                        const value = product.attributes?.[attr.name];
                        return value ? (
                          <div key={attr.name} style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: "14px",
                            marginBottom: "5px"
                          }}>
                            <span style={{ fontWeight: "bold" }}>{attr.name}:</span>
                            <span>{value}</span>
                          </div>
                        ) : null;
                      })}
                    </div>
                  )}

                  {/* Highlights Preview */}
                  {product.highlights && (
                    <div style={{
                      fontSize: "14px",
                      color: "#666",
                      marginBottom: "10px",
                      lineHeight: "1.4"
                    }}>
                      <strong>Highlights:</strong> {product.highlights.length > 100
                        ? `${product.highlights.substring(0, 100)}...`
                        : product.highlights}
                    </div>
                  )}

                  {/* View Details Button */}
                  <button
                    style={{
                      width: "100%",
                      backgroundColor: "#007bff",
                      color: "white",
                      border: "none",
                      padding: "10px",
                      borderRadius: "4px",
                      cursor: "pointer",
                      fontWeight: "bold",
                      marginTop: "10px"
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleViewProduct(product._id);
                    }}
                  >
                    View Details
                  </button>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {renderPagination()}
          </>
        )}
      </div>
    </div>
  );
}