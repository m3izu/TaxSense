import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useApp } from '../context/AppContext';
import Header from '../components/Header';
import { extractTextFromImage } from '../services/ocrService';
import { extractReceiptData } from '../services/geminiService';
import {
  Upload, FileImage, Loader2, CheckCircle, X, Receipt,
  Plus, Trash2, TrendingUp, TrendingDown, Eye, Bot
} from 'lucide-react';
import toast from 'react-hot-toast';
import './Scanner.css';

const TYPE_COLORS = { income: 'success', expense: 'danger' };
const CATEGORIES = ['Food & Beverage', 'Office Supplies', 'Utilities', 'Rent', 'Services', 'Sales', 'Other'];

export default function Scanner() {
  const { receipts, addReceipt, deleteReceipt, geminiKey, logAgentAction } = useApp();
  const [processing, setProcessing] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [preview, setPreview] = useState(null);
  const [extracted, setExtracted] = useState(null);
  const [manualForm, setManualForm] = useState({ vendor: '', date: '', amount: '', description: '', type: 'income', category: 'Sales' });
  const [mode, setMode] = useState('upload'); // 'upload' | 'manual'
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const onDrop = useCallback(async (files) => {
    const file = files[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setProcessing(true);
    setOcrProgress(0);
    setExtracted(null);

    try {
      logAgentAction('Collector Agent', 'Starting OCR extraction...', 'running');
      toast.loading('🔍 Running OCR scan...', { id: 'ocr' });

      const rawText = await extractTextFromImage(file, setOcrProgress);
      toast.loading('🤖 Collector Agent analyzing text...', { id: 'ocr' });

      if (!geminiKey) {
        // Fallback: show raw OCR text
        setExtracted({ vendor: 'Unknown', date: new Date().toISOString().split('T')[0], amount: 0, description: rawText.slice(0, 100), type: 'income', category: 'Other', rawText });
        toast.success('OCR complete! (Add Gemini API key in Settings for AI extraction)', { id: 'ocr' });
        logAgentAction('Collector Agent', 'OCR complete (no API key for AI parsing)', 'warning');
      } else {
        const data = await extractReceiptData(geminiKey, rawText);
        setExtracted({ ...data, rawText });
        toast.success('✅ Receipt data extracted!', { id: 'ocr' });
        logAgentAction('Collector Agent', `Extracted: ${data.vendor} — ₱${data.amount}`, 'success');
      }
    } catch (err) {
      toast.error('OCR failed: ' + err.message, { id: 'ocr' });
      logAgentAction('Collector Agent', 'OCR extraction failed: ' + err.message, 'error');
    }
    setProcessing(false);
  }, [geminiKey, logAgentAction]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.bmp', '.tiff', '.webp'] },
    multiple: false,
  });

  const handleSaveExtracted = () => {
    if (!extracted) return;
    const r = addReceipt({
      vendor: extracted.vendor || 'Unknown',
      date: extracted.date || new Date().toISOString().split('T')[0],
      amount: Number(extracted.amount) || 0,
      description: extracted.description || '',
      type: extracted.type || 'income',
      category: extracted.category || 'Other',
      tin: extracted.tin || '',
      orNumber: extracted.orNumber || '',
      source: 'ocr',
      preview,
    });
    toast.success('Receipt saved!');
    setExtracted(null);
    setPreview(null);
    logAgentAction('Collector Agent', `Saved receipt: ${r.vendor} ₱${r.amount}`, 'success');
  };

  const handleManualSave = () => {
    if (!manualForm.vendor || !manualForm.amount) {
      toast.error('Vendor and amount are required'); return;
    }
    addReceipt({ ...manualForm, amount: Number(manualForm.amount), source: 'manual' });
    toast.success('Receipt saved!');
    setManualForm({ vendor: '', date: '', amount: '', description: '', type: 'income', category: 'Sales' });
    logAgentAction('Collector Agent', `Manual entry: ${manualForm.vendor} ₱${manualForm.amount}`, 'success');
  };

  const setField = (f) => (e) => setManualForm(p => ({ ...p, [f]: e.target.value }));

  const income = receipts.filter(r => r.type === 'income').reduce((s, r) => s + r.amount, 0);
  const expense = receipts.filter(r => r.type === 'expense').reduce((s, r) => s + r.amount, 0);

  return (
    <div>
      <Header title="Receipt Scanner" subtitle="Collector Agent — OCR & AI Document Processing" />
      <div className="page-wrapper">

        {/* Mode Toggle */}
        <div className="mode-toggle animate-fade-in">
          <button className={`mode-btn ${mode === 'upload' ? 'active' : ''}`} onClick={() => setMode('upload')}>
            <FileImage size={15} /> OCR Scan (Upload)
          </button>
          <button className={`mode-btn ${mode === 'manual' ? 'active' : ''}`} onClick={() => setMode('manual')}>
            <Plus size={15} /> Manual Entry
          </button>
        </div>

        <div className="scanner-layout">
          {/* Left: Input Panel */}
          <div className="scanner-input-panel animate-fade-in">
            {mode === 'upload' ? (
              <div className="card">
                <div className="card-header-row">
                  <div>
                    <h3 className="card-title">OCR Receipt Scanner</h3>
                    <p className="card-subtitle">Upload BIR official receipts or sales invoices</p>
                  </div>
                  <span className="badge badge-info"><Bot size={10} /> Collector Agent</span>
                </div>

                {/* Dropzone */}
                <div {...getRootProps()} className={`dropzone ${isDragActive ? 'dropzone--active' : ''} ${processing ? 'dropzone--processing' : ''}`}>
                  <input {...getInputProps()} />
                  {processing ? (
                    <div className="dropzone-processing">
                      <Loader2 size={32} className="animate-spin" color="var(--accent-primary)" />
                      <p>Processing... {ocrProgress}%</p>
                      <div className="ocr-progress-bar"><div style={{ width: `${ocrProgress}%` }} /></div>
                    </div>
                  ) : preview && extracted ? (
                    <div className="dropzone-done">
                      <CheckCircle size={28} color="var(--accent-emerald)" />
                      <p>Extraction complete!</p>
                    </div>
                  ) : (
                    <div className="dropzone-idle">
                      <Upload size={28} color="var(--accent-primary)" />
                      <p>{isDragActive ? 'Drop your receipt here...' : 'Drag & drop a receipt image, or click to browse'}</p>
                      <span>JPG, PNG, TIFF, BMP, WEBP supported</span>
                    </div>
                  )}
                </div>

                {/* Preview + Extracted Data */}
                {preview && (
                  <div className="receipt-preview-section">
                    <img src={preview} alt="Receipt preview" className="receipt-preview-img" />
                    {extracted && (
                      <div className="extracted-fields">
                        <div className="extracted-header">
                          <span>Extracted Data</span>
                          <span className="badge badge-success">AI Parsed</span>
                        </div>
                        {[
                          ['Vendor', extracted.vendor],
                          ['Date', extracted.date],
                          ['Amount', `₱${Number(extracted.amount).toLocaleString()}`],
                          ['OR Number', extracted.orNumber],
                          ['Category', extracted.category],
                          ['Type', extracted.type],
                        ].map(([label, val]) => val && (
                          <div key={label} className="extracted-field">
                            <span className="ef-label">{label}</span>
                            <span className="ef-value">{val}</span>
                          </div>
                        ))}
                        <div className="extracted-actions">
                          <button className="btn btn-success btn-sm w-full" onClick={handleSaveExtracted}>
                            <CheckCircle size={14} /> Save Receipt
                          </button>
                          <button className="btn btn-secondary btn-sm" onClick={() => { setExtracted(null); setPreview(null); }}>
                            <X size={14} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="card">
                <div className="card-header-row">
                  <div>
                    <h3 className="card-title">Manual Receipt Entry</h3>
                    <p className="card-subtitle">Enter receipt details manually</p>
                  </div>
                </div>
                <div className="manual-form">
                  <div className="grid grid-2">
                    <div className="form-group">
                      <label className="form-label">Type *</label>
                      <select className="form-select" value={manualForm.type} onChange={setField('type')}>
                        <option value="income">Income / Sales</option>
                        <option value="expense">Expense</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Category *</label>
                      <select className="form-select" value={manualForm.category} onChange={setField('category')}>
                        {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Vendor / Business Name *</label>
                    <input className="form-input" placeholder="e.g., CDO Meat Shop" value={manualForm.vendor} onChange={setField('vendor')} />
                  </div>
                  <div className="grid grid-2">
                    <div className="form-group">
                      <label className="form-label">Amount (₱) *</label>
                      <input className="form-input" type="number" placeholder="0.00" value={manualForm.amount} onChange={setField('amount')} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Date</label>
                      <input className="form-input" type="date" value={manualForm.date} onChange={setField('date')} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Description</label>
                    <input className="form-input" placeholder="Brief description of transaction" value={manualForm.description} onChange={setField('description')} />
                  </div>
                  <button className="btn btn-primary w-full" onClick={handleManualSave}>
                    <Plus size={15} /> Save Receipt
                  </button>
                </div>
              </div>
            )}

            {/* Summary Cards */}
            <div className="grid grid-2" style={{ marginTop: 16 }}>
              <div className="summary-mini-card summary-mini-card--green">
                <TrendingUp size={16} />
                <div>
                  <div className="smc-value">₱{income.toLocaleString()}</div>
                  <div className="smc-label">Total Income</div>
                </div>
              </div>
              <div className="summary-mini-card summary-mini-card--red">
                <TrendingDown size={16} />
                <div>
                  <div className="smc-value">₱{expense.toLocaleString()}</div>
                  <div className="smc-label">Total Expenses</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Receipt List */}
          <div className="scanner-list-panel animate-fade-in">
            <div className="card" style={{ height: '100%' }}>
              <div className="card-header-row">
                <div>
                  <h3 className="card-title">Scanned Receipts ({receipts.length})</h3>
                  <p className="card-subtitle">All processed documents</p>
                </div>
              </div>
              {receipts.length === 0 ? (
                <div className="empty-state">
                  <Receipt size={40} color="var(--text-muted)" />
                  <p>No receipts yet. Start scanning!</p>
                </div>
              ) : (
                <div className="receipt-list">
                  {receipts.map(r => (
                    <div key={r.id} className="receipt-item">
                      <div className={`receipt-type-dot receipt-type-dot--${r.type === 'income' ? 'green' : 'red'}`} />
                      <div className="receipt-item-info">
                        <span className="receipt-vendor">{r.vendor}</span>
                        <span className="receipt-meta">{r.date} · {r.category}</span>
                      </div>
                      <div className="receipt-item-right">
                        <span className={`receipt-amount ${r.type === 'income' ? 'amount-green' : 'amount-red'}`}>
                          {r.type === 'income' ? '+' : '-'}₱{Number(r.amount).toLocaleString()}
                        </span>
                        <span className={`badge badge-${TYPE_COLORS[r.type]}`}>{r.type}</span>
                      </div>
                      <button className="btn btn-icon receipt-delete" onClick={() => { deleteReceipt(r.id); toast.success('Deleted'); }}>
                        <Trash2 size={13} color="var(--accent-rose)" />
                      </button>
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
