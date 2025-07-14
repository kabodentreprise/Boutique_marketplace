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
          <Link to="/wishlist" className="action-item">
            <i className="fas fa-star"></i>
            <span>À volonté</span>
          </Link>
          {isAuthenticated ? (
            <div className="account-menu">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="action-item">
                <i className="fas fa-user"></i>
                <span>Mon Compte</span>
              </button>
              {isMenuOpen && (
                <div className="dropdown-menu">
                  <div className="dropdown-header">
                    <strong>Bonjour {user?.full_name}</strong>
                  </div>
                  <ul>
                    <li className="dropdown-item"><Link to="/profile">Mon profil</Link></li>
                    <li className="dropdown-item"><Link to="/orders">Mes commandes</Link></li>
                    <li className="dropdown-item"><button onClick={handleLogout}>Déconnexion</button></li>
                  </ul>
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
          <button className="nav-button all-departments">
            <i className="fas fa-bars"></i>
            <span>Tous nos rayons</span>
          </button>
          {categories && categories.map(category => (
            <Link key={category.id} to={`/?category=${encodeURIComponent(category.name)}`} className="nav-pill">
              {category.name}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
};

export default Header;
