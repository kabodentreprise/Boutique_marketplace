import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client';
import { BrowserRouter as Router } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext';
import { ProductProvider } from './context/ProductContext';
import { FavoriteProvider } from './context/FavoriteContext';
import { CartProvider } from './context/CartContext';
import { NotificationProvider } from './context/NotificationContext';
import { CategoryProvider } from './context/CategoryContext';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router>
      <AuthProvider>
        <ProductProvider>
          <CategoryProvider>
            <FavoriteProvider>
              <NotificationProvider>
                <CartProvider>
                  <App />
                </CartProvider>
              </NotificationProvider>
            </FavoriteProvider>
          </CategoryProvider>
        </ProductProvider>
      </AuthProvider>
    </Router>
  </StrictMode>
);
