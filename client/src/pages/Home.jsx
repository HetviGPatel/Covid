import React from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Features from '../components/Features';
import CovidNews from '../components/CovidNews';
import EmergencyContacts from '../components/EmergencyContacts';
import Footer from '../components/Footer';

const Home = () => {
  return (
    <div>
      <Hero />
      <Features />
      <CovidNews />
      <EmergencyContacts /> {/* Added here */}
      <Footer/>
    </div>
  );
};

export default Home;
