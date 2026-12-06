import {
  Cloud,
  Code2,
  Dumbbell,
  GraduationCap,
  Headphones,
  Landmark,
  Laptop,
  LayoutGrid,
  Lock,
  PenTool,
  Plane,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Theater,
  TrainFront,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";

/** Category icon key from `categories` to its lucide component. */
export const iconMap: Record<string, LucideIcon> = {
  Code2,
  Sparkles,
  Lock,
  LayoutGrid,
  PenTool,
  Headphones,
  Cloud,
  GraduationCap,
  ShoppingBag,
  Plane,
  UtensilsCrossed,
  Landmark,
  TrainFront,
  ShieldCheck,
  Dumbbell,
  Theater,
  Laptop,
};

export function categoryIcon(name: string): LucideIcon {
  return iconMap[name] ?? LayoutGrid;
}
