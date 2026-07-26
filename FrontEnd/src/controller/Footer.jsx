import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiArrowUpRight,
  FiCheckCircle,
  FiGrid,
  FiHome,
  FiPackage,
  FiShoppingBag,
  FiShoppingCart,
  FiUser,
  FiUsers,
} from 'react-icons/fi';

const readAuthSnapshot = () => ({
  token: localStorage.getItem('token'),
  role: localStorage.getItem('role'),
  email: localStorage.getItem('email'),
});

const formatDisplayName = (email) => {
  if (!email) {
    return 'Guest shopper';
  }

  return email
    .split('@')[0]
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const Footer = () => {
  const [auth, setAuth] = useState(readAuthSnapshot);

  useEffect(() => {
    const syncAuthState = () => setAuth(readAuthSnapshot());

    window.addEventListener('storage', syncAuthState);
    window.addEventListener('authchange', syncAuthState);

    return () => {
      window.removeEventListener('storage', syncAuthState);
      window.removeEventListener('authchange', syncAuthState);
    };
  }, []);

  const { token, role, email } = auth;
  const isLoggedIn = Boolean(token);
  const isAdmin = isLoggedIn && role === 'admin';
  const isCustomer = isLoggedIn && role === 'customer';
  const displayName = useMemo(() => formatDisplayName(email), [email]);

  const primaryLinks = useMemo(() => {
    if (isAdmin) {
      return [
        { to: '/admin', label: 'Dashboard', icon: FiGrid },
        { to: '/admin/viewproduct', label: 'Inventory', icon: FiPackage },
        { to: '/admin/managecustomer', label: 'Customers', icon: FiUsers },
        { to: '/admin/addproducts', label: 'Add Product', icon: FiShoppingBag },
      ];
    }

    if (isCustomer) {
      return [
        { to: '/customer', label: 'Customer Home', icon: FiHome },
        { to: '/#catalog', label: 'Browse Catalog', icon: FiShoppingBag },
        { to: '/customer/cart', label: 'Cart', icon: FiShoppingCart },
        { to: '/customer/orders', label: 'Orders', icon: FiPackage },
      ];
    }

    return [
      { to: '/', label: 'Home', icon: FiHome },
      { to: '/#catalog', label: 'Catalog', icon: FiShoppingBag },
      { to: '/login', label: 'Sign In', icon: FiUser },
      { to: '/register', label: 'Create Account', icon: FiArrowUpRight },
    ];
  }, [isAdmin, isCustomer]);

  const supportLinks = useMemo(() => {
    if (isAdmin) {
      return [
        { to: '/admin/viewproduct', label: 'Review Storefront' },
        { to: '/admin/managecustomer', label: 'Customer Oversight' },
      ];
    }

    if (isCustomer) {
      return [
        { to: '/customer/editprofile', label: 'Edit Profile' },
        { to: '/customer/changepassword', label: 'Change Password' },
      ];
    }

    return [
      { to: '/#benefits', label: 'Why Shop With Us' },
      { to: '/sendemail', label: 'Forgot Password' },
    ];
  }, [isAdmin, isCustomer]);

  const trustPoints = useMemo(() => {
    if (isAdmin) {
      return ['Inventory-ready layout', 'Customer management nearby', 'Storefront preview in sync'];
    }

    if (isCustomer) {
      return ['Responsive shopping flow', 'Quick access to orders', 'Consistent header and footer'];
    }

    return ['Guest-friendly first impression', 'Mobile responsive browsing', 'Clear account entry points'];
  }, [isAdmin, isCustomer]);

  const currentYear = new Date().getFullYear();
  const profileLabel = isAdmin ? 'Administrator workspace' : isCustomer ? 'Signed in as customer' : 'Browsing as guest';

  return (
    <footer className="site-footer">
      <div className="site-shell">
        <div className="footer-panel">
          <div className="footer-grid">
            <div className="footer-brand">
              <span className="footer-brand__eyebrow">ShopEase Studio</span>
              <h2 className="footer-brand__title">A cleaner storefront from header to footer.</h2>
              <p className="footer-brand__body">
                This footer now adapts to guest, customer, and admin states while staying lightweight and fully responsive across devices.
              </p>

              <div className="footer-profile">
                <span className="footer-profile__avatar">{displayName.charAt(0).toUpperCase()}</span>
                <div className="footer-profile__copy">
                  <span className="footer-profile__label">{profileLabel}</span>
                  <span className="footer-profile__name">{displayName}</span>
                </div>
              </div>
            </div>

            <div className="footer-column">
              <h3 className="footer-column__title">Navigation</h3>
              <div className="footer-links">
                {primaryLinks.map((item) => {
                  const Icon = item.icon;

                  return (
                    <Link key={item.to} to={item.to} className="footer-link">
                      <span className="footer-link__icon">
                        <Icon aria-hidden="true" />
                      </span>
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="footer-column">
              <h3 className="footer-column__title">Helpful Actions</h3>
              <div className="footer-links">
                {supportLinks.map((item) => (
                  <Link key={item.to} to={item.to} className="footer-link footer-link--text">
                    <span>{item.label}</span>
                    <FiArrowUpRight aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="footer-column">
              <h3 className="footer-column__title">Experience Notes</h3>
              <div className="footer-points">
                {trustPoints.map((point) => (
                  <div key={point} className="footer-point">
                    <FiCheckCircle aria-hidden="true" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <p className="footer-bottom__copy">
              Copyright {currentYear} ShopEase Studio. Designed for a smoother, more responsive storefront experience.
            </p>

            <button
              type="button"
              className="footer-bottom__top"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              Back to top
              <FiArrowUpRight aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
