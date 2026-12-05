import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ShoppingCart, Heart, Package, ShieldCheck, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-extrabold text-xl text-indigo-600">
          <ShoppingBag className="w-6 h-6" />
          <span>ShopSphere</span>
        </Link>

        <div className="flex items-center gap-5 text-sm font-medium">
          <Link to="/products" className="text-slate-600 hover:text-indigo-600">
            Store
          </Link>

          {user ? (
            <>
              <Link to="/wishlist" className="flex items-center gap-1 text-slate-600 hover:text-indigo-600">
                <Heart className="w-4 h-4" /> Wishlist
              </Link>
              <Link to="/cart" className="flex items-center gap-1 text-slate-600 hover:text-indigo-600">
                <ShoppingCart className="w-4 h-4" /> Cart
              </Link>
              <Link to="/orders" className="flex items-center gap-1 text-slate-600 hover:text-indigo-600">
                <Package className="w-4 h-4" /> My Orders
              </Link>
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="flex items-center gap-1 bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg font-semibold"
                >
                  <ShieldCheck className="w-4 h-4" /> Admin
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 text-red-600 hover:text-red-700"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-slate-600 hover:text-indigo-600">
                Login
              </Link>
              <Link
                to="/register"
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
