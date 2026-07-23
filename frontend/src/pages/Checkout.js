import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Checkout.css';
import { useAuth } from '../context/AuthContext';

const Checkout = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [cart, setCart] = useState([]);
  const [step, setStep] = useState('address');
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [checkoutData, setCheckoutData] = useState(null);
  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    country: 'India'
  });

  useEffect(() => {
    if (authLoading) return;
    checkUserAndLoadCheckout();
  }, [authLoading, navigate]);

  const checkUserAndLoadCheckout = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      const response = await axios.get('/api/orders/checkout', { withCredentials: true });
      const backendCart = response?.data?.data?.items || [];

      if (!backendCart.length) {
        navigate('/cart');
        return;
      }

      setCart(backendCart);
      setFormData(prev => ({
        ...prev,
        fullname: `${user.firstname} ${user.lastname}` || '',
        email: user.email || ''
      }));
      setCheckoutData(response.data.data);
      setLoading(false);
    } catch (error) {
      console.error('Error syncing checkout:', error);
      navigate('/cart');
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const calculateTotal = () => {
    if (checkoutData) {
      return checkoutData.finalAmount;
    }
    // Fallback calculation if backend data not available
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = 50;
    const tax = subtotal * 0.05;
    return subtotal + shipping + tax;
  };

  const getCheckoutData = () => {
    if (checkoutData) {
      return checkoutData;
    }
    // Fallback calculation
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = 50;
    const tax = subtotal * 0.05;
    return {
      subtotal,
      shipping,
      tax,
      finalAmount: subtotal + shipping + tax
    };
  };

  const handleContinue = () => {
    // Validate form
    if (!formData.fullname || !formData.email || !formData.phone || !formData.address || 
        !formData.city || !formData.state || !formData.zip) {
      alert('Please fill all required fields');
      return;
    }
    if (step === 'address') {
      setStep('payment');
    }
  };

  const handleBack = () => {
    if (step === 'payment') {
      setStep('address');
    }
  };

  const payNow = async () => {
    try {
      setIsProcessing(true);
      const amount = calculateTotal();
      
      // Create Razorpay order
      const response = await axios.post('/api/create-order', {
        amount,
        currency: 'INR',
        receipt: 'receipt-' + Date.now(),
        notes: {}
      });

      const order = response.data;

      const options = {
        key: 'rzp_test_ufOblr36aSGD64',
        amount: order.amount,
        currency: order.currency,
        name: 'Classiqually',
        description: 'Order Payment',
        order_id: order.id,
        prefill: {
          name: formData.fullname,
          email: formData.email,
          contact: formData.phone
        },
        theme: {
          color: '#6c5ce7'
        },
        handler: async function(response) {
          try {
            // Create order with payment details
            const orderResponse = await axios.post(
              '/api/orders/create',
              {
                items: cart,
                total_amount: checkoutData.subtotal,
                shipping_amount: checkoutData.shipping,
                tax_amount: checkoutData.tax,
                shipping_info: {
                  name: formData.fullname,
                  email: formData.email,
                  phone: formData.phone,
                  address: formData.address,
                  city: formData.city,
                  state: formData.state,
                  zip: formData.zip,
                  country: formData.country
                },
                payment_method: 'razorpay',
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id
              },
              { withCredentials: true }
            );

            if (orderResponse.data.success) {
              // Clear cart event
              window.dispatchEvent(new CustomEvent('cartUpdated'));
              navigate('/payment-success', { 
                state: { 
                  orderId: orderResponse.data.data.order_id,
                  orderNumber: orderResponse.data.data.order_number 
                } 
              });
            } else {
              alert('Failed to create order');
            }
          } catch (error) {
            console.error('Order creation error:', error);
            alert('Error creating order: ' + (error.response?.data?.message || error.message));
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error('Payment error:', error);
      alert('Error initiating payment: ' + (error.response?.data?.message || error.message));
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading checkout...</div>;
  }

  if (!user) {
    return (
      <div className="checkout-page">
        <div className="container">
          <h1 className="page-title">Secure Checkout</h1>
          <div className="empty-cart">
            <p>Please login to proceed with checkout</p>
            <button className="btn" onClick={() => navigate('/login')}>
              Go to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!cart || cart.length === 0) {
    return (
      <div className="checkout-page">
        <div className="container">
          <h1 className="page-title">Secure Checkout</h1>
          <div className="empty-cart">
            <p>Your cart is empty</p>
            <button className="btn" onClick={() => navigate('/cart')}>
              Back to Cart
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="container">
        <h1 className="page-title">Secure Checkout</h1>
        
        <div className="checkout-progress">
          <div className={`progress-step ${step === 'address' ? 'active' : step === 'payment' || step === 'complete' ? 'completed' : ''}`}>
            <div className="step-number">1</div>
            <div className="step-label">Shipping Info</div>
          </div>
          <div className={`progress-step ${step === 'payment' ? 'active' : step === 'complete' ? 'completed' : ''}`}>
            <div className="step-number">2</div>
            <div className="step-label">Payment</div>
          </div>
          <div className={`progress-step ${step === 'complete' ? 'active' : ''}`}>
            <div className="step-number">3</div>
            <div className="step-label">Confirmation</div>
          </div>
        </div>

        <div className="checkout-body">
          <div className="checkout-form">
            {step === 'address' && (
              <div className="address-section">
                <h2>Shipping Information</h2>
                <form>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Full Name</label>
                      <input
                        type="text"
                        name="fullname"
                        value={formData.fullname}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Email</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Address</label>
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      rows="3"
                      required
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>City</label>
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>State</label>
                      <input
                        type="text"
                        name="state"
                        value={formData.state}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>ZIP</label>
                      <input
                        type="text"
                        name="zip"
                        value={formData.zip}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>
                  <button type="button" className="btn" onClick={handleContinue}>
                    Continue to Payment
                  </button>
                </form>
              </div>
            )}

            {step === 'payment' && (
              <div className="payment-section">
                <h2>Payment Method</h2>
                <div className="address-display">
                  <h3>Shipping To:</h3>
                  <p>{formData.fullname}</p>
                  <p>{formData.address}</p>
                  <p>{formData.city}, {formData.state} {formData.zip}</p>
                  <p>{formData.country}</p>
                </div>
                <div className="payment-methods">
                  <div className="payment-method active">
                    <input type="radio" name="payment" defaultChecked />
                    <label>Razorpay</label>
                  </div>
                </div>
                <div className="btn-group">
                  <button className="btn btn-secondary" onClick={handleBack} disabled={isProcessing}>
                    Back
                  </button>
                  <button className="btn" onClick={payNow} disabled={isProcessing}>
                    {isProcessing ? 'Processing...' : 'Pay Now'}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="checkout-summary">
            <h2>Order Summary</h2>
            {cart.map((item) => (
              <div key={item.product_id} className="summary-item">
                <span>{item.name} × {item.quantity}</span>
                <span>Rs. {(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            {checkoutData ? (
              <>
                <div className="summary-item">
                  <span>Subtotal</span>
                  <span>Rs. {checkoutData.subtotal.toFixed(2)}</span>
                </div>
                <div className="summary-item">
                  <span>Shipping</span>
                  <span>Rs. {checkoutData.shipping.toFixed(2)}</span>
                </div>
                <div className="summary-item">
                  <span>Tax (5%)</span>
                  <span>Rs. {checkoutData.tax.toFixed(2)}</span>
                </div>
                <div className="summary-item total">
                  <span>Total</span>
                  <span>Rs. {checkoutData.finalAmount.toFixed(2)}</span>
                </div>
              </>
            ) : (
              <>
                <div className="summary-item">
                  <span>Subtotal</span>
                  <span>Rs. {getCheckoutData().subtotal.toFixed(2)}</span>
                </div>
                <div className="summary-item">
                  <span>Shipping</span>
                  <span>Rs. {getCheckoutData().shipping.toFixed(2)}</span>
                </div>
                <div className="summary-item">
                  <span>Tax (5%)</span>
                  <span>Rs. {getCheckoutData().tax.toFixed(2)}</span>
                </div>
                <div className="summary-item total">
                  <span>Total</span>
                  <span>Rs. {getCheckoutData().finalAmount.toFixed(2)}</span>
                </div>
                <div style={{ fontSize: '12px', color: '#999', marginTop: '10px' }}>
                  Syncing with server...
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
