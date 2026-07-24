import {
  LayoutGrid, Church, ClipboardCheck, Wallet, Megaphone, CalendarDays,
  Users, FileBarChart2, Settings, LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const NAV: NavItem[] = [
  { href: "/", label: "Tableau de bord", icon: LayoutGrid },
  { href: "/cultes", label: "Cultes", icon: Church },
  { href: "/presences", label: "Présences", icon: ClipboardCheck },
  { href: "/offrandes", label: "Offrandes", icon: Wallet },
  { href: "/annonces", label: "Annonces", icon: Megaphone },
  { href: "/calendrier", label: "Calendrier", icon: CalendarDays },
  { href: "/membres", label: "Membres", icon: Users },
  { href: "/rapports", label: "Rapports", icon: FileBarChart2 },
  { href: "/parametres", label: "Paramètres", icon: Settings },
];
