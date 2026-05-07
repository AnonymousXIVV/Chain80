import React, { useState, useContext, useEffect } from 'react';
import { Navigate, useNavigate, useLocation } from 'react-router-dom';
import './App.css';
import { DataContext } from './contexts/DataContext';
import { getLead } from '../api';
import { usePlatformSettings } from '../platformDefaults';

const LoginPage = () => {
  const { currentUser, login, register, impersonateLead } = useContext(DataContext);
  const platformSettingsState = usePlatformSettings();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const searchParams = new URLSearchParams(location.search);
  const clientEmail = searchParams.get('clientEmail') || '';
  const clientName = searchParams.get('clientName') || '';
  const clientPwdEncoded = searchParams.get('clientPwd') || '';
  const autoLogin = searchParams.get('autoLogin') === '1';
  const impersonateLeadId = searchParams.get('impersonateLeadId') || '';

  useEffect(() => {
    setError('');
  }, [mode]);

  useEffect(() => {
    if (clientEmail) {
      setEmail(clientEmail);
      if (clientName) {
        setName(clientName);
      }
    }
  }, [clientEmail, clientName]);

  useEffect(() => {
    // For impersonation we MUST run regardless of whether a previous user is cached;
    // otherwise the admin's "Enter Lead Account" button would silently redirect to
    // whatever account was last logged in.
    if (!impersonateLeadId && !(autoLogin && clientEmail)) return;
    // If we're already hydrated as the impersonated lead, just go to the dashboard.
    // Without this, clicking "Enter Lead Account" for the same lead twice in a row
    // would leave the spinner on screen forever because performImpersonation never runs.
    if (currentUser && currentUser.id === impersonateLeadId) {
      try { sessionStorage.removeItem('chainiq_impersonate_lead'); } catch (_) {}
      navigate('/dashboard', { replace: true });
      return;
    }

    const readStashedLead = (idToMatch) => {
      try {
        const raw = sessionStorage.getItem('chainiq_impersonate_lead');
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!idToMatch || parsed?.id === idToMatch) return parsed;
        return null;
      } catch (_) {
        return null;
      }
    };

    const performImpersonation = async () => {
      setLoading(true);
      try {
        if (impersonateLeadId) {
          // Prefer the live backend row (matches the freshest CRM state).
          // If that fails (token gone, network blip), fall back to the
          // sessionStorage stash the admin panel set just before redirecting.
          let lead = null;
          try {
            lead = await getLead(impersonateLeadId);
          } catch (apiErr) {
            console.warn('getLead API failed, using stashed lead:', apiErr);
          }
          if (!lead) lead = readStashedLead(impersonateLeadId);
          if (!lead) {
            // No real lead data available — refuse rather than enter a fake
            // "Lead Account". The admin should re-open the lead from the CRM
            // (which restages the row in sessionStorage and re-issues the
            // impersonation request).
            throw new Error('Lead data is no longer available. Please open the lead again from the CRM and click Enter.');
          }
          impersonateLead(lead);
          try { sessionStorage.removeItem('chainiq_impersonate_lead'); } catch (_) {}
          navigate('/dashboard');
          return;
        }

        // Legacy autoLogin path: try password login, fall back to impersonation by email.
        let pwd = 'password123';
        if (clientPwdEncoded) {
          try { pwd = atob(decodeURIComponent(clientPwdEncoded)); } catch { pwd = 'password123'; }
        }
        await login(clientEmail, pwd);
        navigate('/dashboard');
      } catch (impErr) {
        console.error('Impersonation failed:', impErr);
        setError('Unable to access lead account. Please try again from the CRM.');
        setLoading(false);
      }
    };

    performImpersonation();
  }, [autoLogin, clientEmail, clientPwdEncoded, clientName, impersonateLeadId, currentUser, login, impersonateLead, navigate]);

  if (currentUser && !impersonateLeadId && !(autoLogin && clientEmail)) {
    return <Navigate to="/dashboard" replace />;
  }

  if (impersonateLeadId || (autoLogin && clientEmail)) {
    return (
      <div className="login-loading">
        <div className="login-loading-content">
          <div className="login-spinner" />
          {error ? (
            <div className="login-error">{error}</div>
          ) : (
            <p className="login-loading-text">Accessing client account...</p>
          )}
        </div>
      </div>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({ name, email, password });
      }
      navigate('/dashboard');
    } catch (loginError) {
      setError(loginError?.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="login-title">{platformSettingsState.platformName || 'Chain-IQ'}</div>
          <h2 className="login-subtitle">
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </h2>
        </div>

        <div className="login-mode-toggle">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`login-mode-btn ${mode === 'login' ? 'active' : ''}`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`login-mode-btn ${mode === 'signup' ? 'active' : ''}`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <label className="login-label">
              <span className="login-label-text">Full Name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                className="login-input"
                autoComplete="name"
                required={mode === 'signup'}
              />
            </label>
          )}

          <label className="login-label">
            <span className="login-label-text">Email Address</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="john.doe@example.com"
              className="login-input"
              autoComplete="email"
              required
            />
          </label>

          <label className="login-label">
            <span className="login-label-text">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="login-input"
              required
              autoComplete="current-password"
            />
          </label>

          {error && (
            <div className="login-error-msg">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`login-submit-btn ${loading ? 'disabled' : ''}`}
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="login-footer">
          {mode === 'login'
            ? 'No account yet? Switch to Register above.'
            : 'Your account is created on the server with a secure password.'}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
