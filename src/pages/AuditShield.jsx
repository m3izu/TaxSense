import { useApp } from '../context/AppContext';
import Header from '../components/Header';
import {
  ShieldAlert, AlertTriangle, CheckCircle, Bell, BellOff,
  Trash2, Clock, ChevronRight, TrendingDown, FileText, Bot, Target
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import './AuditShield.css';

const ALERT_ICONS = {
  danger: AlertTriangle,
  warning: AlertTriangle,
  success: CheckCircle,
  info: Bell,
};

const CDO_RULES = [
  {
    rule: 'Section 6A, CDO Local Revenue Code',
    desc: 'The City Treasurer applies 10% annual growth as a standard baseline for computing local business tax on renewal.',
    threshold: '10%',
    status: 'active',
  },
  {
    rule: 'BPLD Guideline 2025-03',
    desc: 'Businesses may dispute the assumed growth by filing an Affidavit of Reduced Revenue within 30 days of assessment.',
    threshold: '30 days',
    status: 'actionable',
  },
  {
    rule: 'TaxSense Audit Alert Rule',
    desc: 'An automatic Audit Alert is triggered when actual growth is ≤5% — a deviation of 5+ percentage points from the 10% projection.',
    threshold: '≤5% growth',
    status: 'system',
  },
];

export default function AuditShield() {
  const { alerts, markAlertRead, clearAlerts, isAuditRisk, growthRate, taxDifference, business, agentLog } = useApp();
  const navigate = useNavigate();
  const formatPeso = (v) => `₱${Number(v).toLocaleString('en-PH', { maximumFractionDigits: 0 })}`;

  return (
    <div>
      <Header title="Audit Shield" subtitle="Compliance Agent — CDO BPLD Audit Protection System" />
      <div className="page-wrapper">

        {/* Shield Status Banner */}
        <div className={`shield-banner animate-fade-in ${isAuditRisk ? 'shield-banner--danger' : 'shield-banner--safe'}`}>
          <div className="shield-icon">
            <ShieldAlert size={28} />
          </div>
          <div className="shield-info">
            <h2 className="shield-title">
              {isAuditRisk ? '⚠️ AUDIT RISK DETECTED' : '✅ AUDIT SHIELD ACTIVE'}
            </h2>
            <p className="shield-desc">
              {isAuditRisk
                ? `${business.name || 'Your business'}'s actual growth of ${growthRate.toFixed(1)}% is ≤5% — the CDO Audit Alert has been triggered. The City Treasurer may apply the 10% projected growth to compute your local business tax.`
                : `Your business growth (${growthRate.toFixed(1)}%) is within acceptable range. No audit risk at this time.`}
            </p>
            {isAuditRisk && (
              <div className="shield-actions">
                <button className="btn btn-danger btn-sm" onClick={() => navigate('/affidavit')}>
                  <FileText size={14} /> Generate Affidavit of Reduced Revenue
                </button>
                <button className="btn btn-secondary btn-sm" onClick={() => navigate('/compliance')}>
                  View Full Analysis
                </button>
              </div>
            )}
          </div>
          {isAuditRisk && taxDifference > 0 && (
            <div className="shield-tax-risk">
              <div className="str-label">Potential Over-taxation</div>
              <div className="str-value">{formatPeso(taxDifference)}</div>
            </div>
          )}
        </div>

        <div className="audit-grid animate-fade-in">
          {/* Alerts Panel */}
          <div className="card">
            <div className="card-header-row">
              <div>
                <h3 className="card-title">Active Alerts ({alerts.length})</h3>
                <p className="card-subtitle">System notifications & audit warnings</p>
              </div>
              {alerts.length > 0 && (
                <button className="btn btn-secondary btn-sm" onClick={() => { clearAlerts(); toast.success('Alerts cleared'); }}>
                  <Trash2 size={13} /> Clear All
                </button>
              )}
            </div>

            {alerts.length === 0 ? (
              <div className="empty-state">
                <BellOff size={36} color="var(--text-muted)" />
                <p>No alerts. Your business is compliant!</p>
              </div>
            ) : (
              <div className="alert-list">
                {alerts.map(alert => {
                  const Icon = ALERT_ICONS[alert.type] || Bell;
                  return (
                    <div key={alert.id} className={`alert-item alert-item--${alert.type} ${alert.read ? 'alert-item--read' : ''}`}>
                      <Icon size={16} className="alert-item-icon" />
                      <div className="alert-item-content">
                        <div className="alert-item-title">{alert.title}</div>
                        <div className="alert-item-msg">{alert.message}</div>
                        <div className="alert-item-time">
                          <Clock size={10} />
                          {new Date(alert.createdAt).toLocaleString('en-PH')}
                        </div>
                      </div>
                      {!alert.read && (
                        <button className="btn btn-icon" onClick={() => markAlertRead(alert.id)} title="Mark as read">
                          <CheckCircle size={14} color="var(--text-muted)" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* CDO Rules Reference */}
          <div>
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="card-header-row" style={{ marginBottom: 14 }}>
                <div>
                  <h3 className="card-title">CDO Compliance Rules</h3>
                  <p className="card-subtitle">Hyper-local ordinance reference</p>
                </div>
                <span className="badge badge-info"><Bot size={10} /> Compliance Agent</span>
              </div>
              <div className="rules-list">
                {CDO_RULES.map((rule, i) => (
                  <div key={i} className="rule-item">
                    <div className={`rule-status rule-status--${rule.status}`}>
                      {rule.status === 'active' ? 'Active' : rule.status === 'actionable' ? 'Actionable' : 'System'}
                    </div>
                    <div className="rule-name">{rule.rule}</div>
                    <div className="rule-desc">{rule.desc}</div>
                    <div className="rule-threshold">
                      <Target size={11} />
                      Threshold: <strong>{rule.threshold}</strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Agent Log */}
            <div className="card">
              <h3 className="card-title" style={{ marginBottom: 12 }}>Agent Activity Log</h3>
              {agentLog.length === 0 ? (
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No agent activity yet.</p>
              ) : (
                <div className="agent-log">
                  {agentLog.slice(0, 10).map(entry => (
                    <div key={entry.id} className="log-entry">
                      <span className={`log-dot log-dot--${entry.status}`} />
                      <span className="log-agent">{entry.agent}</span>
                      <span className="log-action">{entry.action}</span>
                      <span className="log-time">{entry.time}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
