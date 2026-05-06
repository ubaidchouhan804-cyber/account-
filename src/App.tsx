/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  PlusCircle, 
  History, 
  Scale, 
  RotateCcw, 
  TrendingUp, 
  TrendingDown, 
  ArrowRightLeft,
  LayoutDashboard
} from 'lucide-react';
import { Transaction, TransactionCategory, AccountingState, AccountType } from './types';
import { CATEGORY_CONFIGS } from './constants';

export default function App() {
  const [state, setState] = useState<AccountingState>({
    assets: 0,
    liabilities: 0,
    equity: 0,
    transactions: [],
  });

  const [form, setForm] = useState<{
    category: TransactionCategory;
    description: string;
    amount: string;
  }>({
    category: 'Owner Investment',
    description: '',
    amount: '',
  });

  const handleRecordTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(form.amount);
    if (isNaN(amountNum) || amountNum <= 0) return;

    const config = CATEGORY_CONFIGS[form.category];
    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      category: form.category,
      description: form.description || form.category,
      amount: amountNum,
      debitAccount: config.debitAccount,
      debitAmount: amountNum,
      creditAccount: config.creditAccount,
      creditAmount: amountNum,
    };

    setState(prev => {
      let { assets, liabilities, equity } = prev;

      // Apply changes based on transaction logic
      // Investment: +Asset, +Equity
      if (form.category === 'Owner Investment') {
        assets += amountNum;
        equity += amountNum;
      }
      // Loan: +Asset, +Liability
      else if (form.category === 'Bank Loan') {
        assets += amountNum;
        liabilities += amountNum;
      }
      // Buy Asset (Cash): +Asset, -Asset
      else if (form.category === 'Buy Asset (Cash)') {
        // Net asset change is 0 (swap one asset for another)
        // If we want to track sub-accounts it's different, but for the basic equation:
        assets += amountNum; // Equipment
        assets -= amountNum; // Cash
      }
      // Buy Asset (Credit): +Asset, +Liability
      else if (form.category === 'Buy Asset (Credit)') {
        assets += amountNum;
        liabilities += amountNum;
      }
      // Revenue: +Asset, +Equity
      else if (form.category === 'Make a Sale / Revenue') {
        assets += amountNum;
        equity += amountNum;
      }
      // Expense: -Asset, -Equity
      else if (form.category === 'Pay Expense') {
        assets -= amountNum;
        equity -= amountNum;
      }

      return {
        assets,
        liabilities,
        equity,
        transactions: [newTransaction, ...prev.transactions],
      };
    });

    setForm(prev => ({ ...prev, description: '', amount: '' }));
  };

  const clearAllData = () => {
    setState({
      assets: 0,
      liabilities: 0,
      equity: 0,
      transactions: [],
    });
  };

  return (
    <div className="h-screen flex flex-col bg-[#020617] text-[#f8fafc] font-sans selection:bg-blue-500/30 overflow-hidden" id="app-container">
      {/* Header Section: The Accounting Equation */}
      <header className="px-10 py-6 bg-gradient-to-b from-[#0f172a] to-[#020617] border-b border-[#1e293b] flex-shrink-0" id="app-header">
        <div className="flex justify-between items-center max-w-7xl mx-auto w-full" id="equation-container">
          <div className="flex flex-col" id="assets-total">
            <span className="text-[10px] uppercase tracking-widest text-[#94a3b8] mb-1">Total Assets</span>
            <motion.span 
              key={state.assets}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl font-bold font-mono text-[#22c55e]"
            >
              ${state.assets.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </motion.span>
          </div>
          
          <span className="text-2xl text-[#475569] px-5 font-light">=</span>
          
          <div className="flex flex-col" id="liabilities-total">
            <span className="text-[10px] uppercase tracking-widest text-[#94a3b8] mb-1">Total Liabilities</span>
            <motion.span 
              key={state.liabilities}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl font-bold font-mono text-[#ef4444]"
            >
              ${state.liabilities.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </motion.span>
          </div>
          
          <span className="text-2xl text-[#475569] px-5 font-light">+</span>
          
          <div className="flex flex-col" id="equity-total">
            <span className="text-[10px] uppercase tracking-widest text-[#94a3b8] mb-1">Total Equity</span>
            <motion.span 
              key={state.equity}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl font-bold font-mono text-[#f8fafc]"
            >
              ${state.equity.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </motion.span>
          </div>
        </div>

        {/* Visual Balance Component */}
        <div className="max-w-7xl mx-auto w-full mt-5" id="visual-balance-container">
          <div className="h-1 bg-[#1e293b] rounded-full flex overflow-hidden shadow-inner" id="balance-track">
            {/* Assets (Green) */}
            <motion.div 
              animate={{ width: (state.assets > 0 || (state.liabilities + state.equity) > 0) ? `${(state.assets / (state.assets + state.liabilities + state.equity || 1)) * 100}%` : '50%' }}
              className="bg-[#22c55e] h-full"
              id="asset-fill"
            />
            {/* Liabilities + Equity (Blue) */}
            <motion.div 
              animate={{ width: (state.assets > 0 || (state.liabilities + state.equity) > 0) ? `${((state.liabilities + state.equity) / (state.assets + state.liabilities + state.equity || 1)) * 100}%` : '50%' }}
              className="bg-[#3b82f6] h-full"
              id="liab-equity-fill"
            />
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-hidden grid grid-cols-[320px_1fr]" id="main-content">
        {/* Form Panel */}
        <aside className="p-8 border-r border-[#1e293b] bg-[#0b1120] overflow-y-auto custom-scrollbar" id="form-panel">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#cbd5e1] mb-8" id="section-title">New Transaction</h2>
          
          <form onSubmit={handleRecordTransaction} className="space-y-6" id="transaction-form">
            <div className="space-y-2" id="category-group">
              <label className="block text-[11px] uppercase tracking-wider text-[#64748b]" id="label-category">Category</label>
              <select 
                value={form.category}
                onChange={(e) => setForm(prev => ({ ...prev, category: e.target.value as TransactionCategory }))}
                className="w-full bg-[#1e293b] border border-[#334155] text-[#f8fafc] p-3 rounded-md text-sm outline-none focus:border-[#3b82f6] transition-colors appearance-none cursor-pointer"
                id="category-select"
              >
                {Object.keys(CATEGORY_CONFIGS).map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2" id="description-group">
              <label className="block text-[11px] uppercase tracking-wider text-[#64748b]" id="label-description">Description</label>
              <input 
                type="text"
                placeholder="Office equipment purchase"
                value={form.description}
                onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
                className="w-full bg-[#1e293b] border border-[#334155] text-[#f8fafc] p-3 rounded-md text-sm outline-none focus:border-[#3b82f6] transition-colors placeholder:text-[#475569]"
                id="description-input"
              />
            </div>

            <div className="space-y-2" id="amount-group">
              <label className="block text-[11px] uppercase tracking-wider text-[#64748b]" id="label-amount">Amount (USD)</label>
              <input 
                type="number"
                step="0.01"
                placeholder="0.00"
                value={form.amount}
                onChange={(e) => setForm(prev => ({ ...prev, amount: e.target.value }))}
                className="w-full bg-[#1e293b] border border-[#334155] text-[#f8fafc] p-3 rounded-md font-mono text-sm outline-none focus:border-[#3b82f6] transition-colors"
                id="amount-input"
              />
            </div>

            <button 
              type="submit"
              className="w-full bg-[#3b82f6] hover:bg-[#2563eb] text-white py-3.5 rounded-md font-semibold text-sm transition-all active:scale-[0.98] mt-2 shadow-lg shadow-blue-500/10"
              id="submit-btn"
            >
              Record Transaction
            </button>

            <div className="mt-8 pt-8 border-t border-[#1e293b]" id="logic-preview">
              <div className="text-[10px] font-bold uppercase text-[#475569] mb-3 tracking-widest">Entry Breakdown</div>
              <div className="space-y-3" id="logic-details">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[#64748b]">Dr.</span>
                  <span className="text-[#22c55e] font-medium truncate ml-2 max-w-[180px]">{CATEGORY_CONFIGS[form.category].debitAccount}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[#64748b]">Cr.</span>
                  <span className="text-[#ef4444] font-medium truncate ml-2 max-w-[180px]">{CATEGORY_CONFIGS[form.category].creditAccount}</span>
                </div>
              </div>
            </div>
          </form>
        </aside>

        {/* Ledger Panel */}
        <section className="p-8 overflow-hidden flex flex-col" id="ledger-panel">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#cbd5e1] mb-6" id="ledger-title">General Ledger</h2>
          
          <div className="flex-1 overflow-auto custom-scrollbar" id="ledger-table-container">
            <table className="w-full border-collapse text-xs" id="ledger-table">
              <thead className="sticky top-0 bg-[#020617] z-10" id="table-header">
                <tr id="header-row">
                  <th className="text-left text-[#64748b] text-[10px] uppercase tracking-widest pb-3 border-b border-[#1e293b] px-2 font-medium">Date/Time</th>
                  <th className="text-left text-[#64748b] text-[10px] uppercase tracking-widest pb-3 border-b border-[#1e293b] px-2 font-medium">Description</th>
                  <th className="text-left text-[#64748b] text-[10px] uppercase tracking-widest pb-3 border-b border-[#1e293b] px-2 font-medium">Dr Account</th>
                  <th className="text-right text-[#64748b] text-[10px] uppercase tracking-widest pb-3 border-b border-[#1e293b] px-2 font-medium font-mono">Debit</th>
                  <th className="text-left text-[#64748b] text-[10px] uppercase tracking-widest pb-3 border-b border-[#1e293b] px-2 font-medium">Cr Account</th>
                  <th className="text-right text-[#64748b] text-[10px] uppercase tracking-widest pb-3 border-b border-[#1e293b] px-2 font-medium font-mono">Credit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0f172a]" id="table-body">
                <AnimatePresence mode="popLayout" id="ledger-animations">
                  {state.transactions.length === 0 ? (
                    <motion.tr 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      id="empty-row"
                    >
                      <td colSpan={6} className="py-12 text-center text-[#475569] italic" id="empty-cell">
                        No transactions recorded.
                      </td>
                    </motion.tr>
                  ) : (
                    state.transactions.map((t) => (
                      <motion.tr 
                        key={t.id}
                        layout
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="hover:bg-[#0f172a] transition-colors group"
                        id={`tr-${t.id}`}
                      >
                        <td className="py-4 px-2 text-[#64748b] font-mono whitespace-nowrap" id={`date-${t.id}`}>
                          {new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}
                        </td>
                        <td className="py-4 px-2 font-medium text-[#f8fafc]" id={`desc-${t.id}`}>{t.description}</td>
                        <td className="py-4 px-2 text-[#94a3b8]" id={`debit-acc-${t.id}`}>{t.debitAccount}</td>
                        <td className="py-4 px-2 text-right font-mono font-medium text-[#22c55e]" id={`debit-val-${t.id}`}>
                          ${t.debitAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                        <td className="py-4 px-2 text-[#94a3b8]" id={`credit-acc-${t.id}`}>{t.creditAccount}</td>
                        <td className="py-4 px-2 text-right font-mono font-medium text-[#ef4444]" id={`credit-val-${t.id}`}>
                          ${t.creditAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                      </motion.tr>
                    ))
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <footer className="h-16 px-10 flex items-center justify-between bg-[#0b1120] border-t border-[#1e293b] flex-shrink-0" id="app-footer">
        <div className="text-[11px] text-[#475569] flex items-center gap-2" id="version-label">
          <LayoutDashboard size={12} />
          Double-Entry Accounting Engine v1.4 • Ledger Balanced
        </div>
        <button 
          onClick={clearAllData}
          className="text-[#94a3b8] hover:text-[#f8fafc] border border-[#1e293b] hover:border-[#334155] px-3 py-1.5 rounded text-[11px] transition-all bg-transparent cursor-pointer"
          id="clear-data-btn"
        >
          Clear All Data
        </button>
      </footer>
    </div>
  );
}
