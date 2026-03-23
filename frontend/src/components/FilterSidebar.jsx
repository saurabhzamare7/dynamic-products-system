import React, { useState, useEffect } from "react";

export default function FilterSidebar({ categories, onFilterChange }) {
  const [selectedCategory, setSelectedCategory] = useState("");
  const [attributeFilters, setAttributeFilters] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [priceRange, setPriceRange] = useState({ min: "", max: "" });
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  // When category changes, reset attribute filters
  useEffect(() => {
    const cat = categories.find((c) => c._id === selectedCategory);
    if (cat) {
      const initFilters = {};
      cat.attributes.forEach((attr) => (initFilters[attr.name] = ""));
      setAttributeFilters(initFilters);
    } else {
      setAttributeFilters({});
    }
  }, [selectedCategory, categories]);

  // Apply filters whenever they change
  useEffect(() => {
    const cleanedAttributes = Object.entries(attributeFilters).reduce((acc, [key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        acc[key] = value;
      }
      return acc;
    }, {});

    const filters = {
      category: selectedCategory,
      attributes: Object.keys(cleanedAttributes).length > 0 ? cleanedAttributes : undefined,
      search: searchQuery || undefined,
      minPrice: priceRange.min || undefined,
      maxPrice: priceRange.max || undefined,
      sortBy,
      sortOrder
    };

    onFilterChange(filters);
  }, [selectedCategory, attributeFilters, searchQuery, priceRange, sortBy, sortOrder]);
  const handleCategoryChange = (e) => {
    setSelectedCategory(e.target.value);
  };

  const handleAttributeChange = (name, value) => {
    const newFilters = { ...attributeFilters, [name]: value };
    setAttributeFilters(newFilters);
  };

  const handlePriceChange = (field, value) => {
    setPriceRange({ ...priceRange, [field]: value });
  };

  const clearAllFilters = () => {
    setSelectedCategory("");
    setAttributeFilters({});
    setSearchQuery("");
    setPriceRange({ min: "", max: "" });
    setSortBy("createdAt");
    setSortOrder("desc");
  };

  const cat = categories.find((c) => c._id === selectedCategory);

  return (
    <div style={{
      width: "300px",
      padding: "20px",
      backgroundColor: "#f8f9fa",
      borderRadius: "8px",
      height: "fit-content"
    }}>
      <h3 style={{ marginBottom: "20px", color: "#333" }}>Search & Filters</h3>

      {/* Search Bar */}
      <div style={{ marginBottom: "20px" }}>
        <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
          Search Products
        </label>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by name, description..."
          style={{
            width: "100%",
            padding: "10px",
            border: "1px solid #ddd",
            borderRadius: "4px",
            fontSize: "14px"
          }}
        />
      </div>

      {/* Category Filter */}
      <div style={{ marginBottom: "20px" }}>
        <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
          Category
        </label>
        <select
          value={selectedCategory}
          onChange={handleCategoryChange}
          style={{
            width: "100%",
            padding: "10px",
            border: "1px solid #ddd",
            borderRadius: "4px"
          }}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range Filter */}
      <div style={{ marginBottom: "20px" }}>
        <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
          Price Range
        </label>
        <div style={{ display: "flex", gap: "10px" }}>
          <input
            type="number"
            placeholder="Min"
            value={priceRange.min}
            onChange={(e) => handlePriceChange("min", e.target.value)}
            min="0"
            style={{
              flex: 1,
              padding: "8px",
              border: "1px solid #ddd",
              borderRadius: "4px"
            }}
          />
          <input
            type="number"
            placeholder="Max"
            value={priceRange.max}
            onChange={(e) => handlePriceChange("max", e.target.value)}
            min="0"
            style={{
              flex: 1,
              padding: "8px",
              border: "1px solid #ddd",
              borderRadius: "4px"
            }}
          />
        </div>
      </div>

      {/* Dynamic Attribute Filters */}
      {cat && cat.attributes && cat.attributes.length > 0 && (
        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", marginBottom: "10px", fontWeight: "bold" }}>
            Specifications
          </label>
          {cat.attributes.map((attr) => (
            <div key={attr.name} style={{ marginBottom: "10px" }}>
              <label style={{ display: "block", marginBottom: "5px", fontSize: "14px" }}>
                {attr.name}
              </label>
              {attr.type === 'boolean' ? (
                <select
                  value={attributeFilters[attr.name] || ""}
                  onChange={(e) => handleAttributeChange(attr.name, e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px",
                    border: "1px solid #ddd",
                    borderRadius: "4px"
                  }}
                >
                  <option value="">Any</option>
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              ) : attr.type === 'number' ? (
                <input
                  type="number"
                  value={attributeFilters[attr.name] || ""}
                  onChange={(e) => handleAttributeChange(attr.name, e.target.value)}
                  placeholder={`Enter ${attr.name}`}
                  style={{
                    width: "100%",
                    padding: "8px",
                    border: "1px solid #ddd",
                    borderRadius: "4px"
                  }}
                />
              ) : (
                <input
                  type="text"
                  value={attributeFilters[attr.name] || ""}
                  onChange={(e) => handleAttributeChange(attr.name, e.target.value)}
                  placeholder={`Filter by ${attr.name}`}
                  style={{
                    width: "100%",
                    padding: "8px",
                    border: "1px solid #ddd",
                    borderRadius: "4px"
                  }}
                />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Sort Options */}
      <div style={{ marginBottom: "20px" }}>
        <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
          Sort By
        </label>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            border: "1px solid #ddd",
            borderRadius: "4px",
            marginBottom: "10px"
          }}
        >
          <option value="createdAt">Date Added</option>
          <option value="name">Name</option>
          <option value="price">Price</option>
        </select>

        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            border: "1px solid #ddd",
            borderRadius: "4px"
          }}
        >
          <option value="desc">Newest/High to Low</option>
          <option value="asc">Oldest/Low to High</option>
        </select>
      </div>

      {/* Clear Filters */}
      <button
        onClick={clearAllFilters}
        style={{
          width: "100%",
          backgroundColor: "#dc3545",
          color: "white",
          border: "none",
          padding: "12px",
          borderRadius: "4px",
          cursor: "pointer",
          fontWeight: "bold"
        }}
      >
        Clear All Filters
      </button>
    </div>
  );
}