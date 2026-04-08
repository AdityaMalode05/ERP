import React, { useState } from "react";
import { createPortal } from "react-dom";
import Modal from "./Model";
import Login from "./Login";
import Forgot from "./Forgot";
import "./css/Landing.css";

const Home = () => {
  const [currentModal, setCurrentModal] = useState(null);

  const openModal = type => setCurrentModal(type);
  const closeModal = () => setCurrentModal(null);

  return (
    <div className="landing" aria-labelledby="landingHeading">
      <header className="landing-nav">
        <div className="landing-brand">
          <span className="landing-logo" aria-hidden>⚙️</span>
          <h1 className="landing-brand-name" id="landingHeading">Zerlak Technology</h1>
        </div>
        <nav aria-label="Primary" className="landing-actions">
          <button
            onClick={() => openModal("login")}
            className="btn btn-primary"
            data-variant="primary"
          >
            Login
          </button>
        </nav>
      </header>
      <main className="landing-hero">
        <div className="landing-hero-inner">
          <div className="landing-badge">10+ Happy & Satisfied Clients</div>
          <h2 className="landing-title">
            Web based billing software for
            <span className="landing-accent"> Crusher</span>,
            <span className="landing-accent-alt"> Marvels Tails</span>,
            <span className="landing-accent-third"> Spare Parts Warehouse</span> &
            <span className="landing-accent-fourth"> Electrical and Hardware Warehouse</span>
          </h2>
          <p className="landing-subtitle">
            Use on any device, anywhere, anytime via the internet.
          </p>
          <ul className="landing-features" aria-label="Key benefits">
            <li>Fast & Secure</li>
            <li>Cloud Based</li>
            <li>24/7 Support</li>
            <li>Mobile Friendly</li>
          </ul>
        </div>
      </main>

      {/* Render modals using React Portal to ensure they appear at body level */}
      {currentModal === "login" && createPortal(
        <div 
          style={{ 
            position: 'fixed', 
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 999999, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            backdropFilter: 'blur(6px)',
            padding: '0.5rem',
            minHeight: '100vh',
            minHeight: '100dvh'
          }}
          onClick={closeModal}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              height: '100%',
              maxHeight: '100vh',
              maxHeight: '100dvh'
            }}
          >
            <Login
              onForgot={() => openModal("forgot")}
              onClose={closeModal}
              onSuccess={closeModal}
            />
          </div>
        </div>,
        document.body
      )}
      
      {currentModal === "forgot" && createPortal(
        <div 
          style={{ 
            position: 'fixed', 
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 999999, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            backdropFilter: 'blur(6px)',
            padding: '0.5rem',
            minHeight: '100vh',
            minHeight: '100dvh'
          }}
          onClick={closeModal}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              height: '100%',
              maxHeight: '100vh',
              maxHeight: '100dvh'
            }}
          >
            <Forgot onClose={closeModal} />
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default Home;
