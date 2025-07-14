import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-header">
          <span className="login-logo">PamBri</span>
        </div>

        <div className="login-form-container">
          <h2>Bienvenue</h2>
          <p>Saisissez votre e-mail pour vous connecter.</p>

          <form>
            <div className="input-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary">Continuer</button>
          </form>
        </div>

        <div className="new-client-section">
          <h3>Nouveau client ?</h3>
          <Link to="/register" className="btn btn-secondary">Créer un compte</Link>
        </div>

        <div className="social-login-divider">
          <span>Ou continuer avec</span>
        </div>

        <div className="social-login">
            <button className="btn-google">
                <img src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg" alt="Google logo" />
            </button>
        </div>

        <div className="login-footer">
          <p>
            PamBri, en tant que responsable de traitement, traite les données recueillies à des fins de gestion de la relation client, gestion des commandes et des livraisons, personnalisation des services, prévention de la fraude, marketing et publicité ciblée.
            Pour en savoir plus, reportez-vous à la Politique de <Link to="/privacy-policy">protection de vos données personnelles</Link>.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
