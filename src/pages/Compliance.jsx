import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Header from '../components/Header';
import { analyzeCompliance } from '../services/geminiService';
import {
  Brain, Loader2, TrendingUp, TrendingDown, AlertTriangle,
  CheckCircle, Target, BarChart2, Bot, RefreshCw
} from 'lucide-react';
import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from 'recharts';
import toast from 'react-hot-toast';
import './Compliance.css';

export default function Compliance() {
  const { business, receipts, growthRate, projectedRevenue, actualTax, projectedTax, taxDifference, isAuditRisk, updateBusiness, geminiKey, logAgentAction } = useApp();
  const [analysis, setAnalysis] = useState('');
  const [loading, setLoading] = useState(false);

  const prev = Number(business.prevYearRevenue) || 0;
  const curr = Number(business.currentYearRevenue) || 0;
  const deviation = growthRate - 10;
  const growthScore = Math.min(100, Math.max(0, (growthRate / 10) * 100));

  const handleAnalyze = async () => {
    if (!geminiKey) {
      toast.error('Please add your Gemini API key in Settings first');
      return;
    }
    setLoading(true);
    logAgentAction('Compliance Agent', 'Starting revenue analysis...', 'running');
    try {
      const result = await analyzeCompliance(geminiKey, business, receipts, growthRate, isAuditRisk);
      setAnalysis(result);
      logAgentAction('Compliance Agent', 'Analysis complete', 'success');
      toast.success('Compliance analysis complete!');
    } catch (err) {
      toast.error('Analysis failed: ' + err.message);
      logAgentAction('Compliance Agent', 'Analysis failed: ' + err.message, 'error');
    }
    setLoading(false);
  };

  const formatPeso = (v) => `₱${Number(v).toLocaleString('en-PH', { maximumFractionDigits: 0 })}`;
  const setField = (f) => (e) => updateBusiness({ [f]: e.target.value });

  const gaugeData = [{ name: 'Growth', value: Math.abs(growthScore), fill: isAuditRisk ? '#f43f5e' : '#10b981' }];

  return (
    <div>
      <Header title="Compliance Monitor" subtitle="Compliance Agent — Revenue Analysis & CDO BPLD Audit Readiness" />
      <div className="page-wrapper">

        {/* Business Profile Form */}
        <div className="card animate-fade-in" style={{ marginBottom: 20 }}>
          <div className="card-header-row">
            <div>
              <h3 className="card-title">Business Revenue Profile</h3>
              <p className="card-subtitle">Enter your CDO MSME's revenue data for compliance analysis</p>
            </div>
            <span className="badge badge-info"><Bot size={10} /> Compliance Agent</span>
          </div>
          <div className="grid grid-4" style={{ gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Business Name</label>
              <input className="form-input" placeholder="e.g., Santos Shawarma House" value={business.name} onChange={setField('name')} />
            </div>
            <div className="form-group">
              <label className="form-label">Owner Name</label>
              <input className="form-input" placeholder="Full name" value={business.owner} onChange={setField('owner')} />
            </div>
            <div className="form-group">
              <label className="form-label">Business Sector</label>
              <select className="form-select" value={business.sector} onChange={setField('sector')}>
                {['Food Service', 'Retail', 'BPO Support', 'Services', 'Manufacturing', 'Other'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">BPLD Permit No.</label>
              <input className="form-input" placeholder="e.g., CDO-2025-00123" value={business.bpld} onChange={setField('bpld')} />
            </div>
            <div className="form-group">
              <label className="form-label">Previous Year Revenue (₱)</label>
              <input className="form-input" type="number" placeholder="0" value={business.prevYearRevenue} onChange={setField('prevYearRevenue')} />
            </div>
            <div className="form-group">
              <label className="form-label">Current Year Revenue (₱)</label>
              <input className="form-input" type="number" placeholder="0" value={business.currentYearRevenue} onChange={setField('currentYearRevenue')} />
            </div>
            <div className="form-group">
              <label className="form-label">BIR TIN</label>
              <input className="form-input" placeholder="000-000-000" value={business.tin} onChange={setField('tin')} />
            </div>
            <div className="form-group">
              <label className="form-label">Business Address</label>
              <input className="form-input" placeholder="Cagayan de Oro City" value={business.address} onChange={setField('address')} />
            </div>
          </div>
        </div>

        {/* Compliance Metrics */}
        <div className="grid grid-3 animate-fade-in" style={{ marginBottom: 20 }}>
          {/* Gauge */}
          <div className="card compliance-gauge-card">
            <h3 className="card-title" style={{ marginBottom: 0 }}>Growth Score</h3>
            <p className="card-subtitle">Relative to CDO 10% threshold</p>
            <ResponsiveContainer width="100%" height={160}>
              <RadialBarChart innerRadius="70%" outerRadius="90%" data={gaugeData} startAngle={180} endAngle={0}>
                <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                <RadialBar background dataKey="value" cornerRadius={10} fill={isAuditRisk ? '#f43f5e' : '#10b981'} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="gauge-label">
              <span className={`gauge-value ${isAuditRisk ? 'gauge-value--danger' : 'gauge-value--success'}`}>
                {growthRate.toFixed(1)}%
              </span>
              <span className="gauge-sub">Actual Growth</span>
            </div>
            <div className={`compliance-status-badge ${isAuditRisk ? 'status-danger' : 'status-success'}`}>
              {isAuditRisk ? <><AlertTriangle size={14} /> Audit Risk</> : <><CheckCircle size={14} /> Compliant</>}
            </div>
          </div>

          {/* Revenue Breakdown */}
          <div className="card">
            <h3 className="card-title">Revenue Breakdown</h3>
            <div className="revenue-breakdown">
              <div className="rb-item">
                <span className="rb-label">Prev. Year Revenue</span>
                <span className="rb-value">{formatPeso(prev)}</span>
              </div>
              <div className="rb-item">
                <span className="rb-label">Current Year Revenue</span>
                <span className="rb-value">{formatPeso(curr)}</span>
              </div>
              <div className="rb-divider" />
              <div className="rb-item">
                <span className="rb-label">CDO Projected (10%)</span>
                <span className="rb-value rb-value--amber">{formatPeso(projectedRevenue)}</span>
              </div>
              <div className="rb-item">
                <span className="rb-label">Revenue Shortfall</span>
                <span className={`rb-value ${projectedRevenue > curr ? 'rb-value--rose' : 'rb-value--emerald'}`}>
                  {projectedRevenue > curr ? '-' : '+'}{formatPeso(Math.abs(projectedRevenue - curr))}
                </span>
              </div>
              <div className="rb-item">
                <span className="rb-label">Growth Deviation</span>
                <span className={`rb-value ${deviation < 0 ? 'rb-value--rose' : 'rb-value--emerald'}`}>
                  {deviation > 0 ? '+' : ''}{deviation.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>

          {/* Tax Impact */}
          <div className="card">
            <h3 className="card-title">Tax Impact Analysis</h3>
            <div className="revenue-breakdown">
              <div className="rb-item">
                <span className="rb-label">Actual Local Business Tax (~2%)</span>
                <span className="rb-value rb-value--emerald">{formatPeso(actualTax)}</span>
              </div>
              <div className="rb-item">
                <span className="rb-label">CDO Assumed Tax (projected)</span>
                <span className="rb-value rb-value--amber">{formatPeso(projectedTax)}</span>
              </div>
              <div className="rb-divider" />
              <div className="rb-item">
                <span className="rb-label">Potential Over-taxation</span>
                <span className={`rb-value ${taxDifference > 0 ? 'rb-value--rose' : 'rb-value--emerald'}`}>
                  {taxDifference > 0 ? formatPeso(taxDifference) : '₱0 (No risk)'}
                </span>
              </div>
              <div className="rb-item">
                <span className="rb-label">Audit Alert Threshold</span>
                <span className="rb-value">Growth ≤ 5%</span>
              </div>
              <div className="rb-item">
                <span className="rb-label">Current Status</span>
                <span className={`rb-value ${isAuditRisk ? 'rb-value--rose' : 'rb-value--emerald'}`}>
                  {isAuditRisk ? '⚠️ ALERT TRIGGERED' : '✅ Safe'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* AI Analysis */}
        <div className="card animate-fade-in">
          <div className="card-header-row">
            <div>
              <h3 className="card-title">AI Compliance Analysis</h3>
              <p className="card-subtitle">Powered by Google Gemini — CDO Local Revenue Code context</p>
            </div>
            <button className="btn btn-primary btn-sm" onClick={handleAnalyze} disabled={loading}>
              {loading ? <Loader2 size={14} className="animate-spin" /> : <Brain size={14} />}
              {loading ? 'Analyzing...' : 'Run Analysis'}
            </button>
          </div>

          {loading && (
            <div className="analysis-loading">
              <Loader2 size={24} className="animate-spin" color="var(--accent-primary)" />
              <div>
                <p>Compliance Agent is analyzing your revenue data...</p>
                <span>Checking against CDO Local Revenue Code and BPLD guidelines</span>
              </div>
            </div>
          )}

          {analysis && !loading && (
            <div className="analysis-result">
              <div className="analysis-badge">
                <Bot size={14} /> Compliance Agent Report
              </div>
              <pre className="analysis-text">{analysis}</pre>
            </div>
          )}

          {!analysis && !loading && (
            <div className="empty-state" style={{ padding: '30px 0' }}>
              <Brain size={36} color="var(--text-muted)" />
              <p>Click "Run Analysis" to get a comprehensive compliance assessment</p>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Requires Gemini API key in Settings</span>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
