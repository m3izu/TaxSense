import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Receipt, ShieldAlert, FileText,
  Calendar, Settings, LogOut, Brain, Bell, ChevronRight
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import './Sidebar.css';

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/scanner', icon: Receipt, label: 'Receipt Scanner' },
  { to: '/compliance', icon: Brain, label: 'Compliance Monitor' },
  { to: '/audit-shield', icon: ShieldAlert, label: 'Audit Shield' },
  { to: '/affidavit', icon: FileText, label: 'Affidavit Generator' },
  { to: '/calendar', icon: Calendar, label: 'CDO Calendar' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar() {
  const { user, logout, unreadAlerts, isAuditRisk } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">₱</div>
        <div className="logo-text">
          <span className="logo-name">TaxSense</span>
          <span className="logo-city">CDO</span>
        </div>
      </div>

      {/* Audit Risk Banner */}
      {isAuditRisk && (
        <div className="sidebar-audit-banner animate-pulse-glow">
          <ShieldAlert size={14} />
          <span>Audit Risk Detected</span>
        </div>
      )}

      {/* Navigation */}
      <nav className="sidebar-nav">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <Icon size={18} />
            <span>{label}</span>
            {to === '/audit-shield' && unreadAlerts > 0 && (
              <span className="nav-badge">{unreadAlerts}</span>
            )}
            {to === '/audit-shield' && isAuditRisk && unreadAlerts === 0 && (
              <span className="nav-badge nav-badge-warning">!</span>
            )}
            <ChevronRight size={14} className="nav-arrow" />
          </NavLink>
        ))}
      </nav>

      {/* User Card */}
      <div className="sidebar-footer">
        <div className="user-card">
          <div className="user-avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</div>
          <div className="user-info">
            <div className="user-name">{user?.name || 'Business Owner'}</div>
            <div className="user-role">MSME Operator</div>
          </div>
          <button className="btn btn-icon" onClick={handleLogout} title="Logout">
            <LogOut size={15} color="var(--text-muted)" />
          </button>
        </div>
      </div>
    </aside>
  );
}
