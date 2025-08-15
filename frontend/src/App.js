import React, { useState, useEffect } from 'react';
import { User, ShoppingCart, Pizza, Package, Eye, EyeOff, Mail, Lock, LogIn, UserPlus, Trash2, Plus, Home, Users, BarChart3, CreditCard, Clock, AlertCircle, IndianRupee } from 'lucide-react';
import Navigation from './components/Navigation.jsx';

const PizzaDeliveryApp = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentView, setCurrentView] = useState('login');
  
  // Backend-powered users (remove demo in production)
  const [users, setUsers] = useState([]);
  
  // Pizza ingredients loaded from backend
  const [pizzaBases, setPizzaBases] = useState([]);
  
  const [sauces, setSauces] = useState([]);
  
  const [cheeses, setCheeses] = useState([]);
  
  const [vegetables, setVegetables] = useState([]);

  // Additional meat toppings
  const [meats, setMeats] = useState([]);

  // Special toppings
  const [specialToppings, setSpecialToppings] = useState([]);
  
  // Orders and cart state
  const [orders, setOrders] = useState([]);
  const [currentPizza, setCurrentPizza] = useState({
    base: null,
    sauce: null,
    cheese: null,
    vegetables: [],
    meats: [],
    specialToppings: [],
    totalPrice: 0
  });
  const [cart, setCart] = useState([]);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  
  // Form states
  const [loginForm, setLoginForm] = useState({ 
    email: '', password: '', showPassword: false 
  });
  const [registerForm, setRegisterForm] = useState({ 
    name: '', email: '', password: '', confirmPassword: '', showPassword: false 
  });
  
  // Calculate total price for current pizza
  useEffect(() => {
    let total = 0;
    if (currentPizza.base) total += currentPizza.base.price;
    if (currentPizza.sauce) total += currentPizza.sauce.price;
    if (currentPizza.cheese) total += currentPizza.cheese.price;
    currentPizza.vegetables.forEach(veg => total += veg.price);
    currentPizza.meats.forEach(meat => total += meat.price);
    currentPizza.specialToppings.forEach(topping => total += topping.price);
    setCurrentPizza(prev => ({ ...prev, totalPrice: total }));
  }, [currentPizza.base, currentPizza.sauce, currentPizza.cheese, currentPizza.vegetables, currentPizza.meats, currentPizza.specialToppings]);
  
  // Load ingredients from backend
  useEffect(() => {
    const loadCategory = async (category, setter) => {
      try {
        const res = await fetch(`/api/pizza/category/${category}`);
        const data = await res.json();
        if (data?.success) setter(data.pizzas.map(p => ({
          id: p._id,
          name: p.name,
          price: p.price,
          description: p.description || '',
          image: '🍕',
          imageUrl: p.image?.url || ''
        })));
      } catch (e) {
        console.log('Failed to load', category, e);
      }
    };
    loadCategory('base', setPizzaBases);
    loadCategory('sauce', setSauces);
    loadCategory('cheese', setCheeses);
    loadCategory('vegetable', setVegetables);
    loadCategory('meat', setMeats);
    // special toppings not persisted; keep empty or map from 'vegetable' as example
  }, []);
  
  // Helper functions
  const getStatusColor = (status) => {
    switch (status) {
      case 'Processing': return 'bg-blue-100 text-blue-800';
      case 'Order Received': return 'bg-yellow-100 text-yellow-800';
      case 'In Kitchen': return 'bg-orange-100 text-orange-800';
      case 'Out for Delivery': return 'bg-purple-100 text-purple-800';
      case 'Delivered': return 'bg-green-100 text-green-800';
      case 'Cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };
  
  const getStatusText = (status) => {
    switch (status) {
      case 'Processing': return 'Processing';
      case 'Order Received': return 'Order Received';
      case 'In Kitchen': return 'In Kitchen';
      case 'Out for Delivery': return 'Out for Delivery';
      case 'Delivered': return 'Delivered';
      case 'Cancelled': return 'Cancelled';
      default: return 'Unknown';
    }
  };
  
  // Event handlers
  const handleLogin = async () => {
    if (!loginForm.email.trim() || !loginForm.password.trim()) {
      alert('Please fill in all fields');
      return;
    }
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: loginForm.email.trim(), password: loginForm.password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');
      setCurrentUser({ id: data.user._id, name: data.user.name, email: data.user.email, role: data.user.role });
      setCurrentView('dashboard');
      setLoginForm({ email: '', password: '', showPassword: false });
    } catch (e) {
      alert(`❌ ${e.message}`);
    }
  };
  
  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { credentials: 'include' });
    } catch {}
    setCurrentUser(null);
    setCurrentView('login');
  };
  
  const handleRegister = async () => {
    // Basic validation
    if (!registerForm.name.trim() || !registerForm.email.trim() || !registerForm.password.trim() || !registerForm.confirmPassword.trim()) {
      alert('Please fill in all fields');
      return;
    }
    
    if (registerForm.password.length < 6) {
      alert('Password must be at least 6 characters long');
      return;
    }
    
    if (registerForm.password !== registerForm.confirmPassword) {
      alert('Passwords do not match');
      return;
    }
    
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: registerForm.name.trim(), email: registerForm.email.trim(), password: registerForm.password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registration failed');
      alert('Registration successful! Please check your email to verify your account.');
      setRegisterForm({ name: '', email: '', password: '', confirmPassword: '', showPassword: false });
      setCurrentView('login');
    } catch (e) {
      alert(`❌ ${e.message}`);
    }
  };
  
  const addToCart = () => {
    if (!currentPizza.base || !currentPizza.sauce || !currentPizza.cheese) {
      alert('Please select base, sauce, and cheese');
      return;
    }
    
    const pizzaItem = {
      id: Date.now(),
      ...currentPizza,
      name: `Custom Pizza - ${currentPizza.base.name}`
    };
    
    setCart([...cart, pizzaItem]);
    setCurrentPizza({
      base: null,
      sauce: null,
      cheese: null,
      vegetables: [],
      meats: [],
      specialToppings: [],
      totalPrice: 0
    });
    
    alert('Pizza added to cart!');
  };
  
  const removeFromCart = (id) => {
    setCart(cart.filter(item => item.id !== id));
  };
  
  const handleCheckout = async () => {
    if (cart.length === 0) {
      alert('Cart is empty');
      return;
    }
    
    if (isProcessingPayment) {
      alert('Payment is already being processed. Please wait...');
      return;
    }
    
    setIsProcessingPayment(true);
    const totalAmount = cart.reduce((sum, item) => sum + item.totalPrice, 0);
    
    // Try Cashfree first (since you shared Cashfree test keys)
    try {
      if (window?.Cashfree) {
        const resp = await fetch('/api/payment/cashfree/order', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            // If you have auth token flow add it here
          },
          body: JSON.stringify({
            amount: Number(totalAmount.toFixed(2)),
            currency: 'INR',
            customer: { id: currentUser?.id, email: currentUser?.email, phone: '9999999999' }
          })
        });
        const data = await resp.json();
        if (data?.success && data?.payment_session_id) {
          console.log('Cashfree payment_session_id:', data.payment_session_id);
          const cf = new window.Cashfree({ mode: 'sandbox' });
          await cf.checkout({
            paymentSessionId: data.payment_session_id,
            returnUrl: window.location.href
          }).then(async function(result){
            console.log('Cashfree checkout result:', result);
            if (result?.error) {
              alert(`Oops! Something went wrong.\n${result.error.message || 'Payment Failed'}`);
              setIsProcessingPayment(false);
            } else if (result?.redirect) {
              setIsProcessingPayment(false);
            } else if (result?.paymentDetails?.orderId) {
              try {
                const verify = await fetch(`/api/payment/cashfree/order/${result.paymentDetails.orderId}`);
                const vr = await verify.json();
                const status = vr?.latest?.payment_status || 'SUCCESS';
                if (status === 'SUCCESS') {
                  const payload = {
                    orderItems: cart.map(item => ({ name: item.name, quantity: 1, image: item.base?.imageUrl || '', price: item.totalPrice, category: 'base' })),
                    shippingInfo: { address: 'N/A', city: 'N/A', state: 'N/A', zipCode: '000000', phoneNo: '9999999999' },
                    paymentInfo: { id: vr.latest?.cf_payment_id || 'cashfree', status: 'succeeded' },
                    itemsPrice: totalAmount,
                    taxPrice: 0,
                    shippingPrice: 0,
                    totalPrice: totalAmount
                  };
                  await fetch('/api/order/new', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify(payload) });
                  setOrders([...orders, { id: Date.now(), items: [...cart], totalAmount, status: 'Processing', createdAt: new Date().toLocaleString(), user: currentUser.name }]);
                  setCart([]);
                  alert(`🎉 Payment successful! Order placed successfully!\nTotal: ₹${totalAmount.toFixed(2)}`);
                } else {
                  alert('Payment not successful.');
                }
              } catch (e) {
                console.error('Cashfree persist error', e);
              }
            }
          });
          return;
        }
      }
    } catch (err) {
      console.error('Cashfree flow error, falling back to Razorpay:', err);
      // Continue to Razorpay fallback below
    }
    
         // Razorpay integration
     const options = {
       key: 'rzp_test_51O8X8X8X8X8X8', // Replace with your actual Razorpay test key
       amount: totalAmount * 100, // Razorpay expects amount in paise
       currency: 'INR',
       name: 'Pizza Delivery App',
       description: 'Custom Pizza Order',
       image: 'https://via.placeholder.com/150x50/FF6B35/FFFFFF?text=Pizza',
       order_id: `order_${Date.now()}`,
      handler: async function (response) {
        // Payment successful
        setIsProcessingPayment(false);
        try {
          // Persist order to backend
          const orderItems = cart.map(item => ({
            name: item.name,
            quantity: 1,
            image: item.base?.imageUrl || '',
            price: item.totalPrice,
            category: 'base'
          }));
          const payload = {
            orderItems,
            shippingInfo: { address: 'N/A', city: 'N/A', state: 'N/A', zipCode: '000000', phoneNo: '9999999999' },
            paymentInfo: { id: response.razorpay_payment_id, status: 'succeeded' },
            itemsPrice: totalAmount,
            taxPrice: 0,
            shippingPrice: 0,
            totalPrice: totalAmount
          };
          await fetch('/api/order/new', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(payload)
          });
        } catch (e) {
          console.log('Order persist failed (still showing success):', e);
        }
        const newOrder = {
          id: Date.now(),
          items: [...cart],
          totalAmount,
          status: 'Processing',
          createdAt: new Date().toLocaleString(),
          user: currentUser.name,
          paymentId: response.razorpay_payment_id
        };
        setOrders([...orders, newOrder]);
        setCart([]);
        alert(`🎉 Payment successful! Order placed successfully!\nTotal: ₹${totalAmount.toFixed(2)}\nPayment ID: ${response.razorpay_payment_id}`);
      },
      modal: {
        ondismiss: function() {
          // Handle modal dismissal (user closed payment popup)
          console.log('Payment modal dismissed by user');
          setIsProcessingPayment(false);
          alert('⚠️ Payment popup was closed. You can try again when ready.');
        }
      },
      prefill: {
        name: currentUser.name,
        email: currentUser.email || 'user@example.com',
        contact: '9999999999'
      },
      notes: {
        address: 'Pizza Delivery Address'
      },
      theme: {
        color: '#FF6B35'
      }
    };
    
         // Check if Razorpay is available
     if (!window.Razorpay) {
       console.error('Razorpay not available - Script may not have loaded');
       setIsProcessingPayment(false);
       
       // Check if script is still loading
       if (document.querySelector('script[src*="razorpay"]')) {
         alert('⚠️ Payment gateway is still loading. Please wait a moment and try again.');
       } else {
         // Offer fallback option for testing
         const useFallback = window.confirm('❌ Payment gateway not available.\n\nWould you like to proceed with a simple order (without payment) for testing purposes?\n\nClick OK to continue with simple order, or Cancel to try refreshing the page.');
         
         if (useFallback) {
           // Fallback to simple checkout
           const newOrder = {
             id: Date.now(),
             items: [...cart],
             totalAmount,
             status: 'Processing',
             createdAt: new Date().toLocaleString(),
             user: currentUser.name
           };
           
           setOrders([...orders, newOrder]);
           setCart([]);
           alert(`Order placed successfully! Total: ₹${totalAmount.toFixed(2)}\n\nNote: This was a test order without payment processing.`);
         }
       }
       return;
     }
    
         try {
       console.log('Creating Razorpay instance with options:', options);
       const rzp = new window.Razorpay(options);
       
       // Add event listeners for better error handling
       rzp.on('payment.failed', function (response) {
         console.error('Payment failed:', response.error);
         setIsProcessingPayment(false);
         alert(`❌ Payment failed!\nError: ${response.error.description || 'Unknown error'}\nCode: ${response.error.code || 'N/A'}\n\nPlease try again or contact support.`);
       });
       
       rzp.on('payment.cancelled', function (response) {
         console.log('Payment cancelled by user');
         setIsProcessingPayment(false);
         alert('⚠️ Payment was cancelled. You can try again later.');
       });
      
      // Add timeout for payment popup
      const paymentTimeout = setTimeout(() => {
        setIsProcessingPayment(false);
        alert('⏰ Payment popup timed out. Please try again.');
        // Force close the popup if it's still open
        try {
          rzp.close();
        } catch (e) {
          console.log('Could not close payment popup');
        }
      }, 120000); // 2 minutes timeout (reduced for better UX)
      
      // Clear timeout on any payment event
      const clearPaymentTimeout = () => {
        clearTimeout(paymentTimeout);
      };
      
      rzp.on('payment.success', clearPaymentTimeout);
      rzp.on('payment.failed', clearPaymentTimeout);
      rzp.on('payment.cancelled', clearPaymentTimeout);
      
      rzp.open();
    } catch (error) {
      console.error('Razorpay error:', error);
      setIsProcessingPayment(false);
      
      // Ask user if they want to proceed with simple order
      const proceedWithSimpleOrder = window.confirm('❌ Payment gateway error occurred.\n\nWould you like to proceed with a simple order (without payment) for testing purposes?\n\nClick OK to continue with simple order, or Cancel to try again later.');
      
      if (proceedWithSimpleOrder) {
        // Fallback to simple checkout
        const newOrder = {
          id: Date.now(),
          items: [...cart],
          totalAmount,
          status: 'Processing',
          createdAt: new Date().toLocaleString(),
          user: currentUser.name
        };
        
        setOrders([...orders, newOrder]);
        setCart([]);
        alert(`Order placed successfully! Total: ₹${totalAmount.toFixed(2)}\n\nNote: This was a test order without payment processing.`);
      }
    }
  };
  
     const updateOrderStatus = (orderId, newStatus) => {
     setOrders(orders.map(order => 
       order.id === orderId ? { ...order, status: newStatus } : order
     ));
   };

   // Check Razorpay status for debugging
   const checkRazorpayStatus = () => {
     console.log('Razorpay script loaded:', !!window.Razorpay);
     console.log('Razorpay constructor:', typeof window.Razorpay);
     if (window.Razorpay) {
       console.log('Razorpay is available and ready to use');
     } else {
       console.log('Razorpay is not available');
     }
   };

   // Test Razorpay with minimal configuration
   const testRazorpay = () => {
     if (!window.Razorpay) {
       alert('Razorpay not available. Please check console for details.');
       return;
     }

     const testOptions = {
       key: 'rzp_test_51O8X8X8X8X8X8', // Replace with your actual test key
       amount: 100, // ₹1.00
       currency: 'INR',
       name: 'Pizza Delivery Test',
       description: 'Test Payment',
       handler: function (response) {
         alert(`Test payment successful! Payment ID: ${response.razorpay_payment_id}`);
       },
       modal: {
         ondismiss: function() {
           alert('Test payment modal was closed');
         }
       }
     };

     try {
       const rzp = new window.Razorpay(testOptions);
       rzp.open();
     } catch (error) {
       console.error('Razorpay test error:', error);
       alert(`Test payment failed: ${error.message}`);
     }
   };

  // Login component
  const LoginForm = () => {
    // Handle form changes directly
    const handleEmailChange = (e) => {
      setLoginForm(prev => ({...prev, email: e.target.value}));
    };

    const handlePasswordChange = (e) => {
      setLoginForm(prev => ({...prev, password: e.target.value}));
    };

    const handleShowPasswordToggle = () => {
      setLoginForm({...loginForm, showPassword: !loginForm.showPassword});
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-400 to-red-600 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <Pizza className="mx-auto h-16 w-16 text-orange-500 mb-4" />
            <h1 className="text-3xl font-bold text-gray-800">Welcome Back</h1>
            <p className="text-gray-600">Sign in to your pizza account</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="email"
                  value={loginForm.email}
                  onChange={handleEmailChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent input-focus"
                  placeholder="Enter your email"
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type={loginForm.showPassword ? "text" : "password"}
                  value={loginForm.password}
                  onChange={handlePasswordChange}
                  className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent input-focus"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={handleShowPasswordToggle}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2"
                >
                  {loginForm.showPassword ? <EyeOff className="h-5 w-5 text-gray-400" /> : <Eye className="h-5 w-5 text-gray-400" />}
                </button>
              </div>
            </div>

            <button
              onClick={handleLogin}
              className="w-full bg-orange-500 text-white py-3 rounded-lg hover:bg-orange-600 transition duration-200 flex items-center justify-center space-x-2 btn-primary"
            >
              <LogIn className="h-5 w-5" />
              <span>Sign In</span>
            </button>
            <div className="text-right">
              <button
                onClick={async () => {
                  const email = prompt('Enter your email to reset password');
                  if (!email) return;
                  try {
                    const res = await fetch('/api/auth/password/forgot', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ email })
                    });
                    const data = await res.json();
                    if (!res.ok) throw new Error(data.message || 'Failed to send reset email');
                    alert('Password reset email sent if the account exists.');
                  } catch (e) {
                    alert(`❌ ${e.message}`);
                  }
                }}
                className="text-sm text-gray-600 hover:text-gray-800"
              >
                Forgot password?
              </button>
            </div>
            
            <div className="text-center">
              <button
                onClick={() => setCurrentView('register')}
                className="text-orange-500 hover:text-orange-600 text-sm"
              >
                Don't have an account? Register here
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Register component
  const RegisterForm = () => {
    // Use local state to prevent focus loss during typing
    const [localName, setLocalName] = useState(registerForm.name);
    const [localEmail, setLocalEmail] = useState(registerForm.email);
    const [localPassword, setLocalPassword] = useState(registerForm.password);
    const [localConfirmPassword, setLocalConfirmPassword] = useState(registerForm.confirmPassword);
    const [localShowPassword, setLocalShowPassword] = useState(registerForm.showPassword);

    // Update local state when registerForm changes - only on mount
    useEffect(() => {
      setLocalName(registerForm.name);
      setLocalEmail(registerForm.email);
      setLocalPassword(registerForm.password);
      setLocalConfirmPassword(registerForm.confirmPassword);
      setLocalShowPassword(registerForm.showPassword);
    }, []); // Empty dependency array - only run once on mount

    // Handle local changes
    const handleNameChange = (e) => {
      setLocalName(e.target.value);
      setRegisterForm({...registerForm, name: e.target.value});
    };

    const handleEmailChange = (e) => {
      setLocalEmail(e.target.value);
      setRegisterForm({...registerForm, email: e.target.value});
    };

    const handlePasswordChange = (e) => {
      setLocalPassword(e.target.value);
      setRegisterForm({...registerForm, password: e.target.value});
    };

    const handleConfirmPasswordChange = (e) => {
      setLocalConfirmPassword(e.target.value);
      setRegisterForm({...registerForm, confirmPassword: e.target.value});
    };

    const handleShowPasswordToggle = () => {
      setLocalShowPassword(!localShowPassword);
      setRegisterForm({...registerForm, showPassword: !localShowPassword});
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-400 to-red-600 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <Pizza className="mx-auto h-16 w-16 text-orange-500 mb-4" />
            <h1 className="text-3xl font-bold text-gray-800">Create Account</h1>
            <p className="text-gray-600">Join our pizza community</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  value={localName}
                  onChange={handleNameChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent input-focus"
                  placeholder="Enter your full name"
                  autoComplete="name"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="email"
                  value={localEmail}
                  onChange={handleEmailChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent input-focus"
                  placeholder="Enter your email"
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type={localShowPassword ? "text" : "password"}
                  value={localPassword}
                  onChange={handlePasswordChange}
                  className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent input-focus"
                  placeholder="Enter your password"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={handleShowPasswordToggle}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2"
                >
                  {localShowPassword ? <EyeOff className="h-5 w-5 text-gray-400" /> : <Eye className="h-5 w-5 text-gray-400" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="password"
                  value={localConfirmPassword}
                  onChange={handleConfirmPasswordChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent input-focus"
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                />
              </div>
            </div>

            <button
              onClick={handleRegister}
              className="w-full bg-orange-500 text-white py-3 rounded-lg hover:bg-orange-600 transition duration-200 flex items-center justify-center space-x-2 btn-primary"
            >
              <UserPlus className="h-5 w-5" />
              <span>Create Account</span>
            </button>
            
            <div className="text-center">
              <button
                onClick={() => setCurrentView('login')}
                className="text-orange-500 hover:text-orange-600 text-sm"
              >
                Already have an account? Sign in here
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Pizza Builder component
  const PizzaBuilder = () => (
    <div className="max-w-6xl mx-auto p-6">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">🍕 Build Your Perfect Pizza</h1>
        <p className="text-gray-600 text-lg">Customize every ingredient to create your dream pizza</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column - Pizza Builder */}
        <div className="space-y-6">
          {/* Pizza Base Selection */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
              <Pizza className="h-6 w-6 text-orange-500 mr-2" />
              Choose Your Base
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {pizzaBases.map((base) => (
                <button
                  key={base.id}
                  onClick={() => setCurrentPizza({...currentPizza, base})}
                  className={`p-4 rounded-lg border-2 transition-all hover:shadow-lg ${
                    currentPizza.base?.id === base.id
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 hover:border-orange-300'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <img 
                      src={base.imageUrl} 
                      alt={base.name}
                      className="w-16 h-16 rounded-lg object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'block';
                      }}
                    />
                    <span className="text-3xl" style={{display: 'none'}}>{base.image}</span>
                    <div className="flex-1 text-left">
                      <h3 className="font-semibold text-gray-800">{base.name}</h3>
                      <p className="text-sm text-gray-600">{base.description}</p>
                      <p className="text-lg font-bold text-orange-600">₹{base.price.toFixed(2)}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Sauce Selection */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
              <Package className="h-6 w-6 text-red-500 mr-2" />
              Pick Your Sauce
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {sauces.map((sauce) => (
                <button
                  key={sauce.id}
                  onClick={() => setCurrentPizza({...currentPizza, sauce})}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    currentPizza.sauce?.id === sauce.id
                      ? 'border-red-500 bg-red-50'
                      : 'border-gray-200 hover:border-red-300'
                  }`}
                >
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-800">{sauce.name}</h3>
                    <p className="text-sm text-gray-600">{sauce.description}</p>
                    <p className="text-lg font-bold text-red-600">₹{sauce.price.toFixed(2)}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Cheese Selection */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
              <Package className="h-6 w-6 text-yellow-500 mr-2" />
              Select Cheese
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {cheeses.map((cheese) => (
                <button
                  key={cheese.id}
                  onClick={() => setCurrentPizza({...currentPizza, cheese})}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    currentPizza.cheese?.id === cheese.id
                      ? 'border-yellow-500 bg-yellow-50'
                      : 'border-gray-200 hover:border-yellow-300'
                  }`}
                >
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-800">{cheese.name}</h3>
                    <p className="text-sm text-gray-600">{cheese.description}</p>
                    <p className="text-lg font-bold text-yellow-600">₹{cheese.price.toFixed(2)}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Vegetable Selection */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
              <Package className="h-6 w-6 text-green-500 mr-2" />
              Add Vegetables (Optional)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {vegetables.map((vegetable) => {
                const isSelected = currentPizza.vegetables.some(v => v.id === vegetable.id);
                return (
                  <button
                    key={vegetable.id}
                    onClick={() => {
                      if (isSelected) {
                        setCurrentPizza({
                          ...currentPizza,
                          vegetables: currentPizza.vegetables.filter(v => v.id !== vegetable.id)
                        });
                      } else {
                        setCurrentPizza({
                          ...currentPizza,
                          vegetables: [...currentPizza.vegetables, vegetable]
                        });
                      }
                    }}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      isSelected
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-200 hover:border-green-300'
                    }`}
                  >
                    <div className="text-left">
                      <h3 className="font-semibold text-gray-800">{vegetable.name}</h3>
                      <p className="text-sm text-gray-600">{vegetable.description}</p>
                      <p className="text-lg font-bold text-green-600">₹{vegetable.price.toFixed(2)}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Meat Toppings Selection */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
              <Package className="h-6 w-6 text-red-600 mr-2" />
              Add Meat Toppings (Optional)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {meats.map((meat) => {
                const isSelected = currentPizza.meats.some(m => m.id === meat.id);
                return (
                  <button
                    key={meat.id}
                    onClick={() => {
                      if (isSelected) {
                        setCurrentPizza({
                          ...currentPizza,
                          meats: currentPizza.meats.filter(m => m.id !== meat.id)
                        });
                      } else {
                        setCurrentPizza({
                          ...currentPizza,
                          meats: [...currentPizza.meats, meat]
                        });
                      }
                    }}
                    className={`p-4 rounded-lg border-2 transition-all hover:shadow-lg ${
                      isSelected
                        ? 'border-red-600 bg-red-50'
                        : 'border-gray-200 hover:border-red-300'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <img 
                        src={meat.imageUrl} 
                        alt={meat.name}
                        className="w-16 h-16 rounded-lg object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'block';
                        }}
                      />
                      <span className="text-3xl" style={{display: 'none'}}>{meat.image}</span>
                      <div className="flex-1 text-left">
                        <h3 className="font-semibold text-gray-800">{meat.name}</h3>
                        <p className="text-sm text-gray-600">{meat.description}</p>
                        <p className="text-lg font-bold text-red-600">₹{meat.price.toFixed(2)}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Special Toppings Selection */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
              <Package className="h-6 w-6 text-purple-600 mr-2" />
              Special Toppings (Optional)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {specialToppings.map((topping) => {
                const isSelected = currentPizza.specialToppings.some(t => t.id === topping.id);
                return (
                  <button
                    key={topping.id}
                    onClick={() => {
                      if (isSelected) {
                        setCurrentPizza({
                          ...currentPizza,
                          specialToppings: currentPizza.specialToppings.filter(t => t.id !== topping.id)
                        });
                      } else {
                        setCurrentPizza({
                          ...currentPizza,
                          specialToppings: [...currentPizza.specialToppings, topping]
                        });
                      }
                    }}
                    className={`p-4 rounded-lg border-2 transition-all hover:shadow-lg ${
                      isSelected
                        ? 'border-purple-600 bg-purple-50'
                        : 'border-gray-200 hover:border-purple-300'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <img 
                        src={topping.imageUrl} 
                        alt={topping.name}
                        className="w-16 h-16 rounded-lg object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'block';
                        }}
                      />
                      <span className="text-3xl" style={{display: 'none'}}>{topping.image}</span>
                      <div className="flex-1 text-left">
                        <h3 className="font-semibold text-gray-800">{topping.name}</h3>
                        <p className="text-sm text-gray-600">{topping.description}</p>
                        <p className="text-lg font-bold text-purple-600">₹{topping.price.toFixed(2)}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column - Pizza Preview & Add to Cart */}
        <div className="space-y-6">
          {/* Pizza Preview */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Your Pizza Preview</h2>
            
            {currentPizza.base ? (
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-800 mb-2">Selected Ingredients:</h3>
                  <ul className="space-y-2">
                    {currentPizza.base && (
                      <li className="flex justify-between items-center">
                        <span className="text-gray-700">{currentPizza.base.name}</span>
                        <span className="font-semibold text-orange-600">₹{currentPizza.base.price.toFixed(2)}</span>
                      </li>
                    )}
                    {currentPizza.sauce && (
                      <li className="flex justify-between items-center">
                        <span className="text-gray-700">{currentPizza.sauce.name}</span>
                        <span className="font-semibold text-red-600">₹{currentPizza.sauce.price.toFixed(2)}</span>
                      </li>
                    )}
                    {currentPizza.cheese && (
                      <li className="flex justify-between items-center">
                        <span className="text-gray-700">{currentPizza.cheese.name}</span>
                        <span className="font-semibold text-yellow-600">₹{currentPizza.cheese.price.toFixed(2)}</span>
                      </li>
                    )}
                    {currentPizza.vegetables.map((veg) => (
                      <li key={veg.id} className="flex justify-between items-center">
                        <span className="text-gray-700">{veg.name}</span>
                        <span className="font-semibold text-green-600">₹{veg.price.toFixed(2)}</span>
                      </li>
                    ))}
                    {currentPizza.meats.map((meat) => (
                      <li key={meat.id} className="flex justify-between items-center">
                        <span className="text-gray-700">{meat.name}</span>
                        <span className="font-semibold text-red-600">₹{meat.price.toFixed(2)}</span>
                      </li>
                    ))}
                    {currentPizza.specialToppings.map((topping) => (
                      <li key={topping.id} className="flex justify-between items-center">
                        <span className="text-gray-700">{topping.name}</span>
                        <span className="font-semibold text-purple-600">₹{topping.price.toFixed(2)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="bg-orange-50 rounded-lg p-4">
                  <div className="flex justify-between items-center text-xl font-bold text-orange-800">
                    <span>Total Price:</span>
                    <span>₹{currentPizza.totalPrice.toFixed(2)}</span>
                  </div>
                </div>
                
                <button
                  onClick={addToCart}
                  className="w-full bg-orange-500 text-white py-3 rounded-lg hover:bg-orange-600 transition duration-200 flex items-center justify-center space-x-2 text-lg font-semibold"
                >
                  <Plus className="h-6 w-6" />
                  <span>Add to Cart</span>
                </button>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Pizza className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <p>Start building your pizza by selecting ingredients!</p>
              </div>
            )}
          </div>

          {/* Quick Tips */}
          <div className="bg-blue-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-blue-800 mb-3">💡 Quick Tips</h3>
            <ul className="text-blue-700 space-y-2 text-sm">
              <li>• Base, sauce, and cheese are required</li>
              <li>• Vegetables, meats, and special toppings are optional!</li>
              <li>• Prices update in real-time as you build</li>
              <li>• You can add multiple pizzas to your cart</li>
              <li>• Mix and match to create your perfect pizza!</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );

  // Cart component
  const Cart = () => (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">🛒 Your Shopping Cart</h1>
        <p className="text-gray-600 text-lg">Review your custom pizzas before checkout</p>
      </div>

      {cart.length === 0 ? (
        <div className="text-center py-12">
          <ShoppingCart className="h-24 w-24 mx-auto mb-6 text-gray-300" />
          <h2 className="text-2xl font-semibold text-gray-600 mb-4">Your cart is empty</h2>
          <p className="text-gray-500 mb-6">Start building delicious pizzas to add them here!</p>
          <button
            onClick={() => setCurrentView('pizza-builder')}
            className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition duration-200 flex items-center space-x-2 mx-auto"
          >
            <Pizza className="h-5 w-5" />
            <span>Build Pizza</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Cart Items */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-800">Cart Items ({cart.length})</h2>
            </div>
            
            <div className="divide-y divide-gray-200">
              {cart.map((item, index) => (
                <div key={item.id} className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-800 mb-2">{item.name}</h3>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-600">
                        <div>
                          <p><span className="font-medium">Base:</span> {item.base.name}</p>
                          <p><span className="font-medium">Sauce:</span> {item.sauce.name}</p>
                          <p><span className="font-medium">Cheese:</span> {item.cheese.name}</p>
                        </div>
                        <div>
                          <p><span className="font-medium">Vegetables:</span></p>
                          {item.vegetables.length > 0 ? (
                            <ul className="list-disc list-inside ml-2">
                              {item.vegetables.map(veg => (
                                <li key={veg.id}>{veg.name}</li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-gray-400 italic">None selected</p>
                          )}
                          <p><span className="font-medium">Meats:</span></p>
                          {item.meats && item.meats.length > 0 ? (
                            <ul className="list-disc list-inside ml-2">
                              {item.meats.map(meat => (
                                <li key={meat.id}>{meat.name}</li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-gray-400 italic">None selected</p>
                          )}
                          <p><span className="font-medium">Special Toppings:</span></p>
                          {item.specialToppings && item.specialToppings.length > 0 ? (
                            <ul className="list-disc list-inside ml-2">
                              {item.specialToppings.map(topping => (
                                <li key={topping.id}>{topping.name}</li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-gray-400 italic">None selected</p>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right ml-4">
                      <p className="text-2xl font-bold text-orange-600 mb-2">
                        ₹{item.totalPrice.toFixed(2)}
                      </p>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition duration-200 flex items-center space-x-1 text-sm"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cart Summary */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center text-lg">
                <span className="font-medium text-gray-700">Subtotal:</span>
                <span className="font-semibold text-gray-800">
                  ₹{cart.reduce((sum, item) => sum + item.totalPrice, 0).toFixed(2)}
                </span>
              </div>
              
              <div className="flex justify-between items-center text-lg">
                <span className="font-medium text-gray-700">Tax (5%):</span>
                <span className="font-semibold text-gray-800">
                  ₹{(cart.reduce((sum, item) => sum + item.totalPrice, 0) * 0.05).toFixed(2)}
                </span>
              </div>
              
              <div className="flex justify-between items-center text-lg">
                <span className="font-medium text-gray-700">Shipping:</span>
                <span className="font-semibold text-gray-800">
                  {cart.reduce((sum, item) => sum + item.totalPrice, 0) > 100 ? 'FREE' : '₹50.00'}
                </span>
              </div>
              
              <hr className="border-gray-300" />
              
              <div className="flex justify-between items-center text-2xl font-bold text-orange-600">
                <span>Total:</span>
                <span>
                  ₹{(cart.reduce((sum, item) => sum + item.totalPrice, 0) * 1.05 + 
                    (cart.reduce((sum, item) => sum + item.totalPrice, 0) > 100 ? 0 : 50)).toFixed(2)}
                </span>
              </div>
            </div>
            
            <div className="mt-6 space-y-3">
              <button
                onClick={handleCheckout}
                disabled={isProcessingPayment}
                className={`w-full py-4 rounded-lg transition duration-200 flex items-center justify-center space-x-2 text-lg font-semibold ${
                  isProcessingPayment 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-orange-500 hover:bg-orange-600'
                } text-white`}
              >
                <CreditCard className="h-6 w-6" />
                <span>{isProcessingPayment ? 'Processing Payment...' : 'Proceed to Checkout'}</span>
              </button>
              
              <button
                onClick={() => setCurrentView('pizza-builder')}
                className="w-full bg-gray-500 text-white py-3 rounded-lg hover:bg-gray-600 transition duration-200 flex items-center justify-center space-x-2"
              >
                <Plus className="h-5 w-5" />
                <span>Add More Pizzas</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // Admin Dashboard component
  const AdminDashboard = () => (
    <div className="max-w-7xl mx-auto p-6">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">👑 Admin Dashboard</h1>
        <p className="text-gray-600 text-lg">Manage orders, inventory, and business operations</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              <Users className="h-8 w-8" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-2xl font-semibold text-gray-900">{users.filter(u => u.role === 'user').length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100 text-green-600">
              <Package className="h-8 w-8" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Orders</p>
              <p className="text-2xl font-semibold text-gray-900">{orders.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-yellow-100 text-yellow-600">
              <Clock className="h-8 w-8" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending Orders</p>
              <p className="text-2xl font-semibold text-gray-900">
                {orders.filter(o => o.status === 'Processing').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-purple-100 text-purple-600">
              <BarChart3 className="h-8 w-8" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-semibold text-gray-900">
                ₹{orders.reduce((sum, order) => sum + order.totalAmount, 0).toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Orders Management */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden mb-8">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Order Management</h2>
        </div>
        
        {orders.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <Package className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <p>No orders yet. Orders will appear here when customers place them.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Order ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Items
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      #{order.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {order.user}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {order.items.length} pizza(s)
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                      ₹{order.totalAmount.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                        {getStatusText(order.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {order.createdAt}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        className="border border-gray-300 rounded px-2 py-1 text-sm"
                      >
                        <option value="Processing">Processing</option>
                        <option value="Order Received">Order Received</option>
                        <option value="In Kitchen">In Kitchen</option>
                        <option value="Out for Delivery">Out for Delivery</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

             {/* Razorpay Status Check */}
       <div className="bg-white rounded-lg shadow-md overflow-hidden mb-8">
         <div className="p-6 border-b border-gray-200">
           <h2 className="text-xl font-semibold text-gray-800">Payment Gateway Status</h2>
         </div>
         <div className="p-6 space-y-4">
           <div>
             <button
               onClick={checkRazorpayStatus}
               className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition duration-200 mr-4"
             >
               Check Razorpay Status
             </button>
             <button
               onClick={testRazorpay}
               className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition duration-200"
             >
               Test Payment (₹1)
             </button>
           </div>
           <p className="text-sm text-gray-600">
             Use these buttons to debug Razorpay integration. Check console for detailed logs.
           </p>
         </div>
       </div>

       {/* Inventory Overview */}
       <div className="bg-white rounded-lg shadow-md overflow-hidden">
         <div className="p-6 border-b border-gray-200">
           <h2 className="text-xl font-semibold text-gray-800">Inventory Overview</h2>
         </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="p-4 rounded-lg bg-orange-50">
                <Pizza className="h-8 w-8 mx-auto mb-2 text-orange-600" />
                <h3 className="font-semibold text-gray-800">Pizza Bases</h3>
                <p className="text-2xl font-bold text-orange-600">{pizzaBases.length}</p>
                <p className="text-sm text-gray-600">Available options</p>
              </div>
            </div>
            
            <div className="text-center">
              <div className="p-4 rounded-lg bg-red-50">
                <Package className="h-8 w-8 mx-auto mb-2 text-red-600" />
                <h3 className="font-semibold text-gray-800">Sauces</h3>
                <p className="text-2xl font-bold text-red-600">{sauces.length}</p>
                <p className="text-sm text-gray-600">Available options</p>
              </div>
            </div>
            
            <div className="text-center">
              <div className="p-4 rounded-lg bg-yellow-50">
                <Package className="h-8 w-8 mx-auto mb-2 text-yellow-600" />
                <h3 className="font-semibold text-gray-800">Cheeses</h3>
                <p className="text-2xl font-bold text-yellow-600">{cheeses.length}</p>
                <p className="text-sm text-gray-600">Available options</p>
              </div>
            </div>
            
            <div className="text-center">
              <div className="p-4 rounded-lg bg-green-50">
                <Package className="h-8 w-8 mx-auto mb-2 text-green-600" />
                <h3 className="font-semibold text-gray-800">Vegetables</h3>
                <p className="text-2xl font-bold text-green-600">{vegetables.length}</p>
                <p className="text-sm text-gray-600">Available options</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // User Dashboard component
  const UserDashboard = () => (
    <div className="max-w-7xl mx-auto p-6">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">👤 User Dashboard</h1>
        <p className="text-gray-600 text-lg">Track your orders and manage your account</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <button
          onClick={() => setCurrentView('pizza-builder')}
          className="bg-orange-500 text-white p-6 rounded-lg hover:bg-orange-600 transition duration-200 flex flex-col items-center space-y-3"
        >
          <Pizza className="h-12 w-12" />
          <span className="text-lg font-semibold">Build New Pizza</span>
          <span className="text-sm opacity-90">Create your custom pizza</span>
        </button>

        <button
          onClick={() => setCurrentView('cart')}
          className="bg-blue-500 text-white p-6 rounded-lg hover:bg-blue-600 transition duration-200 flex flex-col items-center space-y-3"
        >
          <ShoppingCart className="h-12 w-12" />
          <span className="text-lg font-semibold">View Cart</span>
          <span className="text-sm opacity-90">{cart.length} item(s) in cart</span>
        </button>

        <div className="bg-green-500 text-white p-6 rounded-lg flex flex-col items-center space-y-3">
          <Package className="h-12 w-12" />
          <span className="text-lg font-semibold">Order History</span>
          <span className="text-sm opacity-90">{orders.filter(o => o.user === currentUser.name).length} order(s)</span>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden mb-8">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Recent Orders</h2>
        </div>
        
        {orders.filter(o => o.user === currentUser.name).length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <Package className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <p>No orders yet. Start building pizzas to place your first order!</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {orders
              .filter(o => o.user === currentUser.name)
              .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
              .map((order) => (
                <div key={order.id} className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800">
                        Order #{order.id}
                      </h3>
                      <p className="text-sm text-gray-600">
                        Placed on {order.createdAt}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-orange-600">
                        ₹{order.totalAmount.toFixed(2)}
                      </p>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                        {getStatusText(order.status)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-4 mb-4">
                    <h4 className="font-medium text-gray-800 mb-2">Order Items:</h4>
                    <div className="space-y-2">
                      {order.items.map((item, index) => (
                        <div key={index} className="flex justify-between items-center text-sm">
                          <span className="text-gray-700">{item.name}</span>
                          <span className="font-medium text-gray-800">₹{item.totalPrice.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <Package className="h-4 w-4" />
                      <span>{order.items.length} pizza(s)</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock className="h-4 w-4" />
                      <span>{order.createdAt}</span>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Account Information */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Account Information</h2>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-medium text-gray-800 mb-4">Personal Details</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <p className="text-gray-900">{currentUser.name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <p className="text-gray-900">{currentUser.email}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Role</label>
                  <p className="text-gray-900 capitalize">{currentUser.role}</p>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-medium text-gray-800 mb-4">Account Stats</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-700">Total Orders:</span>
                  <span className="font-medium text-gray-900">
                    {orders.filter(o => o.user === currentUser.name).length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-700">Total Spent:</span>
                  <span className="font-medium text-gray-900">
                    ₹{orders
                      .filter(o => o.user === currentUser.name)
                      .reduce((sum, order) => sum + order.totalAmount, 0)
                      .toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-700">Member Since:</span>
                  <span className="font-medium text-gray-900">Today</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Navigation wrapper component
  const NavigationWrapper = () => (
    <Navigation
      currentUser={currentUser}
      cartCount={cart.length}
      onNavigate={setCurrentView}
      onLogout={handleLogout}
    />
  );

  // Main App Render
  if (currentView === 'login') {
    return <LoginForm />;
  }
  
  if (currentView === 'register') {
    return <RegisterForm />;
  }

  if (!currentUser) {
    return <LoginForm />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <NavigationWrapper />
      
      <main>
        {currentView === 'dashboard' && (
          currentUser.role === 'admin' ? <AdminDashboard /> : <UserDashboard />
        )}
        {currentView === 'pizza-builder' && <PizzaBuilder />}
        {currentView === 'cart' && <Cart />}
        {currentView === 'admin-dashboard' && <AdminDashboard />}
        {currentView === 'user-dashboard' && <UserDashboard />}
      </main>
    </div>
  );
};

export default PizzaDeliveryApp; 