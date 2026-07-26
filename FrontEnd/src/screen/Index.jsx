import React, {
  startTransition,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from 'react';
import axios from 'axios';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import {
  FiArrowRight,
  FiCheckCircle,
  FiLayers,
  FiSearch,
  FiShield,
  FiSliders,
  FiTruck,
  FiX,
} from 'react-icons/fi';
import Header from '../controller/Header';
import { PRODUCTS } from '../utility/Constant';
import Footer from '../controller/Footer';

const formatCurrency = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

const readAuthSnapshot = () => ({
  token: localStorage.getItem('token'),
  role: localStorage.getItem('role'),
  email: localStorage.getItem('email'),
});

const formatDisplayName = (email) => {
  if (!email) {
    return 'there';
  }

  return email
    .split('@')[0]
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const getPrimaryPrice = (product) => Number(product?.product_sp || product?.product_mrp || 0);
const getComparePrice = (product) => Number(product?.product_mrp || product?.product_sp || 0);

const benefitCards = [
  {
    icon: FiShield,
    title: 'Cleaner first impression',
    body: 'A sharper guest landing experience makes the storefront feel more trustworthy the moment it loads.',
  },
  {
    icon: FiLayers,
    title: 'Smarter discovery',
    body: 'Search, categories, and responsive filters help shoppers move from browsing to product details faster.',
  },
  {
    icon: FiTruck,
    title: 'Ready for mobile traffic',
    body: 'The layout adapts cleanly from wide desktop screens down to compact phones without losing the core actions.',
  },
];

const heroTagsByRole = {
  guest: ['Guest-friendly browsing', 'Fast category filters', 'Responsive product discovery'],
  customer: ['Cart access in one tap', 'Orders and profile close by', 'Fresh picks on the storefront'],
  admin: ['Storefront preview', 'Inventory-focused shortcuts', 'Customer management nearby'],
};

const ProductCard = ({ product, productLink }) => {
  const image = product?.product_imageurl?.[0]?.path;
  const primaryPrice = getPrimaryPrice(product);
  const comparePrice = getComparePrice(product);
  const hasDiscount = comparePrice > primaryPrice;

  return (
    <motion.article
      className="catalog-card"
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.22 }}
      whileHover={{ y: -6 }}
    >
      <div className="catalog-card__media">
        {image ? (
          <img src={image} alt={product.product_brand || 'Product'} className="catalog-card__image" loading="lazy" />
        ) : (
          <div className="catalog-card__fallback">Image coming soon</div>
        )}

        <span className="catalog-card__badge">
          {product.product_category || 'Featured'}
        </span>

        <Link to={productLink} className="catalog-card__link">
          <span>View details</span>
          <FiArrowRight aria-hidden="true" />
        </Link>
      </div>

      <div className="catalog-card__body">
        <p className="catalog-card__label">{product.product_variant_name || 'Curated drop'}</p>
        <h3 className="catalog-card__title">{product.product_brand || 'Untitled product'}</h3>

        <div className="catalog-card__meta">
          <div className="catalog-card__price-row">
            <span className="catalog-card__price">Rs. {formatCurrency.format(primaryPrice)}</span>
            {hasDiscount && (
              <span className="catalog-card__compare">
                Rs. {formatCurrency.format(comparePrice)}
              </span>
            )}
          </div>

          {product.product_discount ? (
            <span className="catalog-card__discount">{product.product_discount}% off</span>
          ) : (
            <span className="catalog-card__discount">New in</span>
          )}
        </div>
      </div>
    </motion.article>
  );
};

const SkeletonCard = ({ index }) => (
  <div className="catalog-card catalog-card--skeleton" key={`skeleton-${index}`}>
    <div className="skeleton-block skeleton-block--media" />
    <div className="catalog-card__body">
      <div className="skeleton-block skeleton-block--label" />
      <div className="skeleton-block skeleton-block--title" />
      <div className="skeleton-block skeleton-block--meta" />
    </div>
  </div>
);

