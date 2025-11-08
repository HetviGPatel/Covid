import React from 'react';
import { FiActivity, FiShoppingBag, FiCpu, FiBell } from "react-icons/fi"; 
import '../styles/Features.css';

const features = [
  { icon: <FiActivity />, title: "Bed Availability", desc: "Track nearby hospitals with real-time bed data." },
  { icon: <FiShoppingBag />, title: "COVID Essentials", desc: "Shop verified masks, kits, and more." },
  { icon: <FiCpu />, title: "AI Risk Checker", desc: "Check symptoms with ML models." },
  { icon: <FiBell />, title: "Review Alerts", desc: "Get notified about negative reviews." }
]; 

const Features = () => (
  <section className="features">
    <h3>What You Get</h3>
    <div className="feature-grid">
      {features.map((f, idx) => (
        <div key={idx} className="feature-card">
          <div className="feature-icon">{f.icon}</div>
          <h4>{f.title}</h4>
          <p>{f.desc}</p>
        </div>
      ))}
    </div>
  </section>
);

export default Features;
