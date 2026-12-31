import { Activity, BookOpen, GraduationCap, Heart, Megaphone, Music, Send, Store, Users, Utensils, type LucideIcon } from 'lucide-react'

const ICONS: Record<string, LucideIcon> = {
  'bible-study-band': BookOpen,
  'publicity-committee': Megaphone,
  'welfare-band': Heart,
  'health-band': Activity,
  'witnessing-band': Users,
  'stu-mm': Send,
  'creativity-arts-band': Music,
  'education-committee': GraduationCap,
  'catering-committee': Utensils,
  'entrepreneurship-committee': Store,
}

export const bandIcon = (slug?: string | null): LucideIcon => ICONS[slug ?? ''] ?? Users