const Index = () => {
  const location = useLocation();

  const [auth, setAuth] = useState(readAuthSnapshot);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [isFilterTrayOpen, setIsFilterTrayOpen] = useState(false);

  const deferredSearchTerm = useDeferredValue(searchTerm);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await axios.get(PRODUCTS);
      setProducts(Array.isArray(response.data?.products) ? response.data.products : []);
    } catch (fetchError) {
      console.error('Failed to fetch products:', fetchError);
      setError('We could not load the latest products right now. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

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
    if (!location.hash) {
      return undefined;
    }

    const target = document.querySelector(location.hash);

    if (!target) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);

    return () => window.clearTimeout(timeoutId);
  }, [location.hash, products.length]);

  const { token, role, email } = auth;
  const isLoggedIn = Boolean(token);
  const isCustomer = isLoggedIn && role === 'customer';
  const isAdmin = isLoggedIn && role === 'admin';
  const displayName = useMemo(() => formatDisplayName(email), [email]);

  const categories = useMemo(() => {
    const categorySet = new Set();

    products.forEach((product) => {
      if (product?.product_category) {
        categorySet.add(product.product_category);
      }
    });

    return ['All', ...Array.from(categorySet).sort((left, right) => left.localeCompare(right))];
  }, [products]);

  const categoryCounts = useMemo(() => {
    return products.reduce((counts, product) => {
      const key = product?.product_category || 'Uncategorized';
      counts[key] = (counts[key] || 0) + 1;
      return counts;
    }, {});
  }, [products]);

  const priceRangeLabel = useMemo(() => {
    const prices = products
      .map((product) => getPrimaryPrice(product))
      .filter((value) => value > 0);

    if (!prices.length) {
      return 'Updating';
    }

    const minimum = Math.min(...prices);
    const maximum = Math.max(...prices);

    if (minimum === maximum) {
      return `Rs. ${formatCurrency.format(minimum)}`;
    }

    return `Rs. ${formatCurrency.format(minimum)} - Rs. ${formatCurrency.format(maximum)}`;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const normalizedSearch = deferredSearchTerm.trim().toLowerCase();
    let nextProducts = [...products];

    if (selectedCategory !== 'All') {
      nextProducts = nextProducts.filter(
        (product) => product?.product_category === selectedCategory,
      );
    }

    if (normalizedSearch) {
      nextProducts = nextProducts.filter((product) => {
        const searchableText = [
          product?.product_brand,
          product?.product_variant_name,
          product?.product_category,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        return searchableText.includes(normalizedSearch);
      });
    }

    if (sortBy === 'price-low') {
      nextProducts.sort((left, right) => getPrimaryPrice(left) - getPrimaryPrice(right));
    } else if (sortBy === 'price-high') {
      nextProducts.sort((left, right) => getPrimaryPrice(right) - getPrimaryPrice(left));
    } else if (sortBy === 'name') {
      nextProducts.sort((left, right) =>
        (left?.product_brand || '').localeCompare(right?.product_brand || ''),
      );
    }

    return nextProducts;
  }, [deferredSearchTerm, products, selectedCategory, sortBy]);

  const featuredProduct = filteredProducts[0] || products[0] || null;

  const featuredCategories = useMemo(() => {
    return Object.entries(categoryCounts)
      .sort((left, right) => right[1] - left[1])
      .slice(0, 3)
      .map(([name, count]) => ({ name, count }));
  }, [categoryCounts]);

  const summaryMetrics = useMemo(
    () => [
      { value: products.length, label: 'Live products' },
      { value: Math.max(categories.length - 1, 0), label: 'Categories' },
      { value: priceRangeLabel, label: 'Price range' },
    ],
    [categories.length, priceRangeLabel, products.length],
  );

  const activeTags = useMemo(() => {
    if (isAdmin) {
      return heroTagsByRole.admin;
    }

    if (isCustomer) {
      return heroTagsByRole.customer;
    }

    return heroTagsByRole.guest;
  }, [isAdmin, isCustomer]);

  const pageCopy = useMemo(() => {
    if (isAdmin) {
      return {
        eyebrow: 'Admin storefront view',
        title: 'Keep the storefront polished while your management tools stay one click away.',
        body: 'This refreshed landing page now works as a clean public-facing experience while still giving admins fast access to inventory, customer management, and product publishing.',
        sectionTitle: 'Storefront preview',
        sectionBody: 'Use the improved catalog to sanity-check how products look before shoppers interact with them.',
        ctaTitle: 'Need to update the catalog?',
        ctaBody: 'Jump straight into the admin flows without losing the refreshed visual language of the storefront.',
      };
    }

    if (isCustomer) {
      return {
        eyebrow: `Welcome back, ${displayName}`,
        title: 'Your shopping journey now starts with a cleaner, faster storefront.',
        body: 'Browse categories, find products quickly, and move into orders or cart actions without bouncing through disconnected screens.',
        sectionTitle: 'Discover new arrivals',
        sectionBody: 'Search and filter the catalog from the same responsive landing page that welcomes new visitors.',
        ctaTitle: 'Ready to keep shopping?',
        ctaBody: 'Pick up where you left off with quick links to your cart, orders, and personalized customer actions.',
      };
    }

    return {
      eyebrow: 'Guest landing page',
      title: 'A modern storefront that introduces the brand and makes browsing feel effortless.',
      body: 'Guests see just the essentials up top, then move into a polished catalog experience with search, category discovery, and clear calls to sign in or create an account.',
      sectionTitle: 'Explore the collection',
      sectionBody: 'The catalog is designed to convert curious visitors into active shoppers on both desktop and mobile.',
      ctaTitle: 'Turn visitors into customers',
      ctaBody: 'Invite guests to create an account once they have explored enough of the storefront to feel confident.',
    };
  }, [displayName, isAdmin, isCustomer]);

  const hasActiveFilters = selectedCategory !== 'All' || searchTerm.trim() || sortBy !== 'featured';

  const handleSearchChange = useCallback((event) => {
    const value = event.target.value;

    startTransition(() => {
      setSearchTerm(value);
    });
  }, []);

  const handleCategoryChange = useCallback((category) => {
    setIsFilterTrayOpen(false);

    startTransition(() => {
      setSelectedCategory(category);
    });
  }, []);

  const handleSortChange = useCallback((event) => {
    const value = event.target.value;

    startTransition(() => {
      setSortBy(value);
    });
  }, []);

  const clearFilters = useCallback(() => {
    setIsFilterTrayOpen(false);

    startTransition(() => {
      setSearchTerm('');
      setSelectedCategory('All');
      setSortBy('featured');
    });
  }, []);

  const scrollToCatalog = useCallback(() => {
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const getProductLink = useCallback(
    (productId) => {
      if (isCustomer) {
        return `/customer/cproductdetails/${productId}`;
      }

      return `/productdetails/${productId}`;
    },
    [isCustomer],
  );

  const renderHeroPrimaryAction = () => {
    if (isAdmin) {
      return (
        <Link to="/admin/addproducts" className="app-button app-button--primary">
          <span>Add Product</span>
          <FiArrowRight aria-hidden="true" />
        </Link>
      );
    }

    if (isCustomer) {
      return (
        <Link to="/customer/cart" className="app-button app-button--primary">
          <span>Open Cart</span>
          <FiArrowRight aria-hidden="true" />
        </Link>
      );
    }

    return (
      <Link to="/register" className="app-button app-button--primary">
        <span>Create Account</span>
        <FiArrowRight aria-hidden="true" />
      </Link>
    );
  };

  const renderHeroSecondaryAction = () => {
    if (isAdmin) {
      return (
        <Link to="/admin/viewproduct" className="app-button app-button--secondary">
          Review Inventory
        </Link>
      );
    }

    if (isCustomer) {
      return (
        <Link to="/customer/orders" className="app-button app-button--secondary">
          View Orders
        </Link>
      );
    }

    return (
      <button type="button" className="app-button app-button--secondary" onClick={scrollToCatalog}>
        Browse Collection
      </button>
    );
  };

  const renderBannerActions = () => {
    if (isAdmin) {
      return (
        <>
          <Link to="/admin/managecustomer" className="app-button app-button--ghost">
            Manage Customers
          </Link>
          <Link to="/admin/addproducts" className="app-button app-button--primary">
            Publish Product
          </Link>
        </>
      );
    }

    if (isCustomer) {
      return (
        <>
          <Link to="/customer/orders" className="app-button app-button--ghost">
            View Orders
          </Link>
          <Link to="/customer/cart" className="app-button app-button--primary">
            Checkout Cart
          </Link>
        </>
      );
    }

    return (
      <>
        <Link to="/login" className="app-button app-button--ghost">
          Sign In
        </Link>
        <Link to="/register" className="app-button app-button--primary">
          Get Started
        </Link>
      </>
    );
  };

  return (
    <div className="landing-page">
      <Header />

      <main className="landing-main">
        <section className="hero">
          <div className="site-shell hero__grid">
            <motion.div
              className="hero__content"
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="hero__eyebrow">{pageCopy.eyebrow}</span>
              <h1 className="hero__title">{pageCopy.title}</h1>
              <p className="hero__body">{pageCopy.body}</p>

              <div className="hero__actions">
                {renderHeroPrimaryAction()}
                {renderHeroSecondaryAction()}
              </div>

              <div className="hero__tags" aria-label="Landing page highlights">
                {activeTags.map((tag) => (
                  <span key={tag} className="hero__tag">
                    <FiCheckCircle aria-hidden="true" />
                    <span>{tag}</span>
                  </span>
                ))}
              </div>
            </motion.div>

            <motion.div
              className="hero__panel"
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
            >
              <div className="hero-card">
                <div className="hero-card__header">
                  <div>
                    <span className="hero-card__eyebrow">Store snapshot</span>
                    <h2 className="hero-card__title">Unified header + landing theme</h2>
                  </div>
                  <span className="hero-card__state">
                    {isAdmin ? 'Admin' : isCustomer ? 'Signed in' : 'Guest'}
                  </span>
                </div>

                <div className="hero-card__metrics">
                  {summaryMetrics.map((metric) => (
                    <div key={metric.label} className="hero-metric">
                      <span className="hero-metric__value">{metric.value}</span>
                      <span className="hero-metric__label">{metric.label}</span>
                    </div>
                  ))}
                </div>

                {featuredProduct ? (
                  <div className="hero-product">
                    <div className="hero-product__media">
                      {featuredProduct?.product_imageurl?.[0]?.path ? (
                        <img
                          src={featuredProduct.product_imageurl[0].path}
                          alt={featuredProduct.product_brand || 'Featured product'}
                        />
                      ) : (
                        <div className="hero-product__fallback">Preview</div>
                      )}
                    </div>

                    <div className="hero-product__content">
                      <span className="hero-product__pill">
                        {featuredProduct.product_category || 'Featured'}
                      </span>
                      <h3 className="hero-product__title">
                        {featuredProduct.product_brand || 'Featured product'}
                      </h3>
                      <div className="hero-product__price-row">
                        <span className="hero-product__price">
                          Rs. {formatCurrency.format(getPrimaryPrice(featuredProduct))}
                        </span>
                        {getComparePrice(featuredProduct) > getPrimaryPrice(featuredProduct) && (
                          <span className="hero-product__compare">
                            Rs. {formatCurrency.format(getComparePrice(featuredProduct))}
                          </span>
                        )}
                      </div>
                      <Link
                        to={getProductLink(featuredProduct._id)}
                        className="hero-product__link"
                      >
                        Open product
                        <FiArrowRight aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="hero-empty">Product previews will appear here once the catalog loads.</div>
                )}

                <div className="hero-categories">
                  {featuredCategories.length ? (
                    featuredCategories.map((category) => (
                      <div key={category.name} className="hero-categories__item">
                        <span>{category.name}</span>
                        <span>{category.count}</span>
                      </div>
                    ))
                  ) : (
                    <div className="hero-categories__item">
                      <span>Categories</span>
                      <span>Updating</span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        <section id="benefits" className="benefits-section">
          <div className="site-shell">
            <div className="section-heading">
              <span className="section-heading__eyebrow">Why this redesign helps</span>
              <h2 className="section-heading__title">A guest landing page that still supports logged-in users cleanly.</h2>
              <p className="section-heading__body">
                The header and home page now share one visual system, so guest discovery and authenticated actions feel like part of the same app.
              </p>
            </div>

            <div className="benefits-grid">
              {benefitCards.map((card) => {
                const Icon = card.icon;

                return (
                  <motion.article
                    key={card.title}
                    className="benefit-card"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.35 }}
                  >
                    <span className="benefit-card__icon">
                      <Icon aria-hidden="true" />
                    </span>
                    <h3 className="benefit-card__title">{card.title}</h3>
                    <p className="benefit-card__body">{card.body}</p>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="catalog" className="catalog-section">
          <div className="site-shell">
            <div className="section-heading section-heading--split">
              <div>
                <span className="section-heading__eyebrow">{pageCopy.sectionTitle}</span>
                <h2 className="section-heading__title">Responsive product discovery with filters that stay simple.</h2>
                <p className="section-heading__body">{pageCopy.sectionBody}</p>
              </div>

              <div className="catalog-summary">
                <span className="catalog-summary__count">
                  {loading ? 'Loading catalog...' : `${filteredProducts.length} products visible`}
                </span>
                {hasActiveFilters && (
                  <button type="button" className="catalog-summary__reset" onClick={clearFilters}>
                    Reset filters
                  </button>
                )}
              </div>
            </div>

            <div className="catalog-toolbar">
              <label className="search-field" htmlFor="catalog-search">
                <FiSearch aria-hidden="true" />
                <input
                  id="catalog-search"
                  type="search"
                  value={searchTerm}
                  onChange={handleSearchChange}
                  placeholder="Search by brand, variant, or category"
                />
                {searchTerm && (
                  <button
                    type="button"
                    className="search-field__clear"
                    onClick={() => setSearchTerm('')}
                    aria-label="Clear search"
                  >
                    <FiX aria-hidden="true" />
                  </button>
                )}
              </label>

              <button
                type="button"
                className="catalog-filter-toggle"
                onClick={() => setIsFilterTrayOpen((previous) => !previous)}
                aria-expanded={isFilterTrayOpen}
              >
                <FiSliders aria-hidden="true" />
                <span>Filters</span>
              </button>

              <div className="catalog-sort">
                <label htmlFor="catalog-sort">Sort</label>
                <select id="catalog-sort" value={sortBy} onChange={handleSortChange}>
                  <option value="featured">Featured</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="name">Name</option>
                </select>
              </div>
            </div>

            <AnimatePresence initial={false}>
              {isFilterTrayOpen && (
                <motion.div
                  className="filter-tray"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="filter-tray__header">
                    <span>Categories</span>
                    <button type="button" onClick={() => setIsFilterTrayOpen(false)} aria-label="Close filters">
                      <FiX aria-hidden="true" />
                    </button>
                  </div>

                  <div className="category-chip-row">
                    {categories.map((category) => (
                      <button
                        key={`mobile-${category}`}
                        type="button"
                        className={`category-chip ${selectedCategory === category ? 'is-active' : ''}`}
                        onClick={() => handleCategoryChange(category)}
                      >
                        <span>{category}</span>
                        <span>{category === 'All' ? products.length : categoryCounts[category] || 0}</span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="category-chip-row category-chip-row--desktop" aria-label="Category filters">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`category-chip ${selectedCategory === category ? 'is-active' : ''}`}
                  onClick={() => handleCategoryChange(category)}
                >
                  <span>{category}</span>
                  <span>{category === 'All' ? products.length : categoryCounts[category] || 0}</span>
                </button>
              ))}
            </div>

            {error ? (
              <div className="status-card status-card--error">
                <h3>Catalog unavailable</h3>
                <p>{error}</p>
                <button type="button" className="app-button app-button--primary" onClick={fetchProducts}>
                  Try Again
                </button>
              </div>
            ) : loading ? (
              <div className="catalog-grid">
                {Array.from({ length: 8 }, (_, index) => (
                  <SkeletonCard index={index} key={index} />
                ))}
              </div>
            ) : filteredProducts.length ? (
              <motion.div className="catalog-grid" layout>
                <AnimatePresence>
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product._id}
                      product={product}
                      productLink={getProductLink(product._id)}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            ) : (
              <div className="status-card status-card--empty">
                <h3>No products matched those filters</h3>
                <p>Try a different search term or reset the category selection to bring the full catalog back.</p>
                <button type="button" className="app-button app-button--secondary" onClick={clearFilters}>
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="cta-banner">
          <div className="site-shell">
            <div className="cta-banner__panel">
              <div className="cta-banner__copy">
                <span className="cta-banner__eyebrow">{pageCopy.ctaTitle}</span>
                <h2 className="cta-banner__title">The landing page and header now move together as one product story.</h2>
                <p className="cta-banner__body">{pageCopy.ctaBody}</p>
              </div>

              <div className="cta-banner__actions">{renderBannerActions()}</div>
            </div>
          </div>
        </section>
      </main>
      <Footer/>
    </div>
  );
};

export default Index;
