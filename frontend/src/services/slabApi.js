import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// GET all records
export const getSlabs = () => api.get("/slab-level/");

// POST new record
export const createSlab = (data) => api.post("/slab-level/", data);

// PUT update existing record
export const updateSlab = (id, data) => api.put(`/slab-level/${id}/`, data);

// DELETE record
export const deleteSlab = (id) => api.delete(`/slab-level/${id}/`);