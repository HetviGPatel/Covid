import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./App.css";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import CompareCountries from "./pages/CompareCountries";
import CovidStats from "./pages/CovidStats";
import ShopNow from "./pages/ShopNow";
import LoginModal from "./pages/LoginModal";
import SignupModal from "./pages/SignupModal";
import HospitalDashboard from "./pages/HospitalDashboard2";
import PatientDashboard from "./pages/PatientDashboard2";
import AdminDashboard from "./pages/AdminDashboard";


function App() {
  return (
    <Router>
      <Routes>
        {/* ✅ Routes with Navbar */}
        <Route
          path="/"
          element={
            <>
              <Navbar />
              <Home />
            </>
          }
        />
        <Route
          path="/stats"
          element={
            <>
              <Navbar />
              <CovidStats />
            </>
          }
        />
        <Route
          path="/compare"
          element={
            <>
              <Navbar />
              <CompareCountries />
            </>
          }
        />
        <Route
          path="/shop"
          element={
            <>
              <Navbar />
              <ShopNow />
            </>
          }
        />
        <Route
          path="/login"
          element={
            <>
              <Navbar />
              <LoginModal showModal={true} />
            </>
          }
        />
        <Route
          path="/register"
          element={
            <>
              <Navbar />
              <SignupModal showModal={true} />
            </>
          }
        />

        {/* ✅ Routes without Navbar */}
        <Route path="/hospital-dashboard" element={<HospitalDashboard />} />
        <Route path="/user-dashboard" element={<PatientDashboard />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />

      </Routes>
    </Router>
  );
}

export default App;
