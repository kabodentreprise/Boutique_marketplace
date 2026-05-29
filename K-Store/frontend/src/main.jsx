import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter as Router } from 'react-router-dom';
import App from './App.jsx';
import UserProvider from './Context/UserContext.jsx';
import { ProductProvider } from './Context/ProductContext.jsx';
import { CartProvider } from './Context/CartContext.jsx';
import { NotificationProvider } from './Context/NotificationContext.jsx';
import { CategoryProvider } from './Context/CategoryContext.jsx';
import { FavoriteProvider } from './Context/FavoriteContext.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router>
      <UserProvider>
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
      </UserProvider>
    </Router>
  </StrictMode>
);