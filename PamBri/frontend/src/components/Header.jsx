import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from "../context/AuthContext";
import { CategoryContext } from '../context/CategoryContext';
import { CartContext } from "../context/CartContext";
import './Header.css';

const Header = () => {
  const { isAuthenticated, user, logout } = useContext(AuthContext);
  const { categories } = useContext(CategoryContext);
  const { cartItems } = useContext(CartContext);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
    navigate('/'); // Redirect to home page after logout
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      // Naviguer vers la page d'accueil avec le terme de recherche comme paramètre
      navigate(`/?search=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  const handleSearchInputKeyPress = (e) => {
    if (e.key === 'Enter') {
    }
  };

  // Calculer le nombre total d'articles dans le panier
  const totalCartItems = cartItems.reduce((total, item) => total + item.quantity, 0);
  return (
    <header className="site-header">
      <div className="header-top">
        <div className="logo-container">
          <Link to="/" className="logo">PamBri</Link>
        </div>
        <div className="search-container">
          <form onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Qu'est-ce qui vous ferait plaisir ?"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button type="submit" className="search-button">
              <i className="fas fa-search"></i>
            </button>
          </form>
        </div>
        <div className="user-actions">
          <Link to="/favorites" className="action-item">
            <i className="fas fa-star"></i>
            <span>Mes Favoris</span>
          </Link>
          {isAuthenticated && user ? (
            <div className="account-menu-container">
              <div className="dropdown-trigger" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                <i className="fas fa-user"></i>
                <span>Bienvenue {user.username}</span>
              </div>
              {isMenuOpen && (
                <div className="dropdown-content">
                  <Link to="/profile" onClick={() => setIsMenuOpen(false)} className="dropdown-item">Mon Profil</Link>
                  {user && user.role !== 'livreur' && (
                    <Link to="/my-orders" onClick={() => setIsMenuOpen(false)} className="dropdown-item">Mes Commandes</Link>
                  )}
                  <Link to="/favorites" onClick={() => setIsMenuOpen(false)} className="dropdown-item">Mes Favoris</Link>
                  {user && user.role === 'admin' && (
                    <Link to="/dashboard" onClick={() => setIsMenuOpen(false)} className="dropdown-item admin-dashboard-link">Tableau de bord</Link>
                  )}
                  {user && user.role === 'livreur' && (
                    <Link to="/livreur/dashboard" onClick={() => setIsMenuOpen(false)} className="dropdown-item">Tableau de bord</Link>
                  )}
                  <hr className="dropdown-divider" />
                  <Link to="/support" onClick={() => setIsMenuOpen(false)} className="dropdown-item">Aide et Support</Link>
                  <button onClick={handleLogout} className="dropdown-item">Déconnexion</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="action-item">
              <i className="fas fa-user"></i>
              <span>Mon Compte</span>
            </Link>
          )}
          <Link to="/cart" className="action-item">
            <i className="fas fa-shopping-cart"></i>
            <span>Mon Panier</span>
            {totalCartItems > 0 && <span className="cart-count">{totalCartItems}</span>}
          </Link>
        </div>
      </div>
      <div className="header-bottom">
        <nav className="nav-links">
          <div className="all-departments-container">
            <button 
              className="nav-button all-departments"
              onClick={() => setIsCategoryMenuOpen(!isCategoryMenuOpen)}
            >
              <i className="fas fa-bars"></i>
              <span>Tous nos rayons</span>
            </button>
            {isCategoryMenuOpen && (
              <div className="category-dropdown">
                {categories && categories.map(category => (
                  <Link 
                    key={category.id} 
                    to={`/?category=${encodeURIComponent(category.name)}`} 
                    className="dropdown-item"
                    onClick={() => setIsCategoryMenuOpen(false)} // Ferme le menu au clic
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Header;
