import React from 'react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-content">
          <div className="footer-brand">
            <h3>PamBri est une filiale du CASINO</h3>
          </div>
          
          <div className="footer-contact-info">
            <div className="contact-item">
              <h4>📧 Email</h4>
              <p>contact@pambri.com</p>
            </div>
            
            <div className="contact-item">
              <h4>📍 Localisation</h4>
              <p>Cotonou, Bénin</p>
              <p>Zone industrielle de Ganhi</p>
            </div>
            
            <div className="contact-item">
              <h4>📞 Téléphone</h4>
              <p>+229 21 30 14 78</p>
              <p>+229 97 12 34 56</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
