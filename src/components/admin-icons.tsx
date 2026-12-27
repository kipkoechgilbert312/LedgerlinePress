/**
 * One consistent icon set for the admin dashboard (line icons from lucide-react).
 * Each page has its own icon. Anything not listed falls back to the text it was given.
 */
import type { LucideIcon } from "lucide-react";
import {
  Activity, Award, Bell, BadgeCheck, Brain, Briefcase, Building2, Clapperboard, Coins, Compass, FileText,
  Gauge, Globe, Gift, Handshake, Headphones, Heart, Hash, Images, LayoutDashboard, Link2, ListOrdered,
  Mail, Megaphone, Monitor, Newspaper, Palette, PenLine, Receipt, Scale, Settings, Share2, ShieldCheck,
  Star, Tag, Trophy, Landmark, UserPlus, Users, Wallet, Wrench, Zap, MessageSquare, ListChecks, Layers, Crown, Send,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  Overview: LayoutDashboard,
  Stories: PenLine,
  Queue: ListOrdered,
  Comments: MessageSquare,
  Breaking: Zap,
  Polls: ListChecks,
  Magazine: Newspaper,
  Graphics: Palette,
  Editorial: FileText,
  Pages: FileText,
  CMS: Layers,
  Typography: PenLine,
  Jobs: Briefcase,
  Entertainment: Clapperboard,
  Discovery: Compass,
  Intelligence: Brain,
  Employers: Building2,
  "Wealth / Savings": Wallet,
  "Reader earn": Coins,
  Community: Users,
  Services: Wrench,
  Competitions: Trophy,
  Earnings: Coins,
  Payouts: Send,
  Payroll: Receipt,
  Rates: Hash,
  Float: Scale,
  Claims: BadgeCheck,
  Advertising: Megaphone,
  Affiliates: Link2,
  Subscriptions: Star,
  People: Users,
  Staff: UserPlus,
  Contributors: PenLine,
  Support: Headphones,
  Messages: Mail,
  Notifications: Bell,
  Referrals: Gift,
  "My topics": Tag,
  "Social networks": Share2,
  Social: Globe,
  Analytics: Gauge,
  Performance: Activity,
  Setup: Settings,
  Settings: Settings,
  Security: ShieldCheck,
  System: Monitor,
  "Super admin": Crown,
  Profile: Award,
  Activity: Activity,
  Finance: Landmark,
  "Sample CVs": FileText,
  "Recipes kitchen": Heart,
  Recipes: Heart,
  Ranking: Trophy,
  "Website text, CV price & top bar": Settings,
  Handshake: Handshake,
  Images: Images,
  Hope: Heart,
  Events: Star,
  Education: Brain,
};

/** Renders the page icon. Unknown names show the fallback text (emoji) so nothing breaks. */
export function AdminIcon({ name, fallback, className = "h-4 w-4" }: { name: string; fallback?: string; className?: string }) {
  const Icon = ICONS[name];
  if (Icon) return <Icon className={className} strokeWidth={1.8} aria-hidden="true" />;
  return <span aria-hidden="true">{fallback || "•"}</span>;
}
