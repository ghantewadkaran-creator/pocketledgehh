import {GraduationCap, ShoppingBag, TrainFront, Utensils} from 'lucide-react';
import type {Category} from '../types/budget';

interface CategoryIconProps {
  category: Category;
  className?: string;
}

export function CategoryIcon({category, className = 'h-4 w-4'}: CategoryIconProps) {
  switch (category) {
    case 'Food':
      return <Utensils className={className} aria-hidden="true" />;
    case 'Travel':
      return <TrainFront className={className} aria-hidden="true" />;
    case 'Education':
      return <GraduationCap className={className} aria-hidden="true" />;
    case 'Others':
      return <ShoppingBag className={className} aria-hidden="true" />;
  }
}
