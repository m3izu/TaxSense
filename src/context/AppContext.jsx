import { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext(null);

const STORAGE_KEYS = {
  USER: 'taxsense_user',
  RECEIPTS: 'taxsense_receipts',
  BUSINESS: 'taxsense_business',
  ALERTS: 'taxsense_alerts',
  GEMINI_KEY: 'taxsense_gemini_key',
};

const DEFAULT_BUSINESS = {
  name: '',
  owner: '',
  address: '',
  tin: '',
  bpld: '',
  sector: 'Food Service',
  prevYearRevenue: 0,
  currentYearRevenue: 0,
  employeeCount: 1,
  registeredSince: '2022',
};

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.USER)); } catch { return null; }
  });
  const [business, setBusiness] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.BUSINESS)) || DEFAULT_BUSINESS; } catch { return DEFAULT_BUSINESS; }
  });
  const [receipts, setReceipts] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.RECEIPTS)) || []; } catch { return []; }
  });
  const [alerts, setAlerts] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.ALERTS)) || []; } catch { return []; }
  });
  const [geminiKey, setGeminiKeyState] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.GEMINI_KEY) || '';
  });
  const [agentLog, setAgentLog] = useState([]);

  // Persist changes
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user)); }, [user]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.BUSINESS, JSON.stringify(business)); }, [business]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.RECEIPTS, JSON.stringify(receipts)); }, [receipts]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(alerts)); }, [alerts]);

  const setGeminiKey = (key) => {
    localStorage.setItem(STORAGE_KEYS.GEMINI_KEY, key);
    setGeminiKeyState(key);
  };

  const login = (userData) => setUser(userData);
  const logout = () => { setUser(null); };

  const addReceipt = (receipt) => {
    const newReceipt = { ...receipt, id: Date.now(), createdAt: new Date().toISOString() };
    setReceipts(prev => [newReceipt, ...prev]);
    return newReceipt;
  };

  const deleteReceipt = (id) => setReceipts(prev => prev.filter(r => r.id !== id));

  const updateBusiness = (data) => setBusiness(prev => ({ ...prev, ...data }));

  const addAlert = (alert) => {
    const newAlert = { ...alert, id: Date.now(), createdAt: new Date().toISOString(), read: false };
    setAlerts(prev => [newAlert, ...prev]);
  };

  const markAlertRead = (id) => setAlerts(prev => prev.map(a => a.id === id ? { ...a, read: true } : a));
  const clearAlerts = () => setAlerts([]);

  const logAgentAction = (agent, action, status = 'success') => {
    const entry = { agent, action, status, time: new Date().toLocaleTimeString('en-PH'), id: Date.now() };
    setAgentLog(prev => [entry, ...prev].slice(0, 50));
  };

  // Computed: Compliance metrics
  const prev = Number(business.prevYearRevenue) || 0;
  const curr = Number(business.currentYearRevenue) || 0;
  const growthRate = prev > 0 ? ((curr - prev) / prev) * 100 : 0;
  const projectedRevenue = prev * 1.10;
  const projectedTax = projectedRevenue * 0.02; // ~2% local business tax
  const actualTax = curr * 0.02;
  const taxDifference = projectedTax - actualTax;
  const isAuditRisk = growthRate <= 5 && prev > 0 && curr > 0;

  const totalRevenue = receipts
    .filter(r => r.type === 'income')
    .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);

  const unreadAlerts = alerts.filter(a => !a.read).length;

  return (
    <AppContext.Provider value={{
      user, login, logout,
      business, updateBusiness,
      receipts, addReceipt, deleteReceipt,
      alerts, addAlert, markAlertRead, clearAlerts, unreadAlerts,
      geminiKey, setGeminiKey,
      agentLog, logAgentAction,
      // Compliance computed
      growthRate, projectedRevenue, projectedTax, actualTax, taxDifference, isAuditRisk, totalRevenue,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
