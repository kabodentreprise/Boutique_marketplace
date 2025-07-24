import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client';
import { BrowserRouter as Router } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext';
import { ProductProvider } from './context/ProductContext';
import { CartProvider } from './context/CartContext';
import { NotificationProvider } from './context/NotificationContext';
import { CategoryProvider } from './context/CategoryContext';
import { FavoriteProvider } from './context/FavoriteContext';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router>
      <AuthProvider>
        <ProductProvider>
          <CategoryProvider>
              <NotificationProvider>
                <CartProvider>
                  <FavoriteProvider>
                    <App />
                  </FavoriteProvider>
                </CartProvider>
              </NotificationProvider>
          </CategoryProvider>
        </ProductProvider>
      </AuthProvider>
    </Router>
  </StrictMode>
);
