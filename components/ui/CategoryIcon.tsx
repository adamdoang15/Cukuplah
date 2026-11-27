import {
  Briefcase,
  Car,
  CornerUpLeft,
  Gift,
  GraduationCap,
  HandHeart,
  HeartPulse,
  Home,
  PiggyBank,
  Plane,
  Repeat,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  TrendingUp,
  Utensils,
  Wallet,
  Wrench,
  Zap,
} from "lucide-react";

const ICON_MAP = {
  briefcase: Briefcase,
  "trending-up": TrendingUp,
  gift: Gift,
  utensils: Utensils,
  zap: Zap,
  car: Car,
  "graduation-cap": GraduationCap,
  "heart-pulse": HeartPulse,
  "shopping-bag": ShoppingBag,
  "hand-heart": HandHeart,
  tag: Tag,
  "piggy-bank": PiggyBank,
  "shield-check": ShieldCheck,
  sparkles: Sparkles,
  wrench: Wrench,
  home: Home,
  plane: Plane,
  "corner-up-left": CornerUpLeft,
  repeat: Repeat,
  wallet: Wallet,
} as const;

export function CategoryIcon({ name, className = "w-4 h-4" }: { name: string; className?: string }) {
  const IconComponent = ICON_MAP[name as keyof typeof ICON_MAP] ?? Tag;
  return <IconComponent className={className} />;
}
