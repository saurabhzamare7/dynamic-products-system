import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProductById, deleteProduct } from "../api/productApi";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoading(true);
        const response = await getProductById(id);
        setProduct(response.data);
      } catch (error) {
        console.error("Error loading product:", error);
        setError("Product not found");
      } finally {
        setLoading(false);
      }
    };

    loadProduct();

  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    try {
      await deleteProduct(id);
      alert("Product deleted successfully!");
      navigate("/");
    } catch (error) {
      console.error("Error deleting product:", error);
      alert("Error deleting product");
    }
  };

  if (loading) {
    return <div style={{ textAlign: "center", padding: "50px" }}>Loading...</div>;
  }

  if (error || !product) {
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        <h2>{error || "Product not found"}</h2>
        <button
          onClick={() => navigate("/")}
          style={{
            backgroundColor: "#007bff",
            color: "white",
            border: "none",
            padding: "10px 20px",
            borderRadius: "4px",
            cursor: "pointer"
          }}
        >
          Back to Products
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "20px" }}>
      {/* Header */}
      <div style={{ marginBottom: "20px" }}>
        <button
          onClick={() => navigate("/")}
          style={{
            backgroundColor: "#6c757d",
            color: "white",
            border: "none",
            padding: "8px 16px",
            borderRadius: "4px",
            cursor: "pointer",
            marginRight: "10px"
          }}
        >
          ← Back to Products
        </button>
        <button
          onClick={() => navigate(`/edit/${product._id}`)}
          style={{
            backgroundColor: "#ffc107",
            color: "black",
            border: "none",
            padding: "8px 16px",
            borderRadius: "4px",
            cursor: "pointer",
            marginRight: "10px"
          }}
        >
          Edit Product
        </button>
        <button
          onClick={handleDelete}
          style={{
            backgroundColor: "#dc3545",
            color: "white",
            border: "none",
            padding: "8px 16px",
            borderRadius: "4px",
            cursor: "pointer"
          }}
        >
          Delete Product
        </button>
      </div>

      {/* Product Header */}
      <div style={{
        display: "flex",
        gap: "30px",
        marginBottom: "30px",
        flexWrap: "wrap"
      }}>
        {/* Product Image */}
        <div style={{ flex: "0 0 300px" }}>
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              style={{
                width: "100%",
                maxWidth: "300px",
                height: "300px",
                objectFit: "cover",
                borderRadius: "8px",
                border: "1px solid #ddd"
              }}
            />
          ) : (
            <div style={{
              width: "300px",
              height: "300px",
              backgroundColor: "#f8f9fa",
              border: "1px solid #ddd",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#6c757d"
            }}>
              No Image
            </div>
          )}
        </div>

        {/* Product Info */}
        <div style={{ flex: 1, minWidth: "300px" }}>
          <h1 style={{ margin: "0 0 10px 0", color: "#333" }}>{product.name}</h1>
          <p style={{ color: "#666", margin: "0 0 15px 0", fontSize: "18px" }}>
            Category: <strong>{product.category?.name || "Unknown"}</strong>
          </p>
          {product.price && (
            <p style={{
              fontSize: "24px",
              fontWeight: "bold",
              color: "#28a745",
              margin: "0 0 20px 0"
            }}>
              ${product.price}
            </p>
          )}

          {/* Category-specific attributes */}
          {product.category?.attributes && product.category.attributes.length > 0 && (
            <div style={{ marginBottom: "20px" }}>
              <h3 style={{ marginBottom: "10px", color: "#333" }}>Specifications</h3>
              <div style={{ display: "grid", gap: "8px" }}>
                {product.category.attributes.map((attr) => {
                  const value = product.attributes?.[attr.name];
                  return value ? (
                    <div key={attr.name} style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "8px 12px",
                      backgroundColor: "#f8f9fa",
                      borderRadius: "4px"
                    }}>
                      <span style={{ fontWeight: "bold" }}>{attr.name}:</span>
                      <span>{value}</span>
                    </div>
                  ) : null;
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Product Details */}
      <div style={{ display: "grid", gap: "30px", gridTemplateColumns: "1fr 1fr" }}>
        {/* Highlights */}
        {product.highlights && (
          <div>
            <h3 style={{ color: "#333", borderBottom: "2px solid #007bff", paddingBottom: "5px" }}>
              Highlights
            </h3>
            <div style={{
              backgroundColor: "#f8f9fa",
              padding: "15px",
              borderRadius: "8px",
              whiteSpace: "pre-line"
            }}>
              {product.highlights}
            </div>
          </div>
        )}

        {/* Specifications */}
        {product.specifications && (
          <div>
            <h3 style={{ color: "#333", borderBottom: "2px solid #007bff", paddingBottom: "5px" }}>
              Technical Specifications
            </h3>
            <div style={{
              backgroundColor: "#f8f9fa",
              padding: "15px",
              borderRadius: "8px",
              whiteSpace: "pre-line"
            }}>
              {product.specifications}
            </div>
          </div>
        )}
      </div>

      {/* Description */}
      {product.description && (
        <div style={{ marginTop: "30px" }}>
          <h3 style={{ color: "#333", borderBottom: "2px solid #007bff", paddingBottom: "5px" }}>
            Description
          </h3>
          <div style={{
            backgroundColor: "#f8f9fa",
            padding: "20px",
            borderRadius: "8px",
            whiteSpace: "pre-line",
            lineHeight: "1.6"
          }}>
            {product.description}
          </div>
        </div>
      )}

      {/* Additional Info */}
      <div style={{
        marginTop: "30px",
        padding: "15px",
        backgroundColor: "#e9ecef",
        borderRadius: "8px",
        fontSize: "14px",
        color: "#666"
      }}>
        <strong>Product ID:</strong> {product._id}<br />
        <strong>Created:</strong> {new Date(product.createdAt).toLocaleDateString()}
      </div>
    </div>
  );
}