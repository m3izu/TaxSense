import { useApp } from '../context/AppContext';
import { Bell, BellOff, X } from 'lucide-react';
import './Header.css';

export default function Header({ title, subtitle }) {
  const { alerts, unreadAlerts, markAlertRead } = useApp();
  const now = new Date().toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <header className="header">
      <div className="header-left">
        <h1 className="header-title">{title}</h1>
        {subtitle && <p className="header-subtitle">{subtitle}</p>}
      </div>
      <div className="header-right">
        <span className="header-date">{now}</span>
        <div className="header-badge badge badge-primary">
          CDO Metro 2026
        </div>
      </div>
    </header>
  );
}
