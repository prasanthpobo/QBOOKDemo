import { getInitials } from '../../lib/utils';

interface AvatarProps {
  name: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizes = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 text-xl',
};

export const Avatar = ({ name, src, size = 'md', className = '' }: AvatarProps) => {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${sizes[size]} rounded-full object-cover ${className}`}
      />
    );
  }

  const colors = ['bg-primary-100 text-primary-700', 'bg-secondary-100 text-secondary-700', 'bg-purple-100 text-purple-700', 'bg-orange-100 text-orange-700'];
  const colorIndex = name.charCodeAt(0) % colors.length;

  return (
    <div className={`${sizes[size]} rounded-full flex items-center justify-center font-semibold ${colors[colorIndex]} ${className}`}>
      {getInitials(name)}
    </div>
  );
};
