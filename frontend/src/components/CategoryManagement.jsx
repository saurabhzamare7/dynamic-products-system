import React, { useState, useEffect } from "react";
import { getCategories, createCategory, updateCategory, deleteCategory } from "../api/categoryApi";

export default function CategoryManagement() {
  const [categories, setCategories] = useState([]);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    attributes: []
  });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const response = await getCategories();
      setCategories(response.data);
    } catch (error) {
      console.error("Error loading categories:", error);
      alert("Error loading categories");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await updateCategory(editingCategory._id, formData);
        alert("Category updated successfully!");
      } else {
        await createCategory(formData);
        alert("Category created successfully!");
      }
      loadCategories();
      resetForm();
    } catch (error) {
      console.error("Error saving category:", error);
      alert(error.response?.data?.message || "Error saving category");
    }
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      attributes: [...category.attributes]
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?")) return;

    try {
      await deleteCategory(id);
      alert("Category deleted successfully!");
      loadCategories();
    } catch (error) {
      console.error("Error deleting category:", error);
      alert(error.response?.data?.message || "Error deleting category");
    }
  };

  const resetForm = () => {
    setFormData({ name: "", attributes: [] });
    setEditingCategory(null);
    setShowForm(false);
  };

  const addAttribute = () => {
    setFormData({
      ...formData,
      attributes: [...formData.attributes, { name: "", type: "string" }]
    });
  };

  const updateAttribute = (index, field, value) => {
    const newAttributes = [...formData.attributes];
    newAttributes[index][field] = value;
    setFormData({ ...formData, attributes: newAttributes });
  };

  const removeAttribute = (index) => {
    const newAttributes = formData.attributes.filter((_, i) => i !== index);
    setFormData({ ...formData, attributes: newAttributes });
  };

  return (
    <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
      <h1>Category Management</h1>

      <button
        onClick={() => setShowForm(!showForm)}
        style={{
          backgroundColor: "#007bff",
          color: "white",
          padding: "10px 20px",
          border: "none",
          borderRadius: "4px",
          cursor: "pointer",
          marginBottom: "20px"
        }}
      >
        {showForm ? "Cancel" : "Add New Category"}
      </button>

      {showForm && (
        <form onSubmit={handleSubmit} style={{
          backgroundColor: "#f8f9fa",
          padding: "20px",
          borderRadius: "8px",
          marginBottom: "20px"
        }}>
          <h3>{editingCategory ? "Edit Category" : "Add New Category"}</h3>

          <div style={{ marginBottom: "15px" }}>
            <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
              Category Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              style={{
                width: "100%",
                padding: "8px",
                border: "1px solid #ddd",
                borderRadius: "4px"
              }}
            />
          </div>

          <div style={{ marginBottom: "15px" }}>
            <label style={{ display: "block", marginBottom: "10px", fontWeight: "bold" }}>
              Attributes
            </label>
            {formData.attributes.map((attr, index) => (
              <div key={index} style={{
                display: "flex",
                gap: "10px",
                alignItems: "center",
                marginBottom: "10px",
                padding: "10px",
                backgroundColor: "white",
                borderRadius: "4px"
              }}>
                <input
                  type="text"
                  placeholder="Attribute name"
                  value={attr.name}
                  onChange={(e) => updateAttribute(index, "name", e.target.value)}
                  style={{ flex: 1, padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }}
                />
                <select
                  value={attr.type}
                  onChange={(e) => updateAttribute(index, "type", e.target.value)}
                  style={{ padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }}
                >
                  <option value="string">Text</option>
                  <option value="number">Number</option>
                  <option value="boolean">Yes/No</option>
                </select>
                <button
                  type="button"
                  onClick={() => removeAttribute(index)}
                  style={{
                    backgroundColor: "#dc3545",
                    color: "white",
                    border: "none",
                    padding: "8px 12px",
                    borderRadius: "4px",
                    cursor: "pointer"
                  }}
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addAttribute}
              style={{
                backgroundColor: "#28a745",
                color: "white",
                border: "none",
                padding: "8px 16px",
                borderRadius: "4px",
                cursor: "pointer"
              }}
            >
              Add Attribute
            </button>
          </div>

          <div>
            <button
              type="submit"
              style={{
                backgroundColor: "#007bff",
                color: "white",
                border: "none",
                padding: "10px 20px",
                borderRadius: "4px",
                cursor: "pointer",
                marginRight: "10px"
              }}
            >
              {editingCategory ? "Update Category" : "Create Category"}
            </button>
            <button
              type="button"
              onClick={resetForm}
              style={{
                backgroundColor: "#6c757d",
                color: "white",
                border: "none",
                padding: "10px 20px",
                borderRadius: "4px",
                cursor: "pointer"
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div>
        <h3>Existing Categories</h3>
        {categories.length === 0 ? (
          <p>No categories found.</p>
        ) : (
          <div style={{ display: "grid", gap: "15px" }}>
            {categories.map((category) => (
              <div key={category._id} style={{
                border: "1px solid #ddd",
                borderRadius: "8px",
                padding: "15px",
                backgroundColor: "white"
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                  <h4 style={{ margin: 0 }}>{category.name}</h4>
                  <div>
                    <button
                      onClick={() => handleEdit(category)}
                      style={{
                        backgroundColor: "#ffc107",
                        color: "black",
                        border: "none",
                        padding: "6px 12px",
                        borderRadius: "4px",
                        cursor: "pointer",
                        marginRight: "5px"
                      }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(category._id)}
                      style={{
                        backgroundColor: "#dc3545",
                        color: "white",
                        border: "none",
                        padding: "6px 12px",
                        borderRadius: "4px",
                        cursor: "pointer"
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <div>
                  <strong>Attributes:</strong>
                  {category.attributes && category.attributes.length > 0 ? (
                    <ul style={{ margin: "5px 0", paddingLeft: "20px" }}>
                      {category.attributes.map((attr, index) => (
                        <li key={index}>
                          {attr.name} ({attr.type})
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span> No attributes defined</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}