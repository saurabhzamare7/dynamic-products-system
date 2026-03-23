import axios from "axios";
const API = "http://localhost:5000/api/products";

export const createProduct = (data) => axios.post(API, data);
export const getProducts = (params = {}) => axios.get(API, {
  params,
  headers: {
    'Cache-Control': 'no-cache',
    Pragma: 'no-cache',
    Expires: '0'
  }
});
export const getProductById = (id) => axios.get(`${API}/${id}`);
export const updateProduct = (id, data) => axios.put(`${API}/${id}`, data);
export const deleteProduct = (id) => axios.delete(`${API}/${id}`);