import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Receipt,
  BookOpen,
  Users,
  Building2,
  TrendingUp,
  PieChart,
  FileSpreadsheet,
  Settings,
  ChevronDown,
  ChevronRight,
  Upload,
  FileSearch,
  Wallet,
  CreditCard,
  Package,
  Tag,
  Lock,
} from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path?: string;
  children?: NavItem[];
  badge?: string;
  isComingSoon?: boolean;
}

const navItems: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: <LayoutDashboard size={20} />,
    path: '/',
  },
  {
    id: 'transactions',
    label: 'Transaksi',
    icon: <FileText size={20} />,
    children: [
      { id: 'invoices', label: 'Invoice Penjualan', icon: <Receipt size={18} />, path: '/invoices' },
      { id: 'bills', label: 'Tagihan Pembelian', icon: <CreditCard size={18} />, path: '/bills' },
      { id: 'journals', label: 'Jurnal Umum', icon: <BookOpen size={18} />, path: '/journals' },
      { id: 'payments', label: 'Pembayaran', icon: <Wallet size={18} />, path: '/payments', isComingSoon: true },
    ],
  },
  {
    id: 'pdf-import',
    label: 'Import PDF',
    icon: <Upload size={20} />,
    children: [
      { id: 'pdf-attachment', label: 'Lampiran Dokumen', icon: <FileText size={18} />, path: '/pdf-import/attachment' },
      { id: 'pdf-extract', label: 'Ekstrak Data', icon: <FileSearch size={18} />, path: '/pdf-import/extract' },
    ],
  },
  {
    id: 'reports',
    label: 'Laporan',
    icon: <PieChart size={20} />,
    children: [
      { id: 'trial-balance', label: 'Neraca Saldo', icon: <FileSpreadsheet size={18} />, path: '/reports/trial-balance' },
      { id: 'balance-sheet', label: 'Neraca', icon: <FileSpreadsheet size={18} />, path: '/reports/balance-sheet' },
      { id: 'income-statement', label: 'Laba Rugi', icon: <TrendingUp size={18} />, path: '/reports/income-statement' },
      { id: 'cash-flow', label: 'Arus Kas', icon: <TrendingUp size={18} />, path: '/reports/cash-flow', isComingSoon: true },
      { id: 'general-ledger', label: 'Buku Besar', icon: <BookOpen size={18} />, path: '/reports/general-ledger' },
    ],
  },
  {
    id: 'master',
    label: 'Master Data',
    icon: <Building2 size={20} />,
    children: [
      { id: 'accounts', label: 'Akun', icon: <BookOpen size={18} />, path: '/accounts' },
      { id: 'contacts', label: 'Kontak', icon: <Users size={18} />, path: '/contacts' },
      { id: 'products', label: 'Produk/Jasa', icon: <Package size={18} />, path: '/products', isComingSoon: true },
      { id: 'taxes', label: 'Pajak', icon: <Tag size={18} />, path: '/taxes', isComingSoon: true },
    ],
  },
  {
    id: 'settings',
    label: 'Pengaturan',
    icon: <Settings size={20} />,
    children: [
      { id: 'company', label: 'Perusahaan', icon: <Building2 size={18} />, path: '/settings/company' },
      { id: 'periods', label: 'Periode Akuntansi', icon: <Lock size={18} />, path: '/settings/periods' },
    ],
  },
];

export function Sidebar() {
  const location = useLocation();
  const [expandedItems, setExpandedItems] = useState<string[]>(['transactions', 'pdf-import', 'reports']);

  const toggleExpand = (id: string) => {
    setExpandedItems(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const isActive = (path: string) => location.pathname === path;
  const isParentActive = (children?: NavItem[]) =>
    children?.some(child => child.path && location.pathname.startsWith(child.path));

  const renderNavItem = (item: NavItem, level: number = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.includes(item.id);
    const active = item.path ? isActive(item.path) : isParentActive(item.children);

    if (hasChildren) {
      return (
        <div key={item.id}>
          <button
            onClick={() => toggleExpand(item.id)}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
              active
                ? 'bg-primary-50 text-primary-700'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className={active ? 'text-primary-600' : 'text-gray-400'}>{item.icon}</span>
              <span>{item.label}</span>
            </div>
            {isExpanded ? (
              <ChevronDown size={16} className="text-gray-400" />
            ) : (
              <ChevronRight size={16} className="text-gray-400" />
            )}
          </button>
          {isExpanded && (
            <div className="mt-1 ml-4 pl-4 border-l border-gray-200 space-y-1">
              {item.children!.map(child => renderNavItem(child, level + 1))}
            </div>
          )}
        </div>
      );
    }

    if (item.isComingSoon) {
      return (
        <div
          key={item.id}
          className="flex items-center justify-between px-3 py-2 rounded-lg text-sm text-gray-400 cursor-not-allowed"
        >
          <div className="flex items-center gap-3">
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </div>
          <span className="text-[10px] px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded font-medium">
            Segera
          </span>
        </div>
      );
    }

    return (
      <NavLink
        key={item.id}
        to={item.path!}
        className={({ isActive }) =>
          `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
            isActive
              ? 'bg-primary-600 text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
          }`
        }
      >
        <span>{item.icon}</span>
        <span>{item.label}</span>
        {item.badge && (
          <span className="ml-auto text-[10px] px-1.5 py-0.5 bg-primary-100 text-primary-700 rounded-full font-medium">
            {item.badge}
          </span>
        )}
      </NavLink>
    );
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-white border-r border-gray-200 flex flex-col z-30">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <BookOpen size={18} className="text-white" />
          </div>
          <span className="font-bold text-lg text-gray-900">AkunPro</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-1">
        {navItems.map(item => renderNavItem(item))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-sm font-medium text-gray-600">
            AD
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">Admin</p>
            <p className="text-xs text-gray-500 truncate">admin@company.com</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
