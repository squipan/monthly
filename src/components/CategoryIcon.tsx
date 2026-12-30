import type { CSSProperties } from 'react';
import {
  Car,
  CreditCard,
  Droplets,
  Heart,
  Home,
  Package,
  PawPrint,
  ShoppingBasket,
  Sparkles,
  Utensils,
  Wifi,
  Zap,
} from 'lucide-react';
import type { Category, CategoryIconName } from '../types';

export function renderCategoryGlyph(name: CategoryIconName, className = 'w-5 h-5') {
  switch (name) {
    case 'zap':
      return <Zap className={className} strokeWidth={1.85} />;
    case 'droplets':
      return <Droplets className={className} strokeWidth={1.85} />;
    case 'wifi':
      return <Wifi className={className} strokeWidth={1.85} />;
    case 'shopping-basket':
      return <ShoppingBasket className={className} strokeWidth={1.85} />;
    case 'package':
      return <Package className={className} strokeWidth={1.85} />;
    case 'paw':
      return <PawPrint className={className} strokeWidth={1.85} />;
    case 'car':
      return <Car className={className} strokeWidth={1.85} />;
    case 'credit-card':
      return <CreditCard className={className} strokeWidth={1.85} />;
    case 'home':
      return <Home className={className} strokeWidth={1.85} />;
    case 'utensils':
      return <Utensils className={className} strokeWidth={1.85} />;
    case 'heart':
      return <Heart className={className} strokeWidth={1.85} />;
    case 'sparkles':
    default:
      return <Sparkles className={className} strokeWidth={1.85} />;
  }
}

interface Props {
  category: Category;
  size?: 'sm' | 'md' | 'lg';
}

export function CategoryIcon({ category, size = 'md' }: Props) {
  const box =
    size === 'sm'
      ? 'w-8 h-8 rounded-xl'
      : size === 'lg'
        ? 'w-12 h-12 rounded-2xl'
        : 'w-10 h-10 rounded-2xl';
  const glyph = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-[18px] h-[18px]';

  return (
    <div
      className={`cat-badge ${box} flex items-center justify-center shrink-0 transition-transform`}
      style={
        {
          backgroundColor: category.bg,
          color: category.color,
          '--cat-color': category.color,
        } as CSSProperties
      }
    >
      {renderCategoryGlyph(category.icon, glyph)}
    </div>
  );
}
