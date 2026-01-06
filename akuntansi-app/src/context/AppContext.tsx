import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Invoice, JournalEntry, Account, Contact, AccountingPeriod, Company, ToastMessage } from '../types';
import { mockInvoices, mockBills, mockJournalEntries, mockAccounts, mockContacts, mockPeriods, mockCompany } from '../data/mockData';
import { generateId } from '../utils/formatters';

interface AppState {
  // Data
  invoices: Invoice[];
  bills: Invoice[];
  journals: JournalEntry[];
  accounts: Account[];
  contacts: Contact[];
  periods: AccountingPeriod[];
  company: Company;
  
  // UI State
  isLoading: boolean;
  toasts: ToastMessage[];
  
  // Actions
  addInvoice: (invoice: Omit<Invoice, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateInvoice: (id: string, updates: Partial<Invoice>) => void;
  deleteInvoice: (id: string) => void;
  postInvoice: (id: string) => void;
  
  addJournal: (journal: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateJournal: (id: string, updates: Partial<JournalEntry>) => void;
  deleteJournal: (id: string) => void;
  postJournal: (id: string) => void;
  
  addContact: (contact: Omit<Contact, 'id'>) => void;
  updateContact: (id: string, updates: Partial<Contact>) => void;
  deleteContact: (id: string) => void;
  
  closePeriod: (id: string) => void;
  
  showToast: (type: ToastMessage['type'], title: string, message?: string) => void;
  dismissToast: (id: string) => void;
  
  setLoading: (loading: boolean) => void;
  
  isPeriodLocked: (periodId: string) => boolean;
  canEditTransaction: (status: string, periodId: string) => boolean;
}

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [invoices, setInvoices] = useState<Invoice[]>(mockInvoices);
  const [bills, setBills] = useState<Invoice[]>(mockBills);
  const [journals, setJournals] = useState<JournalEntry[]>(mockJournalEntries);
  const [accounts] = useState<Account[]>(mockAccounts);
  const [contacts, setContacts] = useState<Contact[]>(mockContacts);
  const [periods, setPeriods] = useState<AccountingPeriod[]>(mockPeriods);
  const [company] = useState<Company>(mockCompany);
  const [isLoading, setIsLoading] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((type: ToastMessage['type'], title: string, message?: string) => {
    const id = generateId();
    setToasts(prev => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const setLoading = useCallback((loading: boolean) => {
    setIsLoading(loading);
  }, []);

  const isPeriodLocked = useCallback((periodId: string) => {
    const period = periods.find(p => p.id === periodId);
    return period?.isClosed ?? false;
  }, [periods]);

  const canEditTransaction = useCallback((status: string, periodId: string) => {
    if (status === 'posted') return false;
    if (isPeriodLocked(periodId)) return false;
    return true;
  }, [isPeriodLocked]);

  // Invoice actions
  const addInvoice = useCallback((invoice: Omit<Invoice, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const newInvoice: Invoice = {
      ...invoice,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    if (invoice.type === 'invoice') {
      setInvoices(prev => [newInvoice, ...prev]);
    } else {
      setBills(prev => [newInvoice, ...prev]);
    }
    showToast('success', 'Berhasil', `${invoice.type === 'invoice' ? 'Invoice' : 'Bill'} berhasil dibuat`);
  }, [showToast]);

  const updateInvoice = useCallback((id: string, updates: Partial<Invoice>) => {
    const updateFn = (prev: Invoice[]) => 
      prev.map(inv => inv.id === id ? { ...inv, ...updates, updatedAt: new Date().toISOString() } : inv);
    
    setInvoices(updateFn);
    setBills(updateFn);
    showToast('success', 'Berhasil', 'Data berhasil diperbarui');
  }, [showToast]);

  const deleteInvoice = useCallback((id: string) => {
    setInvoices(prev => prev.filter(inv => inv.id !== id));
    setBills(prev => prev.filter(inv => inv.id !== id));
    showToast('success', 'Berhasil', 'Data berhasil dihapus');
  }, [showToast]);

  const postInvoice = useCallback((id: string) => {
    const updateFn = (prev: Invoice[]) =>
      prev.map(inv => inv.id === id ? { ...inv, status: 'posted' as const, updatedAt: new Date().toISOString() } : inv);
    
    setInvoices(updateFn);
    setBills(updateFn);
    showToast('success', 'Berhasil', 'Transaksi berhasil diposting');
  }, [showToast]);

  // Journal actions
  const addJournal = useCallback((journal: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const newJournal: JournalEntry = {
      ...journal,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    setJournals(prev => [newJournal, ...prev]);
    showToast('success', 'Berhasil', 'Jurnal berhasil dibuat');
  }, [showToast]);

  const updateJournal = useCallback((id: string, updates: Partial<JournalEntry>) => {
    setJournals(prev => 
      prev.map(j => j.id === id ? { ...j, ...updates, updatedAt: new Date().toISOString() } : j)
    );
    showToast('success', 'Berhasil', 'Jurnal berhasil diperbarui');
  }, [showToast]);

  const deleteJournal = useCallback((id: string) => {
    setJournals(prev => prev.filter(j => j.id !== id));
    showToast('success', 'Berhasil', 'Jurnal berhasil dihapus');
  }, [showToast]);

  const postJournal = useCallback((id: string) => {
    setJournals(prev =>
      prev.map(j => j.id === id ? { ...j, status: 'posted' as const, updatedAt: new Date().toISOString() } : j)
    );
    showToast('success', 'Berhasil', 'Jurnal berhasil diposting');
  }, [showToast]);

  // Contact actions
  const addContact = useCallback((contact: Omit<Contact, 'id'>) => {
    const newContact: Contact = {
      ...contact,
      id: generateId(),
    };
    setContacts(prev => [newContact, ...prev]);
    showToast('success', 'Berhasil', 'Kontak berhasil ditambahkan');
  }, [showToast]);

  const updateContact = useCallback((id: string, updates: Partial<Contact>) => {
    setContacts(prev => 
      prev.map(c => c.id === id ? { ...c, ...updates } : c)
    );
    showToast('success', 'Berhasil', 'Kontak berhasil diperbarui');
  }, [showToast]);

  const deleteContact = useCallback((id: string) => {
    setContacts(prev => prev.filter(c => c.id !== id));
    showToast('success', 'Berhasil', 'Kontak berhasil dihapus');
  }, [showToast]);

  // Period actions
  const closePeriod = useCallback((id: string) => {
    setPeriods(prev =>
      prev.map(p => p.id === id ? { 
        ...p, 
        isClosed: true, 
        closedAt: new Date().toISOString(),
        closedBy: 'Admin'
      } : p)
    );
    showToast('success', 'Berhasil', 'Periode berhasil ditutup');
  }, [showToast]);

  const value: AppState = {
    invoices,
    bills,
    journals,
    accounts,
    contacts,
    periods,
    company,
    isLoading,
    toasts,
    addInvoice,
    updateInvoice,
    deleteInvoice,
    postInvoice,
    addJournal,
    updateJournal,
    deleteJournal,
    postJournal,
    addContact,
    updateContact,
    deleteContact,
    closePeriod,
    showToast,
    dismissToast,
    setLoading,
    isPeriodLocked,
    canEditTransaction,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
