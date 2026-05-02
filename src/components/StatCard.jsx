import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import './StatCard.css';

export default function StatCard({ title, value, subtitle, trend, trendLabel, gradient, icon: Icon, prefix = '' }) {
  const isPositive = trend > 0;
  const isNeutral = trend === 0 || trend === undefined;

  return (
    <div className={`stat-card ${gradient ? `stat-card--${gradient}` : ''}`}>
      <div className="stat-card-header">
        <div className="stat-card-icon">
          {Icon && <Icon size={20} />}
        </div>
        <div className="stat-card-trend">
          {!isNeutral && (
            <>
              {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              <span className={isPositive ? 'trend-up' : 'trend-down'}>
                {isPositive ? '+' : ''}{typeof trend === 'number' ? trend.toFixed(1) : trend}%
              </span>
            </>
          )}
        </div>
      </div>
      <div className="stat-card-value">{prefix}{value}</div>
      <div className="stat-card-title">{title}</div>
      {subtitle && <div className="stat-card-subtitle">{subtitle}</div>}
    </div>
  );
}
