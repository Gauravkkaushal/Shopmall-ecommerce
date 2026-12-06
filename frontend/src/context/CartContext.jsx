import { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { API } from '../api';
import { CartContext } from './useCart';

export const CartProvider = ({ children }) => {
  const [cartCount, setCartCount] = useState(0);
  const latestRequest = useRef(0);

  const fetchCartCount = useCallback(async () => {
    const request = ++latestRequest.current;
    const token = localStorage.getItem('token');
    if (!token) {
      setCartCount(0);
      return;
    }

    try {
      const response = await axios.get(`${API}/api/cart`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { summary: 1 },
      });
      const { cartCount, items = [] } = response.data;
      const totalQty = cartCount ?? items.reduce((total, item) => total + item.quantity, 0);
      if (request === latestRequest.current && localStorage.getItem('token') === token) {
        setCartCount(totalQty);
      }
    } catch (error) {
      console.error('Could not load cart count:', error);
      if (request === latestRequest.current && localStorage.getItem('token') === token) setCartCount(0);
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
