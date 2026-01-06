import React from 'react';
import { Lock, Clock, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  icon?: React.ReactNode;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-gray-100 text-gray-700',
  primary: 'bg-primary-100 text-primary-700',
  success: 'bg-success-100 text-success-600',
  warning: 'bg-warning-100 text-warning-600',
  danger: 'bg-danger-100 text-danger-600',
  info: 'bg-blue-100 text-blue-700',
};

export function Badge({ children, variant = 'default', size = 'sm', icon }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-medium ${
        variantClasses[variant]
      } ${size === 'sm' ? 'text-xs' : 'text-sm'}`}
    >
      {icon}
      {children}
    </span>
  );
}

// Status Badge for transactions
interface StatusBadgeProps {
  status: 'draft' | 'posted' | 'void';
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = {
    draft: {
      variant: 'warning' as BadgeVariant,
      label: 'Draft',
      icon: <Clock size={12} />,
    },
    posted: {
      variant: 'success' as BadgeVariant,
      label: 'Posted',
      icon: <CheckCircle size={12} />,
    },
    void: {
      variant: 'danger' as BadgeVariant,
      label: 'Void',
      icon: <XCircle size={12} />,
    },
  };

  const { variant, label, icon } = config[status];

  return (
    <Badge variant={variant} icon={icon}>
      {label}
    </Badge>
  );
}

// Period Status Badge
interface PeriodBadgeProps {
  isClosed: boolean;
}

export function PeriodBadge({ isClosed }: PeriodBadgeProps) {
  return isClosed ? (
    <Badge variant="danger" icon={<Lock size={12} />}>
      Terkunci
    </Badge>
  ) : (
    <Badge variant="success" icon={<CheckCircle size={12} />}>
      Aktif
    </Badge>
  );
}

// Confidence Badge for PDF extraction
interface ConfidenceBadgeProps {
  level: 'high' | 'medium' | 'low';
}

export function ConfidenceBadge({ level }: ConfidenceBadgeProps) {
  const config = {
    high: {
      variant: 'success' as BadgeVariant,
      label: 'Tinggi',
      icon: <CheckCircle size={12} />,
    },
    medium: {
      variant: 'warning' as BadgeVariant,
      label: 'Sedang',
      icon: <AlertTriangle size={12} />,
    },
    low: {
      variant: 'danger' as BadgeVariant,
      label: 'Rendah',
      icon: <XCircle size={12} />,
    },
  };

  const { variant, label, icon } = config[level];

  return (
    <Badge variant={variant} icon={icon}>
      {label}
    </Badge>
  );
}

// Coming Soon Badge
export function ComingSoonBadge() {
  return (
    <Badge variant="info" size="sm">
      Segera Hadir
    </Badge>
  );
}
