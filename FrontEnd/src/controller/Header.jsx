import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  FiChevronDown,
  FiCompass,
  FiGrid,
  FiHome,
  FiLogOut,
  FiMenu,
  FiPackage,
  FiPlusCircle,
  FiSettings,
  FiShoppingBag,
  FiShoppingCart,
  FiUser,
  FiUserPlus,
  FiUsers,
  FiX,
} from 'react-icons/fi';

const readAuthSnapshot = () => ({
  token: localStorage.getItem('token'),
  role: localStorage.getItem('role'),
  email: localStorage.getItem('email'),
});

const formatDisplayName = (email) => {
  if (!email) {
    return 'Account';
  }

  return email
    .split('@')[0]
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const accountMenuRef = useRef(null);
  const cartCount = useSelector((state) => state.notification?.notification?.count || 0);

  const [auth, setAuth] = useState(readAuthSnapshot);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const closeMenus = useCallback(() => {
    setIsMobileMenuOpen(false);
    setIsUserMenuOpen(false);
  }, []);

  useEffect(() => {
    const syncAuthState = () => setAuth(readAuthSnapshot());

    window.addEventListener('storage', syncAuthState);
    window.addEventListener('authchange', syncAuthState);

    return () => {
      window.removeEventListener('storage', syncAuthState);
      window.removeEventListener('authchange', syncAuthState);
    };
  }, []);

  useEffect(() => {
    closeMenus();
  }, [closeMenus, location.hash, location.pathname]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 18);

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return undefined;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const { token, role, email } = auth;
  const isLoggedIn = Boolean(token);
  const isAdmin = isLoggedIn && role === 'admin';
  const isCustomer = isLoggedIn && role === 'customer';

  const displayName = useMemo(() => formatDisplayName(email), [email]);
  const initials = useMemo(() => displayName.charAt(0).toUpperCase(), [displayName]);

  const brandHome = isAdmin ? '/admin' : '/';

  const navItems = useMemo(() => {
    if (isAdmin) {
      return [
        { type: 'route', to: '/admin', label: 'Dashboard', icon: FiGrid, end: true },
        { type: 'route', to: '/admin/viewproduct', label: 'Inventory', icon: FiPackage },
        { type: 'route', to: '/admin/managecustomer', label: 'Customers', icon: FiUsers },
        { type: 'route', to: '/admin/addproducts', label: 'Add Product', icon: FiPlusCircle },
      ];
    }

    if (isCustomer) {
      return [
        { type: 'route', to: '/customer', label: 'Overview', icon: FiHome, end: true },
        { type: 'anchor', to: '/#catalog', label: 'Discover', icon: FiShoppingBag },
        { type: 'route', to: '/customer/cart', label: 'Cart', icon: FiShoppingCart, badge: cartCount },
        { type: 'route', to: '/customer/orders', label: 'Orders', icon: FiPackage },
      ];
    }

    return [
      { type: 'route', to: '/', label: 'Home', icon: FiHome, end: true, ignoreHash: true },
      { type: 'anchor', to: '/#catalog', label: 'Catalog', icon: FiShoppingBag },
      { type: 'anchor', to: '/#benefits', label: 'Why Shop', icon: FiCompass },
    ];
  }, [cartCount, isAdmin, isCustomer]);

  const userMenuItems = useMemo(() => {
    if (isAdmin) {
      return [
        { to: '/admin/viewproduct', label: 'Manage inventory', icon: FiPackage },
        { to: '/admin/managecustomer', label: 'Review customers', icon: FiUsers },
      ];
    }

    if (isCustomer) {
      return [
        { to: '/customer/editprofile', label: 'Edit profile', icon: FiUser },
        { to: '/customer/changepassword', label: 'Change password', icon: FiSettings },
      ];
    }

    return [];
  }, [isAdmin, isCustomer]);

  const accountLabel = isAdmin ? 'Admin account' : 'Your account';

  const handleLogout = useCallback(() => {
    ['token', 'role', 'email', 'id'].forEach((key) => localStorage.removeItem(key));
    window.dispatchEvent(new Event('authchange'));
    setAuth(readAuthSnapshot());
    closeMenus();
    navigate('/');
  }, [closeMenus, navigate]);

  const isAnchorActive = useCallback(
    (target) => {
      const [, hash] = target.split('#');
      return location.pathname === '/' && location.hash === `#${hash}`;
    },
    [location.hash, location.pathname],
  );

  const renderNavItem = useCallback(
    (item, mode = 'desktop') => {
      const Icon = item.icon;
      const baseClassName = mode === 'desktop' ? 'header-nav__link' : 'mobile-panel__link';
      const badge =
        item.badge > 0 ? <span className="nav-badge" aria-label={`${item.badge} items`}>{item.badge}</span> : null;

      const content = (
        <>
          <Icon aria-hidden="true" />
          <span>{item.label}</span>
          {badge}
        </>
      );

      if (item.type === 'anchor') {
        const activeClassName = isAnchorActive(item.to) ? 'is-active' : '';

        return (
          <Link
            key={`${mode}-${item.to}`}
            to={item.to}
            className={`${baseClassName} ${activeClassName}`.trim()}
            onClick={closeMenus}
          >
            {content}
          </Link>
        );
      }

      return (
        <NavLink
          key={`${mode}-${item.to}`}
          to={item.to}
          end={item.end}
          className={({ isActive }) => {
            const shouldHighlight = isActive && (!item.ignoreHash || !location.hash);
            return `${baseClassName} ${shouldHighlight ? 'is-active' : ''}`.trim();
          }}
          onClick={closeMenus}
        >
          {content}
        </NavLink>
      );
    },
    [closeMenus, isAnchorActive, location.hash],
  );

  return (
    <header className={`site-header ${isScrolled ? 'site-header--scrolled' : ''}`}>
      <div className="site-shell header-shell">
        <Link to={brandHome} className="brand" onClick={closeMenus}>
          <span className="brand__mark" aria-hidden="true">
            <span className="brand__mark-core" />
            <span className="brand__mark-dot" />
          </span>
          <span className="brand__copy">
            <span className="brand__kicker">Modern Commerce</span>
            <span className="brand__title">ShopEase Studio</span>
          </span>
        </Link>

        <nav className="header-nav" aria-label="Primary navigation">
          {navItems.map((item) => renderNavItem(item))}
        </nav>

        <div className="header-actions">
          {!isLoggedIn && (
            <div className="header-auth">
              <Link to="/login" className="app-button app-button--ghost" onClick={closeMenus}>
                <FiUser aria-hidden="true" />
                <span>Sign In</span>
              </Link>
              <Link to="/register" className="app-button app-button--primary" onClick={closeMenus}>
                <FiUserPlus aria-hidden="true" />
                <span>Get Started</span>
              </Link>
            </div>
          )}

          {isLoggedIn && (
            <div className="account-menu" ref={accountMenuRef}>
              <button
                type="button"
                className={`account-trigger ${isUserMenuOpen ? 'is-open' : ''}`}
                onClick={() => setIsUserMenuOpen((previous) => !previous)}
                aria-expanded={isUserMenuOpen}
                aria-label={accountLabel}
              >
                <span className="account-avatar">{initials}</span>
                <span className="account-copy">
                  <span className="account-copy__eyebrow">{isAdmin ? 'Admin account' : 'Signed in'}</span>
                  <span className="account-copy__name">{displayName}</span>
                </span>
                <FiChevronDown aria-hidden="true" />
              </button>

              <AnimatePresence>
                {isUserMenuOpen && (
                  <motion.div
                    className="account-dropdown"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.18 }}
                  >
                    <div className="account-dropdown__meta">
                      <span className="account-dropdown__eyebrow">{isAdmin ? 'Administrator' : 'Customer account'}</span>
                      <span className="account-dropdown__email">{email}</span>
                    </div>

                    {userMenuItems.map((item) => {
                      const Icon = item.icon;

                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          className="account-dropdown__button"
                          onClick={closeMenus}
                        >
                          <Icon aria-hidden="true" />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}

                    <button type="button" className="account-dropdown__button is-danger" onClick={handleLogout}>
                      <FiLogOut aria-hidden="true" />
                      <span>Log Out</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          <button
            type="button"
            className="header-menu-button"
            onClick={() => setIsMobileMenuOpen((previous) => !previous)}
            aria-expanded={isMobileMenuOpen}
            aria-label={isMobileMenuOpen ? 'Close navigation' : 'Open navigation'}
          >
            {isMobileMenuOpen ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            className="mobile-panel"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
          >
            <div className="site-shell mobile-panel__shell">
              <nav className="mobile-panel__nav" aria-label="Mobile navigation">
                {navItems.map((item) => renderNavItem(item, 'mobile'))}
              </nav>

              {isLoggedIn ? (
                <div className="mobile-panel__account">
                  <div className="mobile-panel__summary">
                    <span className="account-avatar">{initials}</span>
                    <div className="mobile-panel__summary-copy">
                      <span className="mobile-panel__summary-role">{isAdmin ? 'Administrator' : 'Signed in'}</span>
                      <span className="mobile-panel__summary-name">{displayName}</span>
                    </div>
                  </div>

                  <div className="mobile-panel__account-links">
                    {userMenuItems.map((item) => {
                      const Icon = item.icon;

                      return (
                        <Link
                          key={`mobile-${item.to}`}
                          to={item.to}
                          className="mobile-panel__link"
                          onClick={closeMenus}
                        >
                          <Icon aria-hidden="true" />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>

                  <button type="button" className="mobile-panel__logout" onClick={handleLogout}>
                    <FiLogOut aria-hidden="true" />
                    <span>Log Out</span>
                  </button>
                </div>
              ) : (
                <div className="mobile-panel__auth">
                  <Link to="/login" className="app-button app-button--ghost" onClick={closeMenus}>
                    <FiUser aria-hidden="true" />
                    <span>Sign In</span>
                  </Link>
                  <Link to="/register" className="app-button app-button--primary" onClick={closeMenus}>
                    <FiUserPlus aria-hidden="true" />
                    <span>Create Account</span>
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
