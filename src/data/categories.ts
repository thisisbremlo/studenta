import type { LuniconName } from "@/components/lunicons/paths";

export type Category =
  | "development"
  | "ai"
  | "security"
  | "productivity"
  | "design"
  | "entertainment"
  | "cloud"
  | "learning"
  | "shopping"
  | "travel"
  | "food"
  | "finance"
  | "mobility"
  | "insurance"
  | "fitness"
  | "culture"
  | "hardware";

/**
 * Categories live apart from the offers, so the router and the page metadata
 * can use them without loading the whole catalogue.
 */
export const categories: {
  id: Category;
  label: string;
  labelDe: string;
  icon: LuniconName;
}[] = [
  { id: "development", label: "Development", labelDe: "Entwicklung", icon: "code" },
  { id: "ai", label: "AI & Coding", labelDe: "KI & Coding", icon: "cpu" },
  { id: "security", label: "Security", labelDe: "Sicherheit", icon: "lock" },
  { id: "productivity", label: "Productivity", labelDe: "Produktivität", icon: "layout-grid" },
  { id: "design", label: "Design", labelDe: "Design", icon: "pen-tool" },
  { id: "entertainment", label: "Entertainment", labelDe: "Streaming", icon: "headphones" },
  { id: "cloud", label: "Cloud", labelDe: "Cloud", icon: "cloud" },
  { id: "learning", label: "Learning", labelDe: "Lernen", icon: "graduation-cap" },
  { id: "shopping", label: "Shopping", labelDe: "Shopping", icon: "shopping-bag" },
  { id: "travel", label: "Travel", labelDe: "Reisen", icon: "plane" },
  { id: "food", label: "Food", labelDe: "Essen", icon: "utensils" },
  { id: "finance", label: "Banking", labelDe: "Banking", icon: "bank" },
  { id: "mobility", label: "Mobility", labelDe: "Mobilität", icon: "train" },
  { id: "insurance", label: "Insurance", labelDe: "Versicherungen", icon: "shield-check" },
  { id: "fitness", label: "Fitness", labelDe: "Fitness", icon: "dumbbell" },
  { id: "culture", label: "Culture", labelDe: "Kultur", icon: "ticket" },
  { id: "hardware", label: "Hardware", labelDe: "Hardware", icon: "laptop" },
];
