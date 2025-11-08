import React from 'react';
import '../styles/Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <h3>COVID Assist</h3>
          <p>Your trusted companion for COVID-19 information and support.</p>
        </div>

        <div className="footer-section">
          <h4>Quick Links</h4>
          <ul>
            <li><a href="/dashboard">Dashboard</a></li>
            <li><a href="/hospitals">Hospital Beds</a></li>
            <li><a href="/essentials">Essentials</a></li>
            <li><a href="/health-tools">Health Tools</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Resources</h4>
          <ul>
            <li><a href="/guidelines">Safety Guidelines</a></li>
            <li><a href="/vaccination">Vaccination Info</a></li>
            <li><a href="/support">Support</a></li>
            <li><a href="/contact">Contact Us</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Emergency</h4>
          <ul>
            <li><a href="tel:102">Helpline: 102</a></li>
            <li><a href="/emergency">Emergency Services</a></li>
            <li><a href="/ambulance">Ambulance</a></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; 2024 COVID Assist. All rights reserved.</p>
        <div className="footer-links">
          <a href="/privacy">Privacy Policy</a>
          <a href="/terms">Terms of Service</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

