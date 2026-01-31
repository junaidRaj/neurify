import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Brain, User, Gamepad2, Timer, BarChart3, Menu, X, LogOut, Home } from 'lucide-react';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
    setIsMenuOpen(false);
  };

  const getUserIcon = () => {
    if (!user) return <User className="h-5 w-5" />;
    
    const roleIcons = {
      student: '🎓',
      professional: '💼',
      general: '👤'
    };
    
    return (
      <div className="flex items-center space-x-2">
        <span>{roleIcons[user.role] || '👤'}</span>
        <span className="hidden md:inline">{user.name}</span>
      </div>
    );
  };

  return (
    <nav className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <Brain className="h-8 w-8" />
            <h1 className="text-2xl font-bold">NEURIFY</h1>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="flex items-center space-x-2 hover:text-blue-200">
              <Home className="h-5 w-5" />
              <span>Home</span>
            </Link>
            
            {user ? (
              <>
                <Link to="/dashboard" className="flex items-center space-x-2 hover:text-blue-200">
                  <BarChart3 className="h-5 w-5" />
                  <span>Dashboard</span>
                </Link>
                <Link to="/games" className="flex items-center space-x-2 hover:text-blue-200">
                  <Gamepad2 className="h-5 w-5" />
                  <span>Games</span>
                </Link>
                <Link to="/timer" className="flex items-center space-x-2 hover:text-blue-200">
                  <Timer className="h-5 w-5" />
                  <span>Timer</span>
                </Link>
                <Link to="/profile" className="flex items-center space-x-2 hover:text-blue-200">
                  <User className="h-5 w-5" />
                  <span>Profile</span>
                </Link>
                                
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2 bg-white/10 px-3 py-1 rounded-lg">
                    {getUserIcon()}
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-2 hover:text-blue-200"
                  >
                    <LogOut className="h-5 w-5" />
                    <span>Logout</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="flex items-center space-x-2 hover:text-blue-200">
                  <User className="h-5 w-5" />
                  <span>Login</span>
                </Link>
                <Link to="/signup" className="bg-white text-blue-600 px-4 py-2 rounded-lg font-semibold hover:bg-blue-50">
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden mt-4 pb-4 space-y-4">
            <Link to="/" className="block py-2 hover:text-blue-200" onClick={() => setIsMenuOpen(false)}>
              Home
            </Link>
            
            {user ? (
              <>
                <Link to="/dashboard" className="block py-2 hover:text-blue-200" onClick={() => setIsMenuOpen(false)}>
                  Dashboard
                </Link>
                <Link to="/games" className="block py-2 hover:text-blue-200" onClick={() => setIsMenuOpen(false)}>
                  Games
                </Link>
                <Link to="/timer" className="block py-2 hover:text-blue-200" onClick={() => setIsMenuOpen(false)}>
                  Timer
                </Link>
                
                <div className="pt-4 border-t border-white/20 space-y-2">
                  <div className="py-2 text-blue-200">
                    {getUserIcon()}
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left py-2 hover:text-blue-200"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="pt-4 border-t border-white/20 space-y-2">
                <Link to="/login" className="block py-2" onClick={() => setIsMenuOpen(false)}>
                  Login
                </Link>
                <Link to="/signup" className="block bg-white text-blue-600 py-2 rounded-lg font-semibold text-center" onClick={() => setIsMenuOpen(false)}>
                  Get Started
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;