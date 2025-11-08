import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/ShopNow.css';
import ErrorBoundary from './ErrorBoundary';
import LoginModal from './LoginModal';
import SignupModal from './SignupModal';
import CheckoutModal from './CheckoutModal';
import { useNavigate } from 'react-router-dom';

const ShopNow = () => {
  const navigate = useNavigate();
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [loading, setLoading] = useState(true);
  const [priceRange, setPriceRange] = useState([0, 20000]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortOption, setSortOption] = useState('default');
  const [error, setError] = useState(null);
  const [cart, setCart] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [showCartModal, setShowCartModal] = useState(false);
  const [checkoutTriggered, setCheckoutTriggered] = useState(false);

  useEffect(() => {
    const checkAuthStatus = async () => {
      const token = localStorage.getItem('authToken');
      if (token) {
        try {
          const response = await axios.get('http://localhost:5000/api/users/me', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (response.data) {
            setIsAuthenticated(true);
            setUser(response.data);
          }
        } catch (error) {
          console.error('Authentication check failed:', error);
          localStorage.removeItem('authToken');
        }
      }
    };
    checkAuthStatus();
  }, []);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/products/categories');
        if (response.data) {
          const uniqueCategories = response.data.filter((cat) => cat !== 'All');
          setCategories(['All', ...uniqueCategories]);
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchFilteredProducts = async () => {
      setLoading(true);
      setError(null);
      try {
        const queryParams = {
          category: selectedCategory === 'All' ? '' : selectedCategory,
          minPrice: priceRange[0],
          maxPrice: priceRange[1],
          sort: sortOption,
        };
        const response = await axios.get('http://localhost:5000/api/products', {
          params: queryParams,
        });
        if (!response.data || !Array.isArray(response.data)) {
          throw new Error('Invalid data format received from server');
        }
        setFilteredProducts(response.data);
      } catch (error) {
        console.error('Error fetching products:', error);
        setError(error.message);
        setFilteredProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchFilteredProducts();
  }, [selectedCategory, priceRange, sortOption]);

  const addToCart = (product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item._id === product._id);
      if (existingItem) {
        return prevCart.map((item) =>
          item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item._id !== productId));
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) return;
    setCart((prevCart) =>
      prevCart.map((item) =>
        item._id === productId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const getTotalItems = () => cart.reduce((sum, item) => sum + item.quantity, 0);
  const getTotalPrice = () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    if (!isAuthenticated) {
      setCheckoutTriggered(true);
      setShowLoginModal(true);
    } else {
      setShowCartModal(false);
      setShowCheckoutModal(true);
    }
  };

  const handleCheckoutModalClose = () => {
    setShowCheckoutModal(false);
    const redirectPath = localStorage.getItem('intendedRedirect') || '/user-dashboard';
    navigate(redirectPath);
    localStorage.removeItem('intendedRedirect');
  };

  const handleAuthSuccess = (userData) => {
    if (!userData || !userData.user) {
      console.error('Invalid user data received');
      return;
    }
    setIsAuthenticated(true);
    setUser(userData.user);
    localStorage.setItem('authToken', userData.token);
    if (checkoutTriggered) {
      setShowCheckoutModal(true);
      setCheckoutTriggered(false);
      localStorage.setItem(
        'intendedRedirect',
        userData.user.role === 'admin'
          ? '/admin-dashboard'
          : userData.user.role === 'hospital'
          ? '/hospital-dashboard'
          : '/user-dashboard'
      );
    } else {
      switch (userData.user.role) {
        case 'admin':
          navigate('/admin-dashboard');
          break;
        case 'hospital':
          navigate('/hospital-dashboard');
          break;
        default:
          navigate('/user-dashboard');
      }
    }
  };

  const handlePaymentSuccess = () => {
    setShowCheckoutModal(false);
    setCart([]);
    setShowCartModal(false);
    alert('Payment successful! Thank you for your purchase.');
    redirectToDashboard(user);
  };

  const redirectToDashboard = (user) => {
    if (user.role === 'admin') {
      navigate('/admin-dashboard');
    } else if (user.role === 'hospital') {
      navigate('/hospital-dashboard');
    } else {
      navigate('/user-dashboard');
    }
  };

  if (loading) {
    return <div className="loading">Loading products...</div>;
  }

  if (error) {
    return <div className="error">Error: {error}</div>;
  }

  return (
    <div className="shop-now-container">
      <div className="header-section">
        <h1>COVID Essentials Shop</h1>
        <div className="cart-icon-container">
          <button className="cart-icon-btn" onClick={() => setShowCartModal(true)}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--primary-dark-blue)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {getTotalItems() > 0 && (
              <span className="cart-badge">{getTotalItems()}</span>
            )}
          </button>
        </div>
      </div>
      <div className="shop-layout">
        <div className="filters-sidebar">
          <h3>Filters</h3>
          <div className="filter-section">
            <h4>Categories</h4>
            <div className="category-options">
              {categories.map((category, index) => (
                <button
                  key={`${category}-${index}`}
                  className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
          <div className="filter-section">
            <h4>Price Range: ${priceRange[0]} - ${priceRange[1]}</h4>
            <input
              type="range"
              min="0"
              max="100"
              value={priceRange[1]}
              onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
            />
          </div>
          <div className="filter-section">
            <h4>Sort By</h4>
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="sort-select"
            >
              <option value="default">Default</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name-asc">Name: A-Z</option>
              <option value="name-desc">Name: Z-A</option>
            </select>
          </div>
        </div>
        <div className="products-section">
          <div className="products-grid">
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <div key={product._id} className="product-card">
                  <img
                    src={`http://localhost:5000${product.image}`}
                    alt={product.name}
                    onError={(e) =>
                      (e.target.src = 'http://localhost:5000/assets/placeholder-product.jpg')
                    }
                  />
                  <h3>{product.name}</h3>
                  <p className="category">{product.category}</p>
                  <p className="description">{product.description}</p>
                  <span className="price">${product.price.toFixed(2)}</span>
                  <button onClick={() => addToCart(product)} className="add-to-cart-btn">
                    Add to Cart
                  </button>
                </div>
              ))
            ) : (
              <div className="no-products">No products match your filters.</div>
            )}
          </div>
        </div>
      </div>
      {showCartModal && (
        <div className="cart-modal">
          <div className="cart-modal-content">
            <button className="close-cart-modal" onClick={() => setShowCartModal(false)}>
              ×
            </button>
            <h3>Shopping Cart ({getTotalItems()})</h3>
            {cart.length === 0 ? (
              <p className="empty-cart">Your cart is empty</p>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map((item) => (
                    <div key={item._id} className="cart-item">
                      <img
                        src={
                          item.image 
                            ? `http://localhost:5000${item.image}`
                            : 'http://localhost:5000/assets/placeholder-product.jpg'
                        }
                        alt={item.name}
                        className="cart-item-image"
                      />
                      <div className="cart-item-details">
                        <h4>{item.name}</h4>
                        <p>${item.price.toFixed(2)} x {item.quantity}</p>
                        <div className="quantity-controls">
                          <button
                            onClick={() => updateQuantity(item._id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                          >
                            -
                          </button>
                          <span>{item.quantity}</span>
                          <button onClick={() => updateQuantity(item._id, item.quantity + 1)}>
                            +
                          </button>
                        </div>
                      </div>
                      <button
                        onClick={() => removeFromCart(item._id)}
                        className="remove-item-btn"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
                <div className="cart-total">
                  <h4>Total: ${getTotalPrice().toFixed(2)}</h4>
                  <button
                    className="checkout-btn"
                    onClick={handleCheckout}
                    disabled={cart.length === 0}
                  >
                    Proceed to Checkout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
     {showLoginModal && (
  <LoginModal
    onClose={() => {
      setShowLoginModal(false);
      setCheckoutTriggered(false);
    }}
    onLoginSuccess={handleAuthSuccess}
    showSignup={() => {
      setShowLoginModal(false);
      setShowSignupModal(true);
    }}
  />
)}

{showSignupModal && (
  <SignupModal
    onClose={() => {
      setShowSignupModal(false);
      setCheckoutTriggered(false);
    }}
    onSignupSuccess={handleAuthSuccess}
    showLogin={() => {
      setShowSignupModal(false);
      setShowLoginModal(true);
    }}
  />
)}

      {showCheckoutModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <CheckoutModal
              cart={cart}
              totalPrice={getTotalPrice()}
              onClose={handleCheckoutModalClose}
              onPaymentSuccess={handlePaymentSuccess}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default function ShopNowWithBoundary() {
  return (
    <ErrorBoundary>
      <ShopNow />
    </ErrorBoundary>
  );
}