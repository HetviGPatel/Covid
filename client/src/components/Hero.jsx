import React from 'react';
import '../styles/Hero.css';

const Hero = () => {
  return (
    <section className="hero">
      <h2>Stay Informed. Stay Safe.</h2>
      <p>COVID Assist helps you with real-time data, hospital beds, essentials, and AI health tools.</p>
      <a href="/stats" className="hero-btn">Get Stats</a>
    </section>
  );
};

export default Hero; 
