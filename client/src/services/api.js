// services/api.js
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api", // change to your backend url
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) req.headers.Authorization = `Bearer ${token}`;
  return req;
});

// Beds
export const fetchBeds = (hospitalId) => API.get(`/beds/hospital/${hospitalId}`);
export const addBed = (data) => API.post("/beds", data);
export const updateBed = (id, data) => API.put(`/beds/${id}`, data);
export const deleteBed = (id) => API.delete(`/beds/${id}`);

// Bookings
export const fetchBookings = (hospitalId) => API.get(`/bookings/hospital/${hospitalId}`);
export const updateBookingStatus = (id, status) => API.put(`/bookings/${id}`, { status });

// Reviews
export const fetchReviews = (hospitalId) => API.get(`/reviews/hospital/${hospitalId}`);
