import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Header from '../components/Header';
import { Settings2, Key, Eye, EyeOff, CheckCircle, Save, Trash2, Bot, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import './Settings.css';

export default function Settings() {
  const { geminiKey, setGeminiKey, user, business, receipts, clearAlerts, setReceipts } = useApp();
  const [key, setKey] = useState(geminiKey || '');
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSaveKey = () => {
    if (!key.trim()) { toast.error('Please enter a valid API key'); return; }
    setGeminiKey(key.trim());
    setSaved(true);
    toast.success('Gemini API key saved!');
    setTimeout(() => setSaved(false), 2000);
  };

  const handleClearData = () => {
    if (window.confirm('Clear all receipt data? This cannot be undone.')) {
      localStorage.removeItem('taxsense_receipts');
      window.location.reload();
    }
  };

  return (
    <div>
      <Header title="Settings" subtitle="Configure TaxSense CDO — API Keys & Preferences" />
      <div className="page-wrapper">
        <div className="settings-layout animate-fade-in">

          {/* API Key */}
          <div className="card">
            <div className="card-header-row" style={{ marginBottom: 16 }}>
              <div>
                <h3 className="card-title">Google Gemini API Key</h3>
                <p className="card-subtitle">Required for AI agent features (Collector, Compliance, Document agents)</p>
              </div>
              <Key size={20} color="var(--accent-primary)" />
            </div>

            <div className="alert alert-info" style={{ marginBottom: 16, fontSize: 12 }}>
              <Info size={14} />
              <div>
                Get your free Gemini API key at <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-teal)' }}>aistudio.google.com</a>.
                The key is stored locally in your browser only — never sent to our servers.
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">API Key</label>
              <div className="input-with-icon" style={{ display: 'flex', gap: 8 }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <input
                    id="settings-apikey"
                    className="form-input"
                    type={showKey ? 'text' : 'password'}
                    placeholder="AIza..."
                    value={key}
                    onChange={(e) => { setKey(e.target.value); setSaved(false); }}
                    style={{ paddingRight: 42 }}
                  />
                  <button className="input-icon-btn" type="button" onClick={() => setShowKey(!showKey)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                    {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <button className={`btn ${saved ? 'btn-success' : 'btn-primary'}`} onClick={handleSaveKey}>
                  {saved ? <CheckCircle size={15} /> : <Save size={15} />}
                  {saved ? 'Saved!' : 'Save Key'}
                </button>
              </div>
            </div>

            {geminiKey && (
              <div className="key-status">
                <CheckCircle size={13} color="var(--accent-emerald)" />
                <span>API key is configured. AI agents are active.</span>
              </div>
            )}
          </div>

          {/* Agent Status */}
          <div className="card">
            <h3 className="card-title" style={{ marginBottom: 16 }}>AI Agent Status</h3>
            <div className="agent-status-list">
              {[
                { name: 'Collector Agent', desc: 'OCR + Gemini receipt data extraction', icon: '🔍', active: !!geminiKey },
                { name: 'Compliance Agent', desc: 'Revenue analysis & CDO audit assessment', icon: '🧠', active: !!geminiKey },
                { name: 'Document Agent', desc: 'Affidavit of Reduced Revenue drafting', icon: '📄', active: !!geminiKey },
                { name: 'Audit Shield', desc: 'Rule-based audit alert monitoring (always active)', icon: '🛡️', active: true },
              ].map(agent => (
                <div key={agent.name} className="agent-status-item">
                  <span className="agent-emoji">{agent.icon}</span>
                  <div className="agent-status-info">
                    <div className="agent-status-name">{agent.name}</div>
                    <div className="agent-status-desc">{agent.desc}</div>
                  </div>
                  <div className={`agent-status-dot ${agent.active ? 'dot-active' : 'dot-inactive'}`}>
                    <span />
                    {agent.active ? 'Active' : 'Needs API Key'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* System Info */}
          <div className="card">
            <h3 className="card-title" style={{ marginBottom: 16 }}>System Information</h3>
            <div className="sys-info-list">
              {[
                ['Logged In As', user?.name || '—'],
                ['Email', user?.email || '—'],
                ['Business Name', business?.name || 'Not configured'],
                ['Receipts in Database', receipts?.length || 0],
                ['Storage', 'Browser localStorage'],
                ['AI Engine', 'Google Gemini 2.0 Flash'],
                ['OCR Engine', 'Tesseract.js v5'],
                ['Platform', 'TaxSense CDO v1.0.0'],
                ['Target City', 'Cagayan de Oro, Philippines'],
                ['Compliance Year', '2026'],
              ].map(([label, value]) => (
                <div key={label} className="sys-info-item">
                  <span className="si-label">{label}</span>
                  <span className="si-value">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Danger Zone */}
          <div className="card card-danger-zone">
            <h3 className="card-title" style={{ color: 'var(--accent-rose)', marginBottom: 12 }}>Danger Zone</h3>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14 }}>
              These actions are irreversible. Please be sure before proceeding.
            </p>
            <button className="btn btn-danger" onClick={handleClearData}>
              <Trash2 size={14} /> Clear All Receipt Data
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
