
import { useState } from 'react';
import graphicImage from '../assets/img/Login/graphic15.svg';
import logoImage from '../assets/img/logo/NUMORA.png';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../config/api';

const Register = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isLoading) return;

    const form = new FormData(event.currentTarget);

    setError('');
    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.get('name').trim(),
          email: form.get('email').trim(),
          password: form.get('password'),
          grade: Number(form.get('grade')),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          Object.values(data.errors || {}).flat().join(' ') ||
          data.message ||
          'Registration failed'
        );
      }

      navigate('/start-learning', { replace: true });
    } catch (error) {
      setError(error.message || 'Unable to register. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="register-page">

      <style>{`
        .register-page {
          --register-primary: #6558e8;
          --register-primary-dark: #5044cf;
          --register-text: #20243a;
          --register-muted: #777e91;
          --register-border: #e5e7f0;
          --register-background: #f7f8ff;
          min-height: 100vh;
          width: 100%;
          display: flex;
          background: var(--register-background);
          overflow-x: hidden;
          font-family: inherit;
          box-sizing: border-box;
        }

        .register-page *,
        .register-page *::before,
        .register-page *::after {
          box-sizing: border-box;
        }

        .register-layout {
          width: 100%;
          min-height: 100vh;
          display: grid;
          grid-template-columns: 1fr 1fr;
        }

        /* Illustration section */

        .register-illustration {
          position: relative;
          min-width: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 55px 45px;
          background: #eeedff;
          overflow: hidden;
        }

        .register-illustration::before {
          content: "";
          position: absolute;
          width: 480px;
          height: 480px;
          border-radius: 50%;
          background: rgba(255,255,255,0.55);
          top: -190px;
          left: -180px;
        }

        .register-illustration::after {
          content: "";
          position: absolute;
          width: 340px;
          height: 340px;
          border-radius: 50%;
          background: rgba(255,255,255,0.45);
          bottom: -140px;
          right: -120px;
        }

        .register-illustration-inner {
          width: 100%;
          max-width: 620px;
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .register-illustration img {
          width: 100%;
          max-width: 560px;
          max-height: 690px;
          object-fit: contain;
          display: block;
        }

        /* Form section */

        .register-form-section {
          min-width: 0;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 45px 55px;
          background: #ffffff;
        }

        .register-form-container {
          width: 100%;
          max-width: 460px;
          margin: auto;
        }

        .register-logo {
          display: flex;
          justify-content: center;
          margin-bottom: 28px;
        }

        .register-logo a {
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .register-logo img {
          width: 175px;
          max-width: 100%;
          height: auto;
          object-fit: contain;
        }

        .register-heading {
          font-size: clamp(25px, 2.1vw, 34px);
          line-height: 1.3;
          font-weight: 750;
          color: var(--register-text);
          text-align: center;
          margin: 0 0 12px;
          letter-spacing: -0.8px;
        }

        .register-description {
          color: var(--register-muted);
          font-size: 15px;
          line-height: 1.7;
          text-align: center;
          margin: 0 0 30px;
        }

        /* Form controls */

        .register-form {
          display: flex;
          flex-direction: column;
          gap: 17px;
          width: 100%;
        }

        .register-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
          width: 100%;
        }

        .register-field label {
          color: var(--register-text);
          font-size: 14px;
          font-weight: 650;
        }

        .register-input {
          width: 100%;
          min-width: 0;
          height: 54px;
          padding: 0 17px;
          border: 1.5px solid var(--register-border);
          border-radius: 12px;
          background: #ffffff;
          color: var(--register-text);
          font-size: 15px;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
          font-family: inherit;
        }

        .register-input::placeholder {
          color: #a2a6b5;
        }

        .register-input:focus {
          border-color: var(--register-primary);
          box-shadow: 0 0 0 3px rgba(101,88,232,0.12);
        }

        .register-input:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .register-error {
          padding: 12px 15px;
          border-radius: 10px;
          background: #fff0f0;
          border: 1px solid #ffd6d6;
          color: #c73535;
          font-size: 13px;
          line-height: 1.5;
          margin: 0;
          overflow-wrap: anywhere;
        }

        /* Buttons */

        .register-buttons {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 13px;
          margin-top: 8px;
        }

        .register-button {
          min-height: 53px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px 18px;
          border-radius: 12px;
          font-family: inherit;
          font-size: 15px;
          font-weight: 700;
          text-decoration: none;
          cursor: pointer;
          transition: all 0.2s ease;
          border: 1.5px solid var(--register-primary);
          text-align: center;
        }

        .register-button-primary {
          background: var(--register-primary);
          color: white;
        }

        .register-button-primary:hover:not(:disabled) {
          background: var(--register-primary-dark);
          transform: translateY(-2px);
          box-shadow: 0 5px 14px rgba(101,88,232,0.2);
        }

        .register-button-primary:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .register-button-secondary {
          background: white;
          color: var(--register-primary);
        }

        .register-button-secondary:hover {
          background: #f3f1ff;
        }

        /* Large tablets and smaller laptops */

        @media (max-width: 1100px) {
          .register-layout {
            grid-template-columns: 0.85fr 1.15fr;
          }

          .register-illustration {
            padding: 35px 25px;
          }

          .register-form-section {
            padding: 40px 35px;
          }

          .register-illustration img {
            max-height: 560px;
          }

          .register-form-container {
            max-width: 440px;
          }
        }

        /* iPad Pro portrait and medium tablets */

        @media (max-width: 900px) {
          .register-layout {
            grid-template-columns: 1fr;
            grid-template-rows: auto 1fr;
          }

          .register-illustration {
            min-height: 230px;
            max-height: 290px;
            padding: 15px 25px;
          }

          .register-illustration img {
            max-height: 240px;
            max-width: 390px;
          }

          .register-form-section {
            padding: 40px 35px 55px;
            align-items: flex-start;
          }

          .register-form-container {
            max-width: 480px;
          }

          .register-logo {
            margin-bottom: 20px;
          }

          .register-logo img {
            width: 155px;
          }

          .register-heading {
            font-size: 30px;
          }
        }

        /* iPad Mini and smaller tablets */

        @media (max-width: 600px) {
          .register-illustration {
            min-height: 175px;
            max-height: 190px;
            padding: 10px 20px;
          }

          .register-illustration img {
            max-height: 165px;
            max-width: 280px;
          }

          .register-form-section {
            padding: 28px 22px 40px;
          }

          .register-form-container {
            max-width: 100%;
          }

          .register-logo {
            margin-bottom: 18px;
          }

          .register-logo img {
            width: 140px;
          }

          .register-heading {
            font-size: 25px;
            letter-spacing: -0.5px;
          }

          .register-description {
            font-size: 14px;
            margin-bottom: 25px;
          }

          .register-form {
            gap: 15px;
          }

          .register-input {
            height: 52px;
            font-size: 15px;
          }

          .register-buttons {
            gap: 10px;
          }

          .register-button {
            min-height: 50px;
            padding: 11px 10px;
            font-size: 14px;
          }
        }

        /* Small mobile devices */

        @media (max-width: 380px) {
          .register-illustration {
            min-height: 145px;
            max-height: 155px;
          }

          .register-illustration img {
            max-height: 140px;
          }

          .register-form-section {
            padding: 22px 17px 30px;
          }

          .register-heading {
            font-size: 23px;
          }

          .register-description {
            font-size: 13px;
          }

          .register-buttons {
            grid-template-columns: 1fr;
          }

          .register-button {
            width: 100%;
          }
        }

        /* Short landscape screens */

        @media (max-height: 650px) and (min-width: 901px) {
          .register-form-section {
            padding-top: 25px;
            padding-bottom: 25px;
          }

          .register-illustration img {
            max-height: 460px;
          }

          .register-logo {
            margin-bottom: 12px;
          }

          .register-logo img {
            width: 140px;
          }

          .register-description {
            margin-bottom: 18px;
          }

          .register-form {
            gap: 12px;
          }

          .register-input {
            height: 47px;
          }
        }
      `}</style>

      <div className="register-layout">

        <div className="register-illustration">
          <div className="register-illustration-inner">
            <img
              src={graphicImage}
              alt="Register illustration"
            />
          </div>
        </div>

        <div className="register-form-section">
          <div className="register-form-container">

            <div className="register-logo">
              <a href="/">
                <img
                  src={logoImage}
                  alt="Numora Logo"
                />
              </a>
            </div>

            <h3 className="register-heading">
              Start Learning with Your AI Math Tutor!
            </h3>

            <p className="register-description">
              Create your account and start improving your maths skills with AI.
            </p>

            <form onSubmit={handleSubmit} className="register-form">

              {error && (
                <p className="register-error" role="alert">
                  {error}
                </p>
              )}

              <div className="register-field">
                <label htmlFor="register-name">Full Name</label>
                <input
                  id="register-name"
                  className="register-input"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  autoComplete="name"
                  minLength={2}
                  maxLength={100}
                  required
                />
              </div>

              <div className="register-field">
                <label htmlFor="register-email">Email Address</label>
                <input
                  id="register-email"
                  className="register-input"
                  type="email"
                  name="email"
                  placeholder="Enter your email address"
                  autoComplete="email"
                  required
                />
              </div>

              <div className="register-field">
                <label htmlFor="register-password">Password</label>
                <input
                  id="register-password"
                  className="register-input"
                  type="password"
                  name="password"
                  placeholder="Create a password"
                  minLength={6}
                  maxLength={72}
                  autoComplete="new-password"
                  required
                />
              </div>

              <div className="register-field">
                <label htmlFor="grade">Your Grade</label>
                <select
                  id="grade"
                  name="grade"
                  className="register-input"
                  required
                  defaultValue=""
                >
                  <option value="" disabled>
                    Select your grade
                  </option>

                  {[1, 2, 3, 4, 5, 6].map((grade) => (
                    <option key={grade} value={grade}>
                      Grade {grade}
                    </option>
                  ))}
                </select>
              </div>

              <div className="register-buttons">

                <button
                  type="submit"
                  disabled={isLoading}
                  className="register-button register-button-primary"
                >
                  {isLoading ? 'Registering...' : 'Register'}
                </button>

                <a
                  href="/login"
                  className="register-button register-button-secondary"
                >
                  Login
                </a>

              </div>

            </form>

          </div>
        </div>

      </div>
    </div>
  );
};

export default Register;
