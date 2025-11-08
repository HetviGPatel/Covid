


import React, { useState } from 'react';
import axios from 'axios';
import '../styles/CheckoutModal.css';

const CheckoutModal = ({ cart, totalPrice, onClose, onPaymentSuccess }) => {
  const [cardDetails, setCardDetails] = useState({ number: '', name: '', expiry: '', cvv: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setCardDetails({ ...cardDetails, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!cardDetails.number || !cardDetails.name || !cardDetails.expiry || !cardDetails.cvv) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);

    try {
      // 1️⃣ Call backend to update stock
      await axios.post('http://localhost:5000/api/products/update-stock', {
        items: cart.map(item => ({
          productId: item._id,
          quantity: item.quantity
        }))
      });

      // 2️⃣ Simulate payment processing
      setTimeout(() => {
        setLoading(false);
        onPaymentSuccess(); // clear cart, close modal, show success
      }, 1500);

    } catch (err) {
      console.error('Checkout error:', err);
      setError(err.response?.data?.message || 'Checkout failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="checkout-modal-overlay">
      <div className="checkout-modal-content">
        <button onClick={onClose}>×</button>
        <h2>Checkout</h2>

        <div className="order-summary">
          {cart.map(item => <div key={item._id}>{item.name} x {item.quantity}</div>)}
          <strong>Total: ${totalPrice.toFixed(2)}</strong>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <input name="number" placeholder="Card Number" value={cardDetails.number} onChange={handleChange} />
          <input name="name" placeholder="Cardholder Name" value={cardDetails.name} onChange={handleChange} />
          <input name="expiry" placeholder="MM/YY" value={cardDetails.expiry} onChange={handleChange} />
          <input name="cvv" placeholder="CVV" value={cardDetails.cvv} onChange={handleChange} />
          <button disabled={loading}>{loading ? 'Processing...' : 'Pay Now'}</button>
        </form>
      </div>
    </div>
  );
};

export default CheckoutModal;
