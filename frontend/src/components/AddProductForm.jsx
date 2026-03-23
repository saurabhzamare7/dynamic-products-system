import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getCategories } from "../api/categoryApi";
import { createProduct } from "../api/productApi";

export default function AddProductForm() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    attributes: {},
    highlights: "",
    specifications: "",
    description: "",
    price: "",
    imageUrl: ""
  });
  const [errors, setErrors] = useState({});

  // Fetch categories on mount
  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res.data))
      .catch((err) => console.error(err));
  }, []);

  // Handle category selection
  const handleCategoryChange = (e) => {
    const cat = categories.find((c) => c._id === e.target.value);
    setSelectedCategory(cat);
    // Reset attributes when category changes
    setFormData({ ...formData, attributes: {} });
    setErrors({});
  };

  // Handle input changes for dynamic attributes
  const handleAttributeChange = (name, value, type) => {
    let processedValue = value;

    // Type validation
    if (type === 'number') {
      if (value && isNaN(Number(value))) {
        setErrors({ ...errors, [name]: "Must be a valid number" });
        return;
      }
      processedValue = value ? Number(value) : "";
    } else if (type === 'boolean') {
      processedValue = value.toLowerCase() === 'true' || value === '1' || value === 'yes';
    }

    // Clear error if value is valid
    if (errors[name]) {
      const newErrors = { ...errors };
      delete newErrors[name];
      setErrors(newErrors);
    }

    setFormData({
      ...formData,
      attributes: { ...formData.attributes, [name]: processedValue },
    });
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Product name is required";
    }

    if (!selectedCategory) {
      newErrors.category = "Please select a category";
    }

    // Validate required attributes
    if (selectedCategory && selectedCategory.attributes) {
      selectedCategory.attributes.forEach(attr => {
        const value = formData.attributes[attr.name];
        if (!value && value !== 0 && value !== false) {
          newErrors[attr.name] = `${attr.name} is required`;
        }
      });
    }

    if (formData.price && isNaN(Number(formData.price))) {
      newErrors.price = "Price must be a valid number";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const productData = {
      ...formData,
      category: selectedCategory._id,
      price: formData.price ? Number(formData.price) : undefined
    };

    try {
      await createProduct(productData);
      alert("Product added successfully!");
      // Navigate back to product list
      navigate("/");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error adding product");
    }
  };

  const getInputType = (type) => {
    switch (type) {
      case 'number':
        return 'number';
      case 'boolean':
        return 'select';
      default:
        return 'text';
    }
  };

  const renderAttributeInput = (attr) => {
    const value = formData.attributes[attr.name] || "";
    const error = errors[attr.name];

    if (attr.type === 'boolean') {
      return (
        <select
          value={value.toString()}
          onChange={(e) => handleAttributeChange(attr.name, e.target.value, attr.type)}
          style={{
            width: "100%",
            padding: "8px",
            border: error ? "1px solid #dc3545" : "1px solid #ddd",
            borderRadius: "4px"
          }}
        >
          <option value="">Select {attr.name}</option>
          <option value="true">Yes</option>
          <option value="false">No</option>
        </select>
      );
    }

    return (
      <input
        type={getInputType(attr.type)}
        value={value}
        onChange={(e) => handleAttributeChange(attr.name, e.target.value, attr.type)}
        placeholder={`Enter ${attr.name}`}
        style={{
          width: "100%",
          padding: "8px",
          border: error ? "1px solid #dc3545" : "1px solid #ddd",
          borderRadius: "4px"
        }}
      />
    );
  };

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "20px" }}>
      <h2>Add New Product</h2>
      <form onSubmit={handleSubmit} style={{
        backgroundColor: "#f8f9fa",
        padding: "20px",
        borderRadius: "8px"
      }}>

        {/* Category Selection */}
        <div style={{ marginBottom: "15px" }}>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Category *
          </label>
          <select
            value={selectedCategory?._id || ""}
            onChange={handleCategoryChange}
            style={{
              width: "100%",
              padding: "8px",
              border: errors.category ? "1px solid #dc3545" : "1px solid #ddd",
              borderRadius: "4px"
            }}
          >
            <option value="">Select Category</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.category && <span style={{ color: "#dc3545", fontSize: "14px" }}>{errors.category}</span>}
        </div>

        {/* Product Name */}
        <div style={{ marginBottom: "15px" }}>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Product Name *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter product name"
            style={{
              width: "100%",
              padding: "8px",
              border: errors.name ? "1px solid #dc3545" : "1px solid #ddd",
              borderRadius: "4px"
            }}
          />
          {errors.name && <span style={{ color: "#dc3545", fontSize: "14px" }}>{errors.name}</span>}
        </div>

        {/* Price */}
        <div style={{ marginBottom: "15px" }}>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Price
          </label>
          <input
            type="number"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            placeholder="Enter price (optional)"
            min="0"
            step="0.01"
            style={{
              width: "100%",
              padding: "8px",
              border: errors.price ? "1px solid #dc3545" : "1px solid #ddd",
              borderRadius: "4px"
            }}
          />
          {errors.price && <span style={{ color: "#dc3545", fontSize: "14px" }}>{errors.price}</span>}
        </div>

        {/* Image URL */}
        <div style={{ marginBottom: "15px" }}>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Image URL
          </label>
          <input
            type="url"
            value={formData.imageUrl}
            onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
            placeholder="Enter image URL (optional)"
            style={{
              width: "100%",
              padding: "8px",
              border: "1px solid #ddd",
              borderRadius: "4px"
            }}
          />
        </div>

        {/* Dynamic Attributes */}
        {selectedCategory && selectedCategory.attributes && selectedCategory.attributes.length > 0 && (
          <div style={{ marginBottom: "15px" }}>
            <label style={{ display: "block", marginBottom: "10px", fontWeight: "bold" }}>
              Product Specifications
            </label>
            {selectedCategory.attributes.map((attr) => (
              <div key={attr.name} style={{ marginBottom: "10px" }}>
                <label style={{ display: "block", marginBottom: "5px" }}>
                  {attr.name} ({attr.type}) *
                </label>
                {renderAttributeInput(attr)}
                {errors[attr.name] && <span style={{ color: "#dc3545", fontSize: "14px" }}>{errors[attr.name]}</span>}
              </div>
            ))}
          </div>
        )}

        {/* Highlights */}
        <div style={{ marginBottom: "15px" }}>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Highlights
          </label>
          <textarea
            value={formData.highlights}
            onChange={(e) => setFormData({ ...formData, highlights: e.target.value })}
            placeholder="Enter product highlights"
            rows="3"
            style={{
              width: "100%",
              padding: "8px",
              border: "1px solid #ddd",
              borderRadius: "4px",
              resize: "vertical"
            }}
          />
        </div>

        {/* Specifications */}
        <div style={{ marginBottom: "15px" }}>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Technical Specifications
          </label>
          <textarea
            value={formData.specifications}
            onChange={(e) => setFormData({ ...formData, specifications: e.target.value })}
            placeholder="Enter technical specifications"
            rows="4"
            style={{
              width: "100%",
              padding: "8px",
              border: "1px solid #ddd",
              borderRadius: "4px",
              resize: "vertical"
            }}
          />
        </div>

        {/* Description */}
        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Enter product description"
            rows="5"
            style={{
              width: "100%",
              padding: "8px",
              border: "1px solid #ddd",
              borderRadius: "4px",
              resize: "vertical"
            }}
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          style={{
            backgroundColor: "#28a745",
            color: "white",
            border: "none",
            padding: "12px 24px",
            borderRadius: "4px",
            cursor: "pointer",
            fontSize: "16px",
            fontWeight: "bold"
          }}
        >
          Add Product
        </button>
      </form>
    </div>
  );
}