import { Activity, BookOpen, GraduationCap, Heart, Megaphone, Music, Palette, Send, Store, Users, Utensils, type LucideIcon } from 'lucide-react'

const ICONS: Record<string, LucideIcon> = {
  'bible-study-band': BookOpen,
  'publicity-committee': Megaphone,
  'welfare-band': Heart,
  'health-band': Activity,
  'witnessing-band': Users,
  'stu-mm': Send,
  'creativity-arts-band': Palette,
  'education-committee': GraduationCap,
  'catering-committee': Utensils,
  'entrepreneurship-committee': Store,
  'music-committee': Music,
}

export const bandIcon = (slug?: string | null): LucideIcon => ICONS[slug ?? ''] ?? Users
