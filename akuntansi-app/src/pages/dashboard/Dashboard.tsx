import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  CreditCard,
  Receipt,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  RefreshCw,
  FileText,
  Users,
  DollarSign,
  BarChart3,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Header } from '../../components/layout/Header';
import { StatsSkeleton, CardSkeleton, ErrorState } from '../../components/ui/States';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatPercentage, formatDate } from '../../utils/formatters';
import { mockDashboardStats, mockChartData } from '../../data/mockData';

interface StatCardProps {
  title: string;
  value: string;
  change?: number;
  icon: React.ReactNode;
  color: string;
  onClick?: () => void;
}

function StatCard({ title, value, change, icon, color, onClick }: StatCardProps) {
  return (
    <div
      className={`card p-6 hover:shadow-md transition-shadow ${onClick ? 'cursor-pointer' : ''}`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {change !== undefined && (
            <div className={`flex items-center gap-1 mt-2 text-sm ${change >= 0 ? 'text-success-600' : 'text-danger-600'}`}>
              {change >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              <span>{formatPercentage(change)}</span>
              <span className="text-gray-400">vs bulan lalu</span>
            </div>
          )}
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

interface RecentTransactionProps {
  type: 'invoice' | 'bill';
  number: string;
  contact: string;
  amount: number;
  date: string;
  status: 'draft' | 'posted' | 'void';
}

function RecentTransaction({ type, number, contact, amount, date, status }: RecentTransactionProps) {
  const navigate = useNavigate();
  
  return (
    <div
      className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors"
      onClick={() => navigate(type === 'invoice' ? '/invoices' : '/bills')}
    >
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
          type === 'invoice' ? 'bg-success-100' : 'bg-danger-100'
        }`}>
          {type === 'invoice' ? (
            <ArrowUpRight className="text-success-600" size={18} />
          ) : (
            <ArrowDownRight className="text-danger-600" size={18} />
          )}
        </div>
        <div>
          <p className="text-sm font-medium text-gray-900">{number}</p>
          <p className="text-xs text-gray-500">{contact}</p>
        </div>
      </div>
      <div className="text-right">
        <p className={`text-sm font-semibold ${type === 'invoice' ? 'text-success-600' : 'text-danger-600'}`}>
          {type === 'invoice' ? '+' : '-'}{formatCurrency(amount)}
        </p>
        <p className="text-xs text-gray-500">{formatDate(date, 'dd MMM')}</p>
      </div>
    </div>
  );
}

export function Dashboard() {
  const navigate = useNavigate();
  const { invoices, bills, journals, contacts } = useApp();
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleRetry = () => {
    setIsLoading(true);
    setHasError(false);
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  };

  const stats = mockDashboardStats;
  const chartData = mockChartData;

  const pieData = [
    { name: 'Pendapatan', value: stats.totalRevenue, color: '#22c55e' },
    { name: 'Beban', value: stats.totalExpense, color: '#ef4444' },
  ];

  if (hasError) {
    return (
      <>
        <Header title="Dashboard" subtitle="Ringkasan keuangan perusahaan" />
        <div className="p-6">
          <ErrorState
            message="Gagal memuat data dashboard. Silakan coba lagi."
            onRetry={handleRetry}
          />
        </div>
      </>
    );
  }

  return (
    <>
      <Header
        title="Dashboard"
        subtitle="Ringkasan keuangan perusahaan"
        actions={
          <button onClick={handleRetry} className="btn btn-secondary">
            <RefreshCw size={16} />
            Refresh
          </button>
        }
      />

      <div className="p-6 space-y-6">
        {/* Date Filter */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar size={16} />
            <span>Periode:</span>
          </div>
          <select className="input w-48">
            <option>Desember 2025</option>
            <option>November 2025</option>
            <option>Oktober 2025</option>
          </select>
        </div>

        {/* Stats */}
        {isLoading ? (
          <StatsSkeleton />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Total Pendapatan"
              value={formatCurrency(stats.totalRevenue)}
              change={stats.revenueGrowth}
              icon={<TrendingUp className="text-success-600" size={24} />}
              color="bg-success-100"
              onClick={() => navigate('/reports/income-statement')}
            />
            <StatCard
              title="Total Beban"
              value={formatCurrency(stats.totalExpense)}
              change={stats.expenseGrowth}
              icon={<TrendingDown className="text-danger-600" size={24} />}
              color="bg-danger-100"
              onClick={() => navigate('/reports/income-statement')}
            />
            <StatCard
              title="Laba Bersih"
              value={formatCurrency(stats.netProfit)}
              icon={<DollarSign className="text-primary-600" size={24} />}
              color="bg-primary-100"
              onClick={() => navigate('/reports/income-statement')}
            />
            <StatCard
              title="Saldo Kas"
              value={formatCurrency(stats.cashBalance)}
              icon={<Wallet className="text-purple-600" size={24} />}
              color="bg-purple-100"
              onClick={() => navigate('/accounts')}
            />
          </div>
        )}

        {/* Secondary Stats */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Piutang Usaha</p>
                  <p className="text-xl font-bold text-gray-900 mt-1">{formatCurrency(stats.receivables)}</p>
                </div>
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Receipt className="text-blue-600" size={20} />
                </div>
              </div>
              <button
                onClick={() => navigate('/invoices')}
                className="mt-4 text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                Lihat Detail →
              </button>
            </div>

            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Utang Usaha</p>
                  <p className="text-xl font-bold text-gray-900 mt-1">{formatCurrency(stats.payables)}</p>
                </div>
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <CreditCard className="text-orange-600" size={20} />
                </div>
              </div>
              <button
                onClick={() => navigate('/bills')}
                className="mt-4 text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                Lihat Detail →
              </button>
            </div>

            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Kontak</p>
                  <p className="text-xl font-bold text-gray-900 mt-1">{contacts.length}</p>
                </div>
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  <Users className="text-gray-600" size={20} />
                </div>
              </div>
              <button
                onClick={() => navigate('/contacts')}
                className="mt-4 text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                Kelola Kontak →
              </button>
            </div>
          </div>
        )}

        {/* Charts and Recent Transactions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revenue vs Expense Chart */}
          <div className="lg:col-span-2 card p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-gray-900">Pendapatan vs Beban</h3>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-success-500 rounded-full"></div>
                  <span className="text-gray-600">Pendapatan</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-danger-500 rounded-full"></div>
                  <span className="text-gray-600">Beban</span>
                </div>
              </div>
            </div>
            {isLoading ? (
              <div className="h-64 skeleton rounded-lg"></div>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorPendapatan" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorBeban" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#9ca3af" />
                  <YAxis
                    tick={{ fontSize: 12 }}
                    stroke="#9ca3af"
                    tickFormatter={value => `${(value / 1000000).toFixed(0)}jt`}
                  />
                  <Tooltip
                    formatter={(value) => formatCurrency(Number(value))}
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="pendapatan"
                    stroke="#22c55e"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorPendapatan)"
                  />
                  <Area
                    type="monotone"
                    dataKey="beban"
                    stroke="#ef4444"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorBeban)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Quick Stats Pie */}
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-6">Komposisi Keuangan</h3>
            {isLoading ? (
              <div className="h-48 skeleton rounded-lg"></div>
            ) : (
              <div className="flex flex-col items-center">
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex items-center gap-6 mt-4">
                  {pieData.map((item, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: item.color }}
                      ></div>
                      <span className="text-sm text-gray-600">{item.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900">Invoice Terbaru</h3>
              <button
                onClick={() => navigate('/invoices')}
                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                Lihat Semua
              </button>
            </div>
            <div className="p-2">
              {isLoading ? (
                <div className="space-y-2 p-2">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="skeleton h-16 rounded-lg"></div>
                  ))}
                </div>
              ) : invoices.length === 0 ? (
                <div className="py-8 text-center text-gray-500">
                  <FileText size={32} className="mx-auto mb-2 text-gray-300" />
                  <p>Belum ada invoice</p>
                </div>
              ) : (
                invoices.slice(0, 4).map(inv => (
                  <RecentTransaction
                    key={inv.id}
                    type="invoice"
                    number={inv.number}
                    contact={inv.contactName}
                    amount={inv.total}
                    date={inv.date}
                    status={inv.status}
                  />
                ))
              )}
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900">Tagihan Terbaru</h3>
              <button
                onClick={() => navigate('/bills')}
                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                Lihat Semua
              </button>
            </div>
            <div className="p-2">
              {isLoading ? (
                <div className="space-y-2 p-2">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="skeleton h-16 rounded-lg"></div>
                  ))}
                </div>
              ) : bills.length === 0 ? (
                <div className="py-8 text-center text-gray-500">
                  <CreditCard size={32} className="mx-auto mb-2 text-gray-300" />
                  <p>Belum ada tagihan</p>
                </div>
              ) : (
                bills.slice(0, 4).map(bill => (
                  <RecentTransaction
                    key={bill.id}
                    type="bill"
                    number={bill.number}
                    contact={bill.contactName}
                    amount={bill.total}
                    date={bill.date}
                    status={bill.status}
                  />
                ))
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Aksi Cepat</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button
              onClick={() => navigate('/invoices?action=new')}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-dashed border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-colors"
            >
              <div className="w-10 h-10 bg-success-100 rounded-lg flex items-center justify-center">
                <Receipt className="text-success-600" size={20} />
              </div>
              <span className="text-sm font-medium text-gray-700">Buat Invoice</span>
            </button>

            <button
              onClick={() => navigate('/bills?action=new')}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-dashed border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-colors"
            >
              <div className="w-10 h-10 bg-danger-100 rounded-lg flex items-center justify-center">
                <CreditCard className="text-danger-600" size={20} />
              </div>
              <span className="text-sm font-medium text-gray-700">Catat Tagihan</span>
            </button>

            <button
              onClick={() => navigate('/journals?action=new')}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-dashed border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-colors"
            >
              <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                <FileText className="text-primary-600" size={20} />
              </div>
              <span className="text-sm font-medium text-gray-700">Buat Jurnal</span>
            </button>

            <button
              onClick={() => navigate('/reports/trial-balance')}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-dashed border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-colors"
            >
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <BarChart3 className="text-purple-600" size={20} />
              </div>
              <span className="text-sm font-medium text-gray-700">Lihat Laporan</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
