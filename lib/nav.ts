import { BookOpen, CalendarDays, Clapperboard, ClipboardList, Crosshair, Route, Users, type LucideIcon } from 'lucide-react';

export interface NavItem { href: string; label: string; icon: LucideIcon; hint: string }

export const NAV: NavItem[] = [
  { href: '/strategies',   label: 'Strategies',   icon: Route,         hint: 'Draw and replay strats on each map' },
  { href: '/comp',         label: 'Compos',       icon: Users,         hint: 'The five agents we play on each map' },
  { href: '/match-notes',  label: 'Match notes',  icon: ClipboardList, hint: 'Scores, attack and defense rounds, notes' },
  { href: '/planning',     label: 'Planning',     icon: CalendarDays,  hint: 'When the whole team is available' },
  { href: '/anti-strats',  label: 'Anti-strats',  icon: Crosshair,     hint: 'Setups and habits of each opponent' },
  { href: '/vod-reviews',  label: 'VOD reviews',  icon: Clapperboard,  hint: 'Round-by-round debriefs' },
  { href: '/fundamentals', label: 'Fundamentals', icon: BookOpen,      hint: 'Comms, trading, economy, roles, tempo' },
];
