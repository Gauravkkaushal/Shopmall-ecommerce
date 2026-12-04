import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { API } from '../api';
import { CartContext } from './useCart';

export const CartProvider = ({ children }) => {
  const [cartCount, setCartCount] = useState(0);

  const fetchCartCount = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setCartCount(0);
      return;
    }

    try {
      const response = await axios.get(`${API}/api/cart`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const items = response.data.items || [];
      const totalQty = items.reduce((acc, item) => acc + item.quantity, 0);
      if (localStorage.getItem('token') === token) setCartCount(totalQty);
    } catch (error) {
      console.error('Could not load cart count:', error);
      if (localStorage.getItem('token') === token) setCartCount(0);
    }
  }, []);

  useEffect(() => {
    fetchCartCount();
  }, [fetchCartCount]);

  return (
    <CartContext.Provider value={{ cartCount, fetchCartCount }}>
      {children}
    </CartContext.Provider>
  );
};
