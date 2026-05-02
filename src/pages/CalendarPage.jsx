import Header from '../components/Header';
import { Calendar, Clock, AlertTriangle, CheckCircle, Info, Flame } from 'lucide-react';
import './CalendarPage.css';

const FISCAL_EVENTS = [
  // January
  { month: 'January', day: '1–20', label: 'Business Permit Renewal — One-Stop-Shop', detail: 'Submit to CDO BPLD: Application form, COR, financial statements, barangay clearance, fire safety certificate.', priority: 'critical', category: 'BPLD', done: false },
  { month: 'January', day: '20', label: 'VAT Declaration — BIR Form 2550M (Dec)', detail: 'Monthly VAT return for December of the previous year.', priority: 'high', category: 'BIR', done: false },
  { month: 'January', day: '25', label: 'Withholding Tax — BIR Form 1601-C', detail: 'Monthly remittance of withholding taxes on compensation.', priority: 'medium', category: 'BIR', done: false },
  // February
  { month: 'February', day: '28', label: 'Alphalist of Employees — BIR Form 1604-C', detail: 'Annual information return of income taxes withheld.', priority: 'high', category: 'BIR', done: false },
  // March
  { month: 'March', day: '31', label: '1st Quarter BIR Filing (Form 1701Q)', detail: 'Quarterly income tax return for self-employed individuals.', priority: 'high', category: 'BIR', done: false },
  // April
  { month: 'April', day: '15', label: 'Annual Income Tax Return — BIR Form 1701', detail: 'Annual income tax return for individuals. Include all gross receipts.', priority: 'critical', category: 'BIR', done: true },
  // June
  { month: 'June', day: '30', label: '2nd Quarter BIR Filing (Form 1701Q)', detail: 'Quarterly income tax return — 2nd quarter.', priority: 'high', category: 'BIR', done: false },
  // July
  { month: 'July', day: '20', label: 'VAT Declaration — 2nd Quarter (2550Q)', detail: 'Quarterly VAT return for April–June.', priority: 'high', category: 'BIR', done: false },
  // September
  { month: 'September', day: '30', label: '3rd Quarter BIR Filing (Form 1701Q)', detail: '3rd quarter income tax return.', priority: 'medium', category: 'BIR', done: false },
  // October
  { month: 'October', day: '20', label: 'VAT Declaration — 3rd Quarter (2550Q)', detail: 'Quarterly VAT return for July–September.', priority: 'medium', category: 'BIR', done: false },
  // November
  { month: 'November', day: '15', label: 'CDO BPLD — Pre-Assessment Notice', detail: 'CDO City Treasurer issues pre-assessment for upcoming renewal. Review your gross receipts now!', priority: 'high', category: 'BPLD', done: false },
  // December
  { month: 'December', day: '31', label: 'Year-End Revenue Summary', detail: 'Compile all gross receipts and prepare financial statements for January renewal.', priority: 'critical', category: 'Preparation', done: false },
];

const PRIORITY_CONFIG = {
  critical: { color: 'rose', label: 'Critical', icon: Flame },
  high: { color: 'amber', label: 'High', icon: AlertTriangle },
  medium: { color: 'primary', label: 'Medium', icon: Info },
  low: { color: 'teal', label: 'Low', icon: Info },
};

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const CURRENT_MONTH = new Date().toLocaleString('en', { month: 'long' });

export default function CalendarPage() {
  const upcoming = FISCAL_EVENTS.filter(e => !e.done);
  const critical = upcoming.filter(e => e.priority === 'critical');

  return (
    <div>
      <Header title="CDO Fiscal Calendar" subtitle="2026 Tax Deadlines — Cagayan de Oro City BPLD & BIR" />
      <div className="page-wrapper">

        {/* Critical Alerts */}
        {critical.length > 0 && (
          <div className="calendar-critical-row animate-fade-in">
            {critical.map((e, i) => (
              <div key={i} className="critical-card">
                <Flame size={18} color="var(--accent-rose)" />
                <div>
                  <div className="cc-label">CRITICAL: {e.month} {e.day}</div>
                  <div className="cc-name">{e.label}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Calendar Grid */}
        <div className="calendar-months animate-fade-in">
          {MONTHS.map(month => {
            const events = FISCAL_EVENTS.filter(e => e.month === month);
            if (events.length === 0) return null;
            const isCurrent = month === CURRENT_MONTH;

            return (
              <div key={month} className={`month-section ${isCurrent ? 'month-section--current' : ''}`}>
                <div className="month-header">
                  <Calendar size={14} />
                  <span>{month}</span>
                  {isCurrent && <span className="current-badge">Current</span>}
                  <span className="month-event-count">{events.length} deadline{events.length > 1 ? 's' : ''}</span>
                </div>
                <div className="month-events">
                  {events.map((ev, i) => {
                    const { color, icon: Icon } = PRIORITY_CONFIG[ev.priority] || PRIORITY_CONFIG.medium;
                    return (
                      <div key={i} className={`event-item event-item--${color} ${ev.done ? 'event-item--done' : ''}`}>
                        <div className="event-date-col">
                          <span className="event-day">{ev.day}</span>
                          <span className="event-cat">{ev.category}</span>
                        </div>
                        <div className="event-content">
                          <div className="event-title">
                            {ev.done && <CheckCircle size={12} color="var(--accent-emerald)" />}
                            {ev.label}
                          </div>
                          <div className="event-detail">{ev.detail}</div>
                        </div>
                        <span className={`badge badge-${color === 'rose' ? 'danger' : color === 'amber' ? 'warning' : color === 'primary' ? 'primary' : 'info'}`}>
                          <Icon size={9} />
                          {PRIORITY_CONFIG[ev.priority]?.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* CDO BPLD Note */}
        <div className="alert alert-info animate-fade-in" style={{ marginTop: 20 }}>
          <Info size={16} />
          <div>
            <strong>CDO One-Stop-Shop Reminder:</strong> The January 1–20 Business Permit Renewal is the most critical deadline for all CDO MSMEs.
            Prepare your gross receipts, financial statements, and Affidavit of Reduced Revenue (if applicable) in advance.
            The CDO BPLD office is located at: <strong>Session Road, Divisoria area, Cagayan de Oro City</strong>.
          </div>
        </div>

      </div>
    </div>
  );
}
