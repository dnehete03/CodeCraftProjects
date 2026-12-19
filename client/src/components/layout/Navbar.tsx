import { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Search, Bell, ShoppingCart, Heart, UserCircle, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { useWishlist } from '../../contexts/WishlistContext';
import { NavbarSearchOverlay } from '../search/NavbarSearchOverlay';
import { NavbarStructuralBg } from './NavbarStructuralBg';

const NAV_LINKS = [
  { label: 'Projects', path: '/projects' },
  { label: 'Categories', path: '/categories' },
  { label: 'AI Finder', path: '/ai-project-finder' },
  { label: 'Pricing', path: '/pricing' },
  { label: 'Blog', path: '/blogs' },
  { label: 'About', path: '/about' },
  { label: 'Contact', path: '/contact' },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, logout, checkAuth } = useAuth();
  const location = useLocation();
  const { cartCount } = useCart();
  const { wishlist } = useWishlist();

  const isAdmin = isAuthenticated && user && user.role !== 'Student';
  const isStudent = isAuthenticated && user?.role === 'Student';
  const isGuest = !isAuthenticated || !user;

  const wishlistItemsCount = wishlist?.projects?.length || 0;
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const initials = user?.fullName?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';

  useEffect(() => {
    checkAuth();
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => document.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  useEffect(() => { checkAuth(); }, [location.pathname]);

  useEffect(() => {
    if (!isProfileOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isProfileOpen]);

  useEffect(() => { setIsMobileMenuOpen(false); }, [location.pathname]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 w-full ${isScrolled
          ? 'py-2.5 bg-cc-surface/95 backdrop-blur-md border-b border-cc-border shadow-[0_1px_3px_rgba(0,0,0,0.04)]'
          : 'py-3.5 bg-cc-bg/85 backdrop-blur-sm border-b border-transparent'
        }`}
    >
      {/* ── Interactive Structural Background Layer ── */}
      <NavbarStructuralBg isScrolled={isScrolled} />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-6">

          {/* Logo */}
          <Link
            to={isAdmin ? '/admin/dashboard' : isStudent ? '/student/dashboard' : '/'}
            className="flex items-center gap-2 group shrink-0"
          >
            <span className="text-xl font-serif font-semibold tracking-tight text-cc-primary">
              Code<span className="text-cc-accent">Craft</span>
            </span>
          </Link>

          {/* ═══ GUEST NAV ═══ */}
          {isGuest && (
            <>
              <nav className="hidden lg:flex items-center gap-1">
                {NAV_LINKS.map((link) => (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    className={({ isActive }) =>
                      `px-3 py-1.5 text-[13px] font-medium rounded-md transition-colors ${isActive
                        ? 'text-cc-accent bg-cc-accent/[0.06]'
                        : 'text-cc-muted hover:text-cc-primary'
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}
              </nav>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setIsSearchOpen(true)}
                  className="p-2 rounded-md text-cc-muted hover:text-cc-primary hover:bg-cc-primary/[0.04] transition-colors"
                  aria-label="Search Projects"
                  title="Search (Ctrl+K)"
                >
                  <Search className="w-[18px] h-[18px]" />
                </button>

                <Link
                  to="/student/login"
                  className="hidden sm:inline-flex btn-primary text-[13px] px-4 py-2"
                >
                  Sign In
                </Link>

                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="p-2 rounded-md text-cc-muted hover:text-cc-primary lg:hidden"
                  aria-label="Toggle Menu"
                >
                  {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>
            </>
          )}

          {/* ═══ STUDENT NAV ═══ */}
          {isStudent && (
            <div className="flex items-center gap-1 ml-auto">
              <button
                onClick={() => setIsSearchOpen(true)}
                className="p-2 rounded-md text-cc-muted hover:text-cc-primary hover:bg-cc-primary/[0.04] transition-colors"
                aria-label="Search"
                title="Search (Ctrl+K)"
              >
                <Search className="w-[18px] h-[18px]" />
              </button>

              <Link to="/student/wishlist" aria-label="Wishlist" className="relative p-2 text-cc-muted hover:text-cc-primary hover:bg-cc-primary/[0.04] rounded-md transition-colors">
                <Heart className="w-[18px] h-[18px]" />
                {wishlistItemsCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-cc-accent text-[10px] text-white font-bold">{wishlistItemsCount}</span>
                )}
              </Link>

              <Link to="/student/cart" aria-label="Cart" className="relative p-2 text-cc-muted hover:text-cc-primary hover:bg-cc-primary/[0.04] rounded-md transition-colors">
                <ShoppingCart className="w-[18px] h-[18px]" />
                {cartCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-cc-accent text-[10px] text-white font-bold">{cartCount}</span>
                )}
              </Link>

              <Link to="/student/notifications" aria-label="Notifications" className="relative p-2 text-cc-muted hover:text-cc-primary hover:bg-cc-primary/[0.04] rounded-md transition-colors">
                <Bell className="w-[18px] h-[18px]" />
              </Link>

              {/* Profile Dropdown */}
              <div className="relative ml-1" ref={profileRef}>
                <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center gap-2 p-0.5 focus:outline-none">
                  {user?.avatar ? (
                    <img src={user.avatar} alt={user.fullName} className="w-8 h-8 rounded-full object-cover border border-cc-border" />
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cc-primary text-white text-xs font-semibold">{initials}</div>
                  )}
                </button>

                <AnimatePresence>
                  {isProfileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-52 rounded-lg bg-cc-surface shadow-lg border border-cc-border py-1.5 z-50"
                    >
                      <div className="px-3.5 py-2 border-b border-cc-border">
                        <p className="text-sm font-medium text-cc-primary truncate">{user?.fullName}</p>
                        <p className="text-xs text-cc-muted truncate">{user?.email}</p>
                      </div>
                      <Link to="/student/dashboard" onClick={() => setIsProfileOpen(false)} className="flex items-center gap-2 px-3.5 py-2 text-sm text-cc-text-secondary hover:bg-cc-primary/[0.04] transition-colors">
                        <UserCircle className="w-4 h-4 text-cc-muted" /> Dashboard
                      </Link>
                      <Link to="/student/profile" onClick={() => setIsProfileOpen(false)} className="flex items-center gap-2 px-3.5 py-2 text-sm text-cc-text-secondary hover:bg-cc-primary/[0.04] transition-colors">
                        <Settings className="w-4 h-4 text-cc-muted" /> Profile
                      </Link>
                      <div className="h-px bg-cc-border my-1" />
                      <button onClick={logout} className="w-full flex items-center gap-2 px-3.5 py-2 text-sm text-cc-error hover:bg-cc-error/[0.04] transition-colors text-left">
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 rounded-md text-cc-muted hover:text-cc-primary lg:hidden ml-1"
                aria-label="Toggle Menu"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          )}

          {/* ═══ ADMIN NAV ═══ */}
          {isAdmin && (
            <div className="flex items-center gap-1 ml-auto">
              <div className="relative ml-1" ref={profileRef}>
                <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center gap-2 p-0.5 focus:outline-none">
                  {user?.avatar ? (
                    <img src={user.avatar} alt={user.fullName} className="w-8 h-8 rounded-full object-cover border border-cc-border" />
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cc-primary text-white text-xs font-semibold">{initials}</div>
                  )}
                </button>

                <AnimatePresence>
                  {isProfileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-52 rounded-lg bg-cc-surface shadow-lg border border-cc-border py-1.5 z-50"
                    >
                      <div className="px-3.5 py-2 border-b border-cc-border">
                        <p className="text-sm font-medium text-cc-primary truncate">{user?.fullName}</p>
                        <p className="text-xs text-cc-accent font-medium">{user?.role}</p>
                      </div>
                      <Link to="/admin/dashboard" onClick={() => setIsProfileOpen(false)} className="flex items-center gap-2 px-3.5 py-2 text-sm text-cc-text-secondary hover:bg-cc-primary/[0.04] transition-colors">
                        <UserCircle className="w-4 h-4 text-cc-muted" /> Dashboard
                      </Link>
                      <Link to="/admin/settings" onClick={() => setIsProfileOpen(false)} className="flex items-center gap-2 px-3.5 py-2 text-sm text-cc-text-secondary hover:bg-cc-primary/[0.04] transition-colors">
                        <Settings className="w-4 h-4 text-cc-muted" /> Settings
                      </Link>
                      <div className="h-px bg-cc-border my-1" />
                      <button onClick={logout} className="w-full flex items-center gap-2 px-3.5 py-2 text-sm text-cc-error hover:bg-cc-error/[0.04] transition-colors text-left">
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ═══ MOBILE MENU ═══ */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="relative z-20 lg:hidden bg-cc-surface border-b border-cc-border overflow-hidden"
          >
            <div className="px-4 pt-2 pb-4 flex flex-col gap-1">
              {/* Mobile Search */}
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setTimeout(() => setIsSearchOpen(true), 150);
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 bg-cc-bg border border-cc-border rounded-lg text-sm text-cc-muted text-left mb-2"
              >
                <Search className="w-4 h-4" />
                <span>Search projects...</span>
              </button>

              {/* Guest Links */}
              {isGuest && (
                <>
                  {NAV_LINKS.map((link) => (
                    <NavLink
                      key={link.path}
                      to={link.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive
                          ? 'bg-cc-accent/[0.06] text-cc-accent'
                          : 'text-cc-text-secondary hover:bg-cc-primary/[0.03]'
                        }`
                      }
                    >
                      {link.label}
                    </NavLink>
                  ))}
                  <div className="pt-2 border-t border-cc-border mt-1">
                    <Link
                      to="/student/login"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="w-full btn-primary py-2.5 text-sm justify-center"
                    >
                      Sign In
                    </Link>
                  </div>
                </>
              )}

              {/* Student Mobile Links */}
              {isStudent && (
                <div className="flex flex-col gap-0.5 pt-1 border-t border-cc-border">
                  <Link to="/student/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="px-3 py-2 rounded-md text-sm text-cc-text-secondary hover:bg-cc-primary/[0.03]">Dashboard</Link>
                  <Link to="/student/purchases" onClick={() => setIsMobileMenuOpen(false)} className="px-3 py-2 rounded-md text-sm text-cc-text-secondary hover:bg-cc-primary/[0.03]">Purchases</Link>
                  <Link to="/student/profile" onClick={() => setIsMobileMenuOpen(false)} className="px-3 py-2 rounded-md text-sm text-cc-text-secondary hover:bg-cc-primary/[0.03]">Profile</Link>
                  <button onClick={() => { setIsMobileMenuOpen(false); logout(); }} className="w-full text-left px-3 py-2 rounded-md text-sm text-cc-error hover:bg-cc-error/[0.04]">Sign Out</button>
                </div>
              )}

              {/* Admin Mobile Links */}
              {isAdmin && (
                <div className="flex flex-col gap-0.5 pt-1 border-t border-cc-border">
                  <Link to="/admin/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="px-3 py-2 rounded-md text-sm text-cc-text-secondary hover:bg-cc-primary/[0.03]">Admin Dashboard</Link>
                  <button onClick={() => { setIsMobileMenuOpen(false); logout(); }} className="w-full text-left px-3 py-2 rounded-md text-sm text-cc-error hover:bg-cc-error/[0.04]">Sign Out</button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search Overlay */}
      <NavbarSearchOverlay
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        searchBasePath={isStudent ? '/student/projects' : '/search'}
      />
    </header>
  );
}
