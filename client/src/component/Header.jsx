
import { Link } from 'react-router-dom';
import { API_URL } from '../config/api';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import headerImage from '../assets/img/header1.png';
import logo from '../assets/img/logo/NUMORA.png';

import {
  FaEnvelope as Mail,
  FaPhone as Phone,
  FaChevronDown as ChevronDown,
  FaBars as Menu,
  FaArrowRight as ArrowRight,
} from 'react-icons/fa';

const easeOut = [0.25, 0.1, 0.25, 1];

const Header = ({ onMenuClick }) => {
  const [isSticky, setIsSticky] = useState(false);

  // Authentication states
  const [user, setUser] = useState(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [authError, setAuthError] = useState('');

  // Handle sticky header
  useEffect(() => {
    const handleScroll = () => {
      setIsSticky(window.scrollY > 100);
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Check currently logged-in user
  useEffect(() => {
    const getCurrentUser = async () => {
      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          method: 'GET',
          credentials: 'include',
        });

        if (!response.ok) {
          setUser(null);
          return;
        }

        const data = await response.json();

        if (data.success && data.user) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error('Get current user error:', error);
        setUser(null);
      } finally {
        setIsLoadingUser(false);
      }
    };

    getCurrentUser();
  }, []);

  // Handle logout
  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    setAuthError('');

    try {
      const response = await fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Unable to log out. Please try again.');
      }

      setUser(null);

      // Redirect to home page
      window.location.href = '/';
    } catch (error) {
      setAuthError(
        error.message || 'Unable to log out. Please try again.'
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  // Get the display name
  const getUserDisplayName = () => {
    if (!user) return 'User';

    return (
      user.student?.name ||
      user.name ||
      user.username ||
      user.email?.split('@')[0] ||
      'User'
    );
  };

  return (
    <header className="header-section">

      {/* Responsive CSS */}
      <style>{`
        .header-section .header-1 .header-left {
          flex-shrink: 0;
          gap: 0;
        }

        .header-section .header-1 .header-logo {
          display: flex;
          align-items: center;
          flex-shrink: 0;
          line-height: 1;
        }

        .header-1 .header-left .header-logo img {
          display: block;
          width: 156px;
          max-width: 100%;
          height: auto;
          object-fit: contain;
        }

        /* Authentication buttons */
        .header-section .nav-auth-action {
          border: 0;
          background: transparent;
          color: inherit;
          font: inherit;
          font-weight: 700;
          padding: 8px 0;
          white-space: nowrap;
          cursor: pointer;
          text-decoration: none;
        }

        .header-section .nav-auth-action:disabled {
          opacity: 0.6;
          cursor: wait;
        }

        .header-section .nav-auth-error {
          color: var(--color-error-text);
          font-size: 12px;
          max-width: 180px;
        }

        /* Logged-in username */
        .header-section .nav-user-name {
          font-size: 14px;
          font-weight: 600;
          color: var(--color-text);
          white-space: nowrap;
          max-width: 150px;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        /* Tablet / below xl */
        @media (max-width: 1199px) {
          .header-top-section {
            display: none;
          }

          .header-1 .mega-menu-wrapper {
            padding: 10px 15px;
          }

          .header-1 .header-main {
            flex-wrap: nowrap;
          }

          .header-1 .header-left .header-logo img {
            width: 140px;
            height: auto;
          }

          /* Hide full navigation on mobile */
          .header-1 .mean__menu-wrapper .main-menu {
            display: none;
          }

          .header-1 .header-right .theme-btn {
            font-size: 14px;
            padding: 0 18px;
            height: 44px;
            line-height: 44px;
          }

          .header-1 .header-right {
            gap: 12px;
          }

          .header__hamburger {
            display: flex !important;
            align-items: center;
          }
        }

        /* Small tablet / large phone */
        @media (max-width: 767px) {
          .header-1 .header-left .header-logo img {
            width: 124px;
          }

          .header-1 .header-right .theme-btn span,
          .header-1 .header-right .theme-btn {
            font-size: 13px;
            padding: 0 14px;
            height: 40px;
            line-height: 40px;
          }
        }

        /* Mobile */
        @media (max-width: 575px) {
          .header-1 .mega-menu-wrapper {
            padding: 8px 12px;
          }

          .header-1 .header-left .header-logo img {
            width: 110px;
          }

          .header-1 .header-right .theme-btn {
            padding: 0 10px;
            font-size: 12px;
          }

          .header-1 .header-right .theme-btn svg {
            display: none;
          }

          .header-1 .header-right {
            gap: 8px;
          }

          .header-section .nav-user-name {
            font-size: 12px;
            max-width: 90px;
          }
        }

        /* Extra small phones */
        @media (max-width: 380px) {
          .header-1 .header-left .header-logo img {
            width: 96px;
          }

          .header-1 .header-right .theme-btn {
            padding: 0 8px;
            font-size: 11px;
            height: 36px;
            line-height: 36px;
          }
        }
      `}</style>

      {/* Header Top */}
      <div className="header-top-section">
        <div className="header-shape">
          <img src={headerImage} alt="Header" />
        </div>

        <div className="container">
          <div className="header-top-wrapper">
            <p>
              Numora is an AI-powered math tutor that meets every learner
              where they are{' '}
              <a href="/about">Learn More</a>
            </p>

            <ul className="header-contact-list">
              <li>
                <Mail size={16} />
                <a href="mailto:support@numora.ai">
                  support@numora.ai
                </a>
              </li>

              <li>
                <Phone size={16} />
                <a href="tel:+71081742">
                  +71 (47) 939 4888
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Main Header / Navbar */}
      <motion.div
        id="header-sticky"
        className={`header-1 ${isSticky ? 'sticky-active' : ''}`}
        animate={{
          backgroundColor: isSticky
            ? 'var(--color-surface)'
            : 'transparent',

          boxShadow: isSticky
            ? '0 10px 35px var(--color-shadow)'
            : '0 0 0 transparent',

          y: isSticky ? 0 : 0,
          paddingTop: isSticky ? 12 : 20,
          paddingBottom: isSticky ? 12 : 20,
        }}
        initial={false}
        transition={{
          duration: 0.4,
          ease: easeOut,
        }}
        style={{
          position: isSticky ? 'fixed' : 'relative',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 999,
        }}
      >
        <div className="container">
          <div className="mega-menu-wrapper">
            <div className="header-main">

              {/* Numora Logo */}
              <div className="header-left">
                <motion.a
                  href="/"
                  className="header-logo"
                  aria-label="Numora home"
                  whileHover={{ scale: 1.05 }}
                  transition={{
                    duration: 0.3,
                    ease: easeOut,
                  }}
                >
                  <img
                    src={logo}
                    alt="Numora"
                    width="143"
                    height="47"
                  />
                </motion.a>
              </div>

              {/* Navigation */}
              <div className="mean__menu-wrapper">
                <div className="main-menu">
                  <nav id="mobile-menu">
                    <ul>
                      <li>
                        <a href="/">Home</a>
                      </li>

                      {/* Practice */}
                      <li className="has-dropdown">
                        <a href="#">
                          Practice
                          <ChevronDown size={14} />
                        </a>

                        <ul className="submenu">
                          <li>
                            <Link to="/practice">
                              Practice Problems
                            </Link>
                          </li>

                          <li>
                            <Link to="/practice/tests">
                              Mock Tests
                            </Link>
                          </li>

                          <li>
                            <Link to="/practice/progress">
                              My Progress
                            </Link>
                          </li>
                        </ul>
                      </li>

                      {/* Resources */}
                      <li className="has-dropdown">
                        <a href="#">
                          Resources
                          <ChevronDown size={14} />
                        </a>

                        <ul className="submenu">
                          <li>
                            <a href="/blog">Blog</a>
                          </li>

                          <li>
                            <a href="/faq">FAQs</a>
                          </li>

                          <li>
                            <a href="/tutors">
                              Meet the AI Tutors
                            </a>
                          </li>
                        </ul>
                      </li>

                      {/* Company */}
                      <li className="has-dropdown">
                        <a href="#">
                          Company
                          <ChevronDown size={14} />
                        </a>

                        <ul className="submenu">
                          <li>
                            <a href="/about">About Us</a>
                          </li>

                          <li>
                            <a href="/contact">Contact</a>
                          </li>
                        </ul>
                      </li>
                    </ul>
                  </nav>
                </div>
              </div>

              {/* Right Side */}
              <div className="header-right d-flex justify-content-end align-items-center">

                <div
                  className="header-right-icon d-flex align-items-center"
                  style={{ gap: '14px' }}
                >

                  {/* Authentication Buttons */}
                  {!isLoadingUser && (
                    user ? (
                      <>
                        {/* Logged-in User */}
                        <Link
                          to="/profile"
                          className="nav-user-name"
                          title={getUserDisplayName()}
                          style={{ textDecoration: 'none', cursor: 'pointer' }}
                        >
                          {getUserDisplayName()}
                        </Link>

                        {/* Logout Button */}
                        <button
                          type="button"
                          className="nav-auth-action"
                          onClick={handleLogout}
                          disabled={isLoggingOut}
                        >
                          {isLoggingOut
                            ? 'Logging out...'
                            : 'Logout'}
                        </button>
                      </>
                    ) : (
                      /* Login Button - Only for logged-out users */
                      <Link
                        to="/login"
                        className="nav-auth-action"
                      >
                        Login
                      </Link>
                    )
                  )}

                  {/* Authentication Error */}
                  {authError && (
                    <span
                      className="nav-auth-error"
                      role="alert"
                    >
                      {authError}
                    </span>
                  )}
                </div>

                {/* Start Learning Button */}
                <motion.a
                  href="/SelectFriend"
                  className="theme-btn"
                  whileHover={{
                    scale: 1.06,
                    y: -3,
                  }}
                  whileTap={{
                    scale: 0.96,
                  }}
                  transition={{
                    duration: 0.3,
                    ease: easeOut,
                  }}
                >
                  Start Learning
                  <ArrowRight />
                </motion.a>
{/* Responsive Hamburger */}
<div className="header__hamburger">
  <motion.div
    className="sidebar__toggle"
    onClick={onMenuClick}
    whileTap={{ scale: 0.9 }}
    role="button"
    tabIndex={0}
    aria-label="Open navigation menu"
    aria-expanded={false}
    onKeyDown={(e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onMenuClick();
      }
    }}
  >
    <Menu size={24} strokeWidth={2.2} />
  </motion.div>
</div>

<style>{`
  .header__hamburger {
    display: none;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    margin: auto 0;
  }

  .sidebar__toggle {
    width: 46px;
    height: 46px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 12px;
    background: #f3f2ff;
    color: #6558e8;
    cursor: pointer;
    transition: background 0.2s ease;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }

  .sidebar__toggle:hover {
    background: #e8e5ff;
  }

  .sidebar__toggle:focus-visible {
    outline: 3px solid rgba(101, 88, 232, 0.4);
    outline-offset: 3px;
  }

  @media (max-width: 1199px) {
    .header__hamburger {
      display: flex;
    }
  }

  @media (max-width: 600px) {
    .sidebar__toggle {
      width: 44px;
      height: 44px;
    }
  }

  @media (max-width: 380px) {
    .sidebar__toggle {
      width: 40px;
      height: 40px;
    }
  }
`}</style>

              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Spacer to prevent content jump when navbar becomes fixed */}
      {isSticky && (
        <div style={{ height: '80px' }}></div>
      )}

    </header>
  );
};

export default Header;
