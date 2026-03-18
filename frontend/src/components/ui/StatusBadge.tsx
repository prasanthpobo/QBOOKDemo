import { getStatusColor } from '../../lib/utils';

interface StatusBadgeProps {
  status: string;
  className?: string;
}

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  NO_SHOW: 'No Show',
  PAID: 'Paid',
  REFUNDED: 'Refunded',
};

export const StatusBadge = ({ status, className = '' }: StatusBadgeProps) => (
  <span className={`status-badge ${getStatusColor(status)} ${className}`}>
    {STATUS_LABELS[status] || status}
  </span>
);
