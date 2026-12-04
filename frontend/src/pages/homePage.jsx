import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { API } from '../api';
import { FaShoppingCart, FaArrowRight } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { toast } from 'react-hot-toast';

const heroImage = 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&q=65';
const formatPrice = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
});

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [catalogStatus, setCatalogStatus] = useState('loading');
  const navigate = useNavigate();
  const { fetchCartCount } = useCart();

  const loadProducts = useCallback(async (before, signal) => {
    setCatalogStatus('loading');
    try {
      const { data } = await axios.get(`${API}/api/products/catalog`, {
        params: { before },
        signal,
        timeout: 15000,
      });
      if (signal?.aborted) return;
      if (!Array.isArray(data?.products)) throw new Error('Invalid catalog response');
      setProducts((current) => before ? [...current, ...data.products] : data.products);
      setNextCursor(data.nextCursor);
      setCatalogStatus('ready');
    } catch {
      if (!signal?.aborted) setCatalogStatus('error');
    }
  }, []);

  useEffect(() => {
    const request = new AbortController();
    loadProducts(null, request.signal);
    return () => request.abort();
  }, [loadProducts]);

  const handleAddToCart = async (productId) => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error("Please login to add items");
      navigate('/login');
      return;
    }
    try {
      await axios.post(`${API}/api/cart/add`, { productId, quantity: 1 }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Added to Cart!"); // Sundar Popup
      fetchCartCount();
    } catch {
      toast.error("Something went wrong");
    }
  };

  return (
    <div className="bg-white min-h-screen">
      
      {/* 1. ULTRA MODERN HERO SECTION */}
      <div className="relative bg-gray-900 text-white overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0">
          <img
            src={`${heroImage}&w=1280`}
            srcSet={`${heroImage}&w=640 640w, ${heroImage}&w=1280 1280w, ${heroImage}&w=1920 1920w`}
            sizes="100vw"
            alt=""
            decoding="async"
            className="w-full h-full object-cover opacity-40"
          />
        </div>
        
        <div className="relative container mx-auto px-6 py-32 md:py-48 flex flex-col items-center text-center">
          <span className="bg-blue-600 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest mb-4">New Collection</span>
          <h1 className="text-5xl md:text-7xl font-extrabold mb-6 tracking-tight leading-tight">
            Discover the <br /> 
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">Future of Style</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-300 mb-10 max-w-2xl">
            Explore our curated collection of premium electronics and fashion. Quality you can trust, prices you'll love.
          </p>
          <a href="#products" className="bg-white text-gray-900 px-8 py-4 rounded-full font-bold text-lg hover:bg-gray-100 transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:scale-105">
            Start Shopping <FaArrowRight />
          </a>
        </div>
      </div>

      {/* 2. PRODUCT GRID */}
      <section id="products" aria-labelledby="products-title" className="container mx-auto scroll-mt-20 px-6 py-20">
        <h2 id="products-title" className="mb-12 text-4xl font-bold text-gray-900">Products</h2>

        {products.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.map((product) => (
              <div key={product._id} className="group bg-white rounded-xl border border-gray-100 hover:border-blue-100 hover:shadow-2xl transition-all duration-300 overflow-hidden relative">
                
                {/* Image */}
                <div className="h-64 bg-gray-50 p-6 flex items-center justify-center relative">
                  <img src={product.imageUrl} alt={product.name} loading="lazy" decoding="async" className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500 mix-blend-multiply" />
                </div>
                
                {/* Content */}
                <div className="p-6">
                  {product.category && <p className="text-xs text-blue-600 font-bold uppercase tracking-wider mb-2">{product.category}</p>}
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{product.name}</h3>
                  <p className="text-xl font-bold text-gray-900">{formatPrice.format(product.price)}</p>
                  <button
                    type="button"
                    onClick={() => handleAddToCart(product._id)}
                    aria-label={`Add ${product.name} to cart`}
                    className="mt-4 flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
                  >
                    <FaShoppingCart aria-hidden="true" /> Add to cart
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}

        {catalogStatus === 'loading' && (
          <p role="status" className="py-10 text-center text-gray-600">Loading products…</p>
        )}
        {catalogStatus === 'error' && (
          <div className="py-10 text-center">
            <p role="alert" className="mb-3 text-gray-700">Could not load products.</p>
            <button type="button" onClick={() => loadProducts(nextCursor)} className="font-semibold text-blue-700 hover:underline">Try again</button>
          </div>
        )}
        {catalogStatus === 'ready' && products.length === 0 && (
          <p className="rounded-lg bg-gray-50 py-20 text-center">No products are available yet.</p>
        )}
        {catalogStatus === 'ready' && nextCursor && (
          <div className="mt-10 text-center">
            <button type="button" onClick={() => loadProducts(nextCursor)} className="rounded-lg border border-blue-600 px-5 py-3 font-semibold text-blue-700 hover:bg-blue-50">Load more products</button>
          </div>
        )}
      </section>
    </div>
  );
};

export default HomePage;
