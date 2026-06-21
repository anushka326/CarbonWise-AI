import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

// Inline organic leaf SVG component to act as floating graphics
const DecorativeLeaf = ({ className }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg" 
    className={`absolute pointer-events-none fill-forest/5 dark:fill-sage/5 stroke-forest/10 dark:stroke-sage/5 transition-opacity duration-1000 ${className}`}
  >
    <path 
      d="M17 2C17 2 13.5 2 11 4.5C8.5 7 8 10 8 10C8 10 5 10 2.5 12.5C0 15 0 18.5 0 18.5C0 18.5 3.5 18.5 6 16C8.5 13.5 9 10.5 9 10.5C9 10.5 12 10.5 14.5 8C17 5.5 17 2 17 2Z" 
      strokeWidth="0.5" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    />
    <path d="M9 10.5L14.5 5" strokeWidth="0.5" strokeLinecap="round" />
  </svg>
);

const Layout = () => {
  return (
    <div className="relative flex flex-col min-h-screen transition-colors duration-300 overflow-x-hidden">
      
      {/* Background Organic Floating Leaves */}
      <DecorativeLeaf className="top-12 left-8 w-24 h-24 rotate-45 opacity-60" />
      <DecorativeLeaf className="top-24 right-12 w-32 h-32 -rotate-12 opacity-80" />
      <DecorativeLeaf className="bottom-24 left-16 w-36 h-36 rotate-90 opacity-70" />
      <DecorativeLeaf className="bottom-48 right-16 w-28 h-28 -rotate-45 opacity-60" />
      
      {/* Soft blurred blobs */}
      <div className="absolute top-1/4 left-1/3 -translate-x-1/2 w-[350px] h-[350px] bg-mint-light/20 dark:bg-mint-dark/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-10 w-[400px] h-[400px] bg-sage-light/20 dark:bg-forest/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Main Layout Body */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default Layout;
