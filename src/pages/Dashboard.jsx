import { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import Header from '../components/Header';
import StatCard from '../components/StatCard';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend
} from 'recharts';
import {
  Wallet, TrendingUp, ShieldAlert, Receipt, Brain, AlertTriangle,
  CheckCircle, Clock, ArrowRight, Zap
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

const MONTHLY_LABELS = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

function generateMonthlyData(annual) {
  const base = annual / 12;
  return MONTHLY_LABELS.map((month, i) => ({
    month,
    actual: Math.round(base * (0.7 + Math.random() * 0.6)),
    projected: Math.round(base * (1 + (i * 0.008))),
  }));
}

const QUICK_ACTIONS = [
  { label: 'Scan Receipt', icon: Receipt, to: '/scanner', color: 'primary' },
  { label: 'Run Analysis', icon: Brain, to: '/compliance', color: 'teal' },
  { label: 'View Alerts', icon: ShieldAlert, to: '/audit-shield', color: 'rose' },
  { label: 'Generate Affidavit', icon: Zap, to: '/affidavit', color: 'emerald' },
];

const CDO_DEADLINES = [
  { date: 'Jan 1–20', label: 'Business Permit Renewal (One-Stop-Shop)', status: 'upcoming', priority: 'high' },
  { date: 'Jan 31', label: 'Monthly VAT Declaration (BIR Form 2550M)', status: 'upcoming', priority: 'medium' },
  { date: 'Apr 15', label: 'Annual Income Tax Return (BIR Form 1701)', status: 'done', priority: 'high' },
  { date: 'Jul 20', label: 'Quarterly BIR Filing (2nd Quarter)', status: 'upcoming', priority: 'medium' },
  { date: 'Oct 20', label: 'Quarterly BIR Filing (3rd Quarter)', status: 'upcoming', priority: 'low' },
];

export default function Dashboard() {
  const { business, receipts, growthRate, projectedRevenue, isAuditRisk, actualTax, projectedTax, taxDifference, totalRevenue, addAlert } = useApp();
  const navigate = useNavigate();

  const prev = Number(business.prevYearRevenue) || 0;
  const curr = Number(business.currentYearRevenue) || 0;
  const chartData = generateMonthlyData(curr || 500000);
  const receiptCount = receipts.length;

  useEffect(() => {
    if (isAuditRisk) {
      addAlert({
        type: 'danger',
        title: 'Audit Risk Detected',
        message: `Your growth rate of ${growthRate.toFixed(1)}% is below the 5% threshold. CDO City Treasurer may apply assumed 10% growth. Generate an Affidavit of Reduced Revenue.`,
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuditRisk]);

  const formatPeso = (v) => `₱${Number(v).toLocaleString('en-PH', { maximumFractionDigits: 0 })}`;

  return (
    <div>
      <Header title="Dashboard" subtitle="TaxSense CDO — MSME Compliance Overview" />
      <div className="page-wrapper">

        {/* Audit Risk Banner */}
        {isAuditRisk && (
          <div className="dashboard-alert-banner animate-fade-in">
            <AlertTriangle size={20} />
            <div>
              <strong>⚠️ AUDIT RISK ALERT:</strong> Your actual revenue growth ({growthRate.toFixed(1)}%) is below the CDO 10% projected threshold.
              The City Treasurer may apply assumed revenue for your business permit renewal.
            </div>
            <button className="btn btn-danger btn-sm" onClick={() => navigate('/affidavit')}>
              Generate Affidavit <ArrowRight size={14} />
            </button>
          </div>
        )}

        {/* Stat Cards */}
        <div className="grid grid-4 animate-fade-in" style={{ marginBottom: 24 }}>
          <StatCard
            title="Current Year Revenue"
            value={formatPeso(curr)}
            subtitle="Declared gross receipts"
            trend={growthRate}
            gradient="primary"
            icon={Wallet}
          />
          <StatCard
            title="Actual Growth Rate"
            value={`${growthRate.toFixed(1)}%`}
            subtitle="vs. CDO 10% projection"
            trend={growthRate - 10}
            gradient={isAuditRisk ? 'rose' : 'emerald'}
            icon={TrendingUp}
          />
          <StatCard
            title="Scanned Receipts"
            value={receiptCount}
            subtitle="Documents processed"
            gradient="teal"
            icon={Receipt}
          />
          <StatCard
            title="Est. Tax Overpayment"
            value={taxDifference > 0 ? formatPeso(taxDifference) : '₱0'}
            subtitle="If assumed 10% growth applied"
            gradient={taxDifference > 0 ? 'amber' : 'emerald'}
            icon={ShieldAlert}
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-2" style={{ marginBottom: 24 }}>
          {/* Revenue Chart */}
          <div className="card animate-fade-in">
            <div className="card-header-row">
              <div>
                <h3 className="card-title">Revenue vs. Projected</h3>
                <p className="card-subtitle">Monthly actual vs. CDO 10% projection</p>
              </div>
              <span className={`badge ${isAuditRisk ? 'badge-danger' : 'badge-success'}`}>
                {isAuditRisk ? 'At Risk' : 'On Track'}
              </span>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorProj" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `₱${(v/1000).toFixed(0)}k`} />
                <Tooltip
                  contentStyle={{ background: '#141628', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 8, fontSize: 12 }}
                  formatter={(v) => [`₱${v.toLocaleString()}`, '']}
                />
                <Area type="monotone" dataKey="actual" name="Actual" stroke="#6366f1" fill="url(#colorActual)" strokeWidth={2} dot={false} />
                <Area type="monotone" dataKey="projected" name="Projected (CDO 10%)" stroke="#f59e0b" fill="url(#colorProj)" strokeWidth={2} dot={false} strokeDasharray="5 3" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Tax Comparison */}
          <div className="card animate-fade-in">
            <div className="card-header-row">
              <div>
                <h3 className="card-title">Tax Liability Comparison</h3>
                <p className="card-subtitle">Actual tax vs. CDO assumed tax</p>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={[{
                name: 'Local Business Tax',
                'Actual Tax': Math.round(actualTax),
                'CDO Assumed Tax': Math.round(projectedTax),
              }]} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `₱${(v/1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: '#141628', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 8, fontSize: 12 }} formatter={v => `₱${v.toLocaleString()}`} />
                <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
                <Bar dataKey="Actual Tax" fill="#6366f1" radius={[6,6,0,0]} />
                <Bar dataKey="CDO Assumed Tax" fill="#f59e0b" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
            {taxDifference > 0 && (
              <div className="tax-diff-note">
                <AlertTriangle size={13} color="var(--accent-amber)" />
                <span>Potential over-taxation: <strong>{formatPeso(taxDifference)}</strong></span>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-2">
          {/* Quick Actions */}
          <div className="card animate-fade-in">
            <h3 className="card-title" style={{ marginBottom: 16 }}>Quick Actions</h3>
            <div className="quick-actions">
              {QUICK_ACTIONS.map(({ label, icon: Icon, to, color }) => (
                <button key={to} className={`quick-action quick-action--${color}`} onClick={() => navigate(to)}>
                  <div className="quick-action-icon"><Icon size={18} /></div>
                  <span>{label}</span>
                  <ArrowRight size={14} className="quick-action-arrow" />
                </button>
              ))}
            </div>
          </div>

          {/* CDO Deadlines */}
          <div className="card animate-fade-in">
            <h3 className="card-title" style={{ marginBottom: 16 }}>CDO Fiscal Calendar</h3>
            <div className="deadline-list">
              {CDO_DEADLINES.map((d, i) => (
                <div key={i} className="deadline-item">
                  <div className={`deadline-dot deadline-dot--${d.priority}`} />
                  <div className="deadline-info">
                    <span className="deadline-label">{d.label}</span>
                    <span className="deadline-date">{d.date}</span>
                  </div>
                  {d.status === 'done'
                    ? <CheckCircle size={14} color="var(--accent-emerald)" />
                    : <Clock size={14} color="var(--text-muted)" />}
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
