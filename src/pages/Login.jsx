import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ShieldCheck, Eye, EyeOff, Loader2 } from 'lucide-react';
import './Login.css';

const DEMO_ACCOUNTS = [
  { name: 'Maria Santos', email: 'maria@shawarma.cdo', password: 'demo1234', business: 'Santos Shawarma House' },
  { name: 'Juan dela Cruz', email: 'juan@retail.cdo', password: 'demo1234', business: 'CDO Mini Mart' },
];

export default function Login() {
  const { login } = useApp();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', business: '' });

  const set = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 900));

    if (isRegister) {
      if (!form.name || !form.email || !form.password) {
        setError('Please fill in all required fields.'); setLoading(false); return;
      }
      const user = { name: form.name, email: form.email, business: form.business };
      login(user);
      navigate('/dashboard');
    } else {
      const found = DEMO_ACCOUNTS.find(a => a.email === form.email && a.password === form.password);
      if (!found) {
        // Allow any email/password for prototype
        if (form.email && form.password) {
          login({ name: form.email.split('@')[0], email: form.email, business: 'My Business' });
          navigate('/dashboard');
        } else {
          setError('Please enter your email and password.');
        }
      } else {
        login({ name: found.name, email: found.email, business: found.business });
        navigate('/dashboard');
      }
    }
    setLoading(false);
  };

  const loginDemo = (acc) => {
    setForm({ name: acc.name, email: acc.email, password: acc.password, business: acc.business });
  };

  return (
    <div className="login-page">
      {/* Background */}
      <div className="login-bg">
        <div className="login-bg-orb login-bg-orb-1" />
        <div className="login-bg-orb login-bg-orb-2" />
        <div className="login-bg-orb login-bg-orb-3" />
      </div>

      <div className="login-container">
        {/* Left Panel */}
        <div className="login-hero">
          <div className="login-hero-content">
            <div className="login-logo animate-float">
              <span>₱</span>
            </div>
            <h1 className="login-hero-title">TaxSense CDO</h1>
            <p className="login-hero-tagline">
              Agentic AI Tax Compliance for MSMEs in Metropolitan Cagayan de Oro
            </p>
            <div className="login-features">
              {[
                { icon: '🤖', label: 'AI Receipt Processing' },
                { icon: '🛡️', label: 'Audit Shield Protection' },
                { icon: '📄', label: 'Auto Affidavit Generation' },
                { icon: '📅', label: 'CDO Fiscal Calendar' },
              ].map(f => (
                <div key={f.label} className="login-feature-item">
                  <span>{f.icon}</span>
                  <span>{f.label}</span>
                </div>
              ))}
            </div>
            <div className="login-hero-badge">
              <ShieldCheck size={14} />
              Powered by Google Gemini · Tesseract OCR
            </div>
          </div>
        </div>

        {/* Right Panel — Form */}
        <div className="login-form-panel">
          <div className="login-form-card animate-fade-in">
            <div className="login-form-header">
              <h2>{isRegister ? 'Create Account' : 'Welcome Back'}</h2>
              <p>{isRegister ? 'Register your MSME business' : 'Sign in to your TaxSense account'}</p>
            </div>

            {/* Demo Accounts */}
            {!isRegister && (
              <div className="login-demo-section">
                <p className="login-demo-label">Quick Demo Login:</p>
                <div className="login-demo-accounts">
                  {DEMO_ACCOUNTS.map(acc => (
                    <button key={acc.email} className="login-demo-btn" onClick={() => loginDemo(acc)}>
                      <span className="demo-avatar">{acc.name[0]}</span>
                      <span>{acc.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="login-form">
              {isRegister && (
                <>
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input id="login-name" className="form-input" type="text" placeholder="e.g., Maria Santos" value={form.name} onChange={set('name')} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Business Name</label>
                    <input id="login-business" className="form-input" type="text" placeholder="e.g., Santos Shawarma House" value={form.business} onChange={set('business')} />
                  </div>
                </>
              )}

              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input id="login-email" className="form-input" type="email" placeholder="you@business.com" value={form.email} onChange={set('email')} />
              </div>

              <div className="form-group">
                <label className="form-label">Password *</label>
                <div className="input-with-icon">
                  <input id="login-password" className="form-input" type={showPass ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={set('password')} />
                  <button type="button" className="input-icon-btn" onClick={() => setShowPass(!showPass)}>
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {error && <div className="alert alert-danger"><span>{error}</span></div>}

              <button id="login-submit" type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}>
                {loading ? <Loader2 size={18} className="animate-spin" /> : null}
                {loading ? 'Authenticating...' : (isRegister ? 'Create Account' : 'Sign In')}
              </button>
            </form>

            <div className="login-toggle">
              {isRegister ? 'Already have an account?' : "Don't have an account?"}
              <button onClick={() => { setIsRegister(!isRegister); setError(''); }}>
                {isRegister ? 'Sign In' : 'Register'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
