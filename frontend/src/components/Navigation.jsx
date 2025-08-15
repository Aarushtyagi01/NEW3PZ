import React from 'react';
import { Pizza, Home, ShoppingCart, BarChart3, User } from 'lucide-react';

const Navigation = ({ currentUser, cartCount, onNavigate, onLogout }) => {
  return (
    <nav className="backdrop-blur bg-white/80 border-b border-orange-100 sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 mr-3">
              <Pizza className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-orange-600 to-red-600">Pizza Delivery</span>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-4">
            <button
              onClick={() => onNavigate('dashboard')}
              className="text-gray-700 hover:text-orange-600 px-3 py-2 rounded-md text-sm font-medium flex items-center space-x-1 hover:bg-orange-50"
            >
              <Home className="h-4 w-4" />
              <span>Home</span>
            </button>

            <button
              onClick={() => onNavigate('pizza-builder')}
              className="text-gray-700 hover:text-orange-600 px-3 py-2 rounded-md text-sm font-medium flex items-center space-x-1 hover:bg-orange-50"
            >
              <Pizza className="h-4 w-4" />
              <span>Build</span>
            </button>

            <button
              onClick={() => onNavigate('cart')}
              className="relative text-gray-700 hover:text-orange-600 px-3 py-2 rounded-md text-sm font-medium flex items-center space-x-1 hover:bg-orange-50"
            >
              <ShoppingCart className="h-4 w-4" />
              <span>Cart</span>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-2 bg-orange-500 text-white text-[10px] rounded-full h-5 w-5 flex items-center justify-center shadow">
                  {cartCount}
                </span>
              )}
            </button>

            {currentUser?.role === 'admin' && (
              <button
                onClick={() => onNavigate('admin-dashboard')}
                className="text-gray-700 hover:text-orange-600 px-3 py-2 rounded-md text-sm font-medium flex items-center space-x-1 hover:bg-orange-50"
              >
                <BarChart3 className="h-4 w-4" />
                <span>Admin</span>
              </button>
            )}

            <div className="h-6 w-px bg-gray-200" />
            <span className="hidden sm:block text-gray-700">Welcome, {currentUser?.name}</span>
            <button
              onClick={onLogout}
              className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-3 py-2 rounded-lg hover:shadow-md transition flex items-center space-x-1"
            >
              <User className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;

