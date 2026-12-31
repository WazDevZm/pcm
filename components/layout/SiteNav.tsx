'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { forwardRef, useEffect, useState, type ButtonHTMLAttributes } from 'react'
import {
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronRight,
  GitBranch,
  HandHeart,
  Heart,
  Image as ImageIcon,
  LayoutDashboard,
  LibraryBig,
  LogIn,
  LogOut,
  Megaphone,
  Menu,
  MessagesSquare,
  Newspaper,
  Palette,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  User,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { PcmLogo, PcmShield } from '@/components/brand/PcmShield'
import { BRAND } from '@/lib/brand'
import { MerchCartButton } from '@/components/merch/MerchCartSheet'
import { useAuth } from '@/components/auth/AuthProvider'
import { FRONTEND_ONLY } from '@/lib/config'
import { DEFAULT_BANDS } from '@/lib/bands-data'
import { cn } from '@/lib/utils'

type NavItem = { name: string; href: string; description?: string; icon?: LucideIcon }

const navGroups: Record<'bands' | 'ministry' | 'discover', { label: string; items: NavItem[] }> = {
  bands: {
    label: 'Bands',
    items: [
      { name: 'All bands', href: '/bands', description: 'Find your place to serve', icon: Users },
      ...DEFAULT_BANDS.map((b) => ({ name: b.name, href: `/bands/${b.slug}` })),
      { name: 'Committees', href: '/committees', description: 'Leadership & structure', icon: GitBranch },
    ],
  },
  ministry: {
    label: 'Ministry',
    items: [
      { name: 'Events', href: '/events', description: 'What’s coming up', icon: Calendar },
      { name: 'Programs', href: '/programs', description: 'Worship, study & fellowship', icon: Sparkles },
      { name: 'Prayer request', href: '/prayer-request', description: 'Named or anonymous', icon: Heart },
      { name: 'Counseling', href: '/counseling', description: 'Confidential pastoral care', icon: MessagesSquare },
      { name: 'Get involved', href: '/support', description: 'Coming soon', icon: HandHeart },
    ],
  },
  discover: {
    label: 'Discover',
    items: [
      { name: 'News & testimonies', href: '/news', icon: Newspaper },
      { name: 'Gallery', href: '/gallery', icon: ImageIcon },
      { name: 'Resources', href: '/resources', icon: BookOpen },
      { name: 'Magazines', href: '/magazines', icon: LibraryBig },
      { name: 'Posters', href: '/posters', icon: Megaphone },
    ],
  },
}

type NavGroupKey = keyof typeof navGroups

const groupPaths: Record<NavGroupKey, string[]> = {
  bands: ['/bands', '/committees'],
  ministry: ['/events', '/programs', '/support', '/counseling', '/prayer-request'],
  discover: ['/news', '/gallery', '/resources', '/magazines', '/posters'],
}

const isPathActive = (pathname: string, href: string) =>
  pathname === href || (href !== '/' && pathname.startsWith(href + '/'))

const navLinkClass = (active?: boolean) =>
  cn(
    'relative inline-flex h-10 shrink-0 items-center gap-1 rounded-full px-3.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-gold',
    active ? 'opacity-100' : 'opacity-80 hover:opacity-100 hover:bg-current/10',
    active &&
      'after:absolute after:bottom-1 after:left-1/2 after:h-1 after:w-1 after:-translate-x-1/2 after:rounded-full after:bg-gold'
  )

const NavTrigger = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & { label: string; active?: boolean; open?: boolean }
>(({ label, active, open, className, ...props }, ref) => (
  <button ref={ref} type="button" className={cn(navLinkClass(active), className)} aria-expanded={open} {...props}>
    {label}
    <ChevronDown className={cn('h-3.5 w-3.5 opacity-60 transition-transform duration-200', open && 'rotate-180')} />
  </button>
))
NavTrigger.displayName = 'NavTrigger'

const panelClass =
  'z-[300] rounded-2xl border border-border bg-white p-2 text-ink shadow-[0_20px_50px_rgba(10,31,77,0.18)]'

function NavFlyout({ groupKey, onOpenChange }: { groupKey: NavGroupKey; onOpenChange: (open: boolean) => void }) {
  const pathname = usePathname()
  const group = navGroups[groupKey]
  const [open, setOpen] = useState(false)
  const active = groupPaths[groupKey].some((p) => pathname.startsWith(p))

  const change = (v: boolean) => {
    setOpen(v)
    onOpenChange(v)
  }

  return (
    <DropdownMenu open={open} onOpenChange={change} modal={false}>
      <DropdownMenuTrigger asChild>
        <NavTrigger label={group.label} active={active} open={open} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" sideOffset={12} collisionPadding={12} className={cn(panelClass, 'w-72 max-h-[70vh] overflow-y-auto')}>
        {group.items.map((item) => {
          const Icon = item.icon
          const current = isPathActive(pathname, item.href)
          return (
            <DropdownMenuItem key={item.href} asChild className="p-0 focus:bg-transparent">
              <Link
                href={item.href}
                className={cn(
                  'flex w-full items-center gap-3 rounded-xl px-2.5 py-2 transition-colors cursor-pointer',
                  current ? 'bg-navy-soft' : 'hover:bg-canvas focus:bg-canvas'
                )}
              >
                <span
                  className={cn(
                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                    Icon ? 'bg-navy-soft text-navy' : 'bg-transparent'
                  )}
                >
                  {Icon ? <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} /> : <span className="h-1.5 w-1.5 rounded-full bg-gold" />}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold leading-tight text-ink">{item.name}</span>
                  {item.description && (
                    <span className="block text-xs text-muted-foreground leading-snug mt-0.5">{item.description}</span>
                  )}
                </span>
              </Link>
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function initials(name?: string | null, email?: string) {
  const src = (name || email || '?').trim()
  const parts = src.split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || '?'
}

function AccountMenu() {
  const { user, profile, isLeader, isPublicity, managedBands, signOut } = useAuth()

  if (!FRONTEND_ONLY && !user) {
    return (
      <Link
        href="/login"
        className="hidden md:inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium opacity-85 hover:bg-current/10 hover:opacity-100 transition"
      >
        <LogIn className="h-4 w-4" />
        Sign in
      </Link>
    )
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Your account"
          className="hidden md:flex h-10 w-10 items-center justify-center rounded-full border border-current/25 bg-current/10 text-[13px] font-bold hover:bg-current/20 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          {user ? initials(profile?.name, user.email) : <User className="h-4 w-4" />}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={10} className={cn(panelClass, 'w-60')}>
        {user && (
          <>
            <DropdownMenuLabel className="px-2.5 py-2">
              <span className="block text-sm font-semibold text-ink truncate">{profile?.name || 'Signed in'}</span>
              <span className="block text-xs font-normal text-muted-foreground truncate">{user.email}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuItem asChild className="rounded-lg px-2.5 py-2 cursor-pointer">
          <Link href="/member-dashboard">
            <LayoutDashboard className="text-navy" /> My dashboard
          </Link>
        </DropdownMenuItem>
        {(FRONTEND_ONLY || isPublicity) && (
          <DropdownMenuItem asChild className="rounded-lg px-2.5 py-2 cursor-pointer">
            <Link href="/admin">
              <ShieldCheck className="text-navy" /> {isLeader || FRONTEND_ONLY ? 'Admin dashboard' : 'Website content'}
            </Link>
          </DropdownMenuItem>
        )}
        {(FRONTEND_ONLY || isPublicity) && (
          <DropdownMenuItem asChild className="rounded-lg px-2.5 py-2 cursor-pointer">
            <Link href="/studio">
              <Palette className="text-navy" /> Studio (posters)
            </Link>
          </DropdownMenuItem>
        )}
        {(FRONTEND_ONLY || isLeader || managedBands.length > 0) && (
          <DropdownMenuItem asChild className="rounded-lg px-2.5 py-2 cursor-pointer">
            <Link href={managedBands.length === 1 && !isLeader ? `/band-admin/${managedBands[0]}` : '/band-admin'}>
              <Users className="text-navy" /> {managedBands.length === 1 && !isLeader ? 'My band dashboard' : 'Band dashboards'}
            </Link>
          </DropdownMenuItem>
        )}
        {user && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() => signOut()}
              className="rounded-lg px-2.5 py-2 cursor-pointer text-destructive focus:text-destructive"
            >
              <LogOut className="text-destructive" /> Sign out
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** App-style grouped list row (mobile: ListRow) */
function SheetRow({ item, onNavigate }: { item: NavItem; onNavigate: () => void }) {
  const pathname = usePathname()
  const Icon = item.icon ?? Users
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={cn(
        'flex items-center gap-3 px-4 py-3 transition-colors',
        isPathActive(pathname, item.href) ? 'bg-navy-soft/60' : 'hover:bg-canvas'
      )}
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-soft text-navy">
        <Icon className="h-5 w-5" strokeWidth={1.75} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold text-ink">{item.name}</span>
        {item.description && <span className="block text-[13px] text-muted-foreground">{item.description}</span>}
      </span>
      <ChevronRight className="h-4 w-4 text-[#8a93a3]" />
    </Link>
  )
}

function MobileSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { user, profile, isLeader, isPublicity, managedBands, signOut } = useAuth()
  const close = () => onOpenChange(false)

  const sections: { label: string; items: NavItem[] }[] = [
    { label: 'Care', items: navGroups.ministry.items.filter((i) => ['/prayer-request', '/counseling', '/support'].includes(i.href)) },
    {
      label: 'Ministry',
      items: [
        navGroups.bands.items[0],
        ...navGroups.ministry.items.filter((i) => ['/events', '/programs'].includes(i.href)),
        { name: 'Merch store', href: '/merch', description: 'Wear the message', icon: ShoppingBag },
        navGroups.bands.items[navGroups.bands.items.length - 1],
      ],
    },
    { label: 'Discover', items: navGroups.discover.items },
  ]

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>
        <button
          type="button"
          className="lg:hidden flex h-10 w-10 items-center justify-center rounded-full hover:bg-current/10 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-gold"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-sm bg-canvas border-border p-0 flex flex-col gap-0">
        <SheetHeader className="px-5 pt-5 pb-4 text-left">
          <SheetTitle className="font-display text-2xl text-ink">Menu</SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-5">
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-white p-4">
            <PcmShield className="h-12" />
            <div className="min-w-0">
              <p className="font-bold text-ink truncate">
                {user ? `Hi, ${(profile?.name || 'friend').split(' ')[0]}` : `Welcome to ${BRAND.name}`}
              </p>
              <p className="text-[13px] text-muted-foreground leading-snug">
                {user ? user.email : 'Join us, or sign in to RSVP and track your requests.'}
              </p>
            </div>
          </div>

          {user ? (
            <div className="overflow-hidden rounded-2xl border border-border bg-white divide-y divide-border">
              <SheetRow item={{ name: 'My dashboard', href: '/member-dashboard', icon: LayoutDashboard }} onNavigate={close} />
              {(FRONTEND_ONLY || isPublicity) && (
                <SheetRow item={{ name: isLeader ? 'Admin dashboard' : 'Website content', href: '/admin', icon: ShieldCheck }} onNavigate={close} />
              )}
              {(FRONTEND_ONLY || isPublicity) && (
                <SheetRow item={{ name: 'Studio (posters)', href: '/studio', icon: Palette }} onNavigate={close} />
              )}
              {(FRONTEND_ONLY || isLeader || managedBands.length > 0) && (
                <SheetRow
                  item={{
                    name: managedBands.length === 1 && !isLeader ? 'My band dashboard' : 'Band dashboards',
                    href: managedBands.length === 1 && !isLeader ? `/band-admin/${managedBands[0]}` : '/band-admin',
                    icon: Users,
                  }}
                  onNavigate={close}
                />
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Button asChild size="lg" variant="gold">
                <Link href="/register" onClick={close}>Join PCM</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/login" onClick={close}>Sign in</Link>
              </Button>
            </div>
          )}

          {sections.map((section) => (
            <div key={section.label}>
              <p className="eyebrow text-muted-foreground px-1 mb-2">{section.label}</p>
              <div className="overflow-hidden rounded-2xl border border-border bg-white divide-y divide-border">
                {section.items.map((item) => (
                  <SheetRow key={item.href} item={item} onNavigate={close} />
                ))}
              </div>
            </div>
          ))}

          {user && (
            <Button
              variant="destructive"
              size="lg"
              className="w-full"
              onClick={() => {
                close()
                signOut()
              }}
            >
              <LogOut /> Sign out
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

function Brand() {
  return (
    <Link
      href="/"
      className="flex items-center gap-3 shrink-0 min-w-0 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-gold"
      aria-label={`${BRAND.name} home`}
    >
      <PcmLogo tone="onDark" priority theme />
    </Link>
  )
}

/** Longest matching menu entry, e.g. "Welfare Band" on /bands/welfare-band */
const pageName = (pathname: string) =>
  [...Object.values(navGroups).flatMap((g) => g.items), { name: 'Merch', href: '/merch' }]
    .filter((i) => isPathActive(pathname, i.href))
    .sort((a, b) => b.href.length - a.href.length)[0]?.name ?? ''

const EASE = 'ease-[cubic-bezier(0.3,1.15,0.4,1)]'

/**
 * Floating menu used on every page. Scrolling down shrinks it to the name of the section or page you are on;
 * pointing at it, tabbing to it or going back up opens it out again.
 * A page names its sections with data-nav="…" (see app/page.tsx).
 */
export function SiteNav() {
  const { user } = useAuth()
  const pathname = usePathname()
  const [sheetOpen, setSheetOpen] = useState(false)
  const [top, setTop] = useState(true)
  const [hover, setHover] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [section, setSection] = useState('')

  useEffect(() => {
    setSheetOpen(false)
    setHover(false)
  }, [pathname])

  useEffect(() => {
    let frame = 0
    const look = () => {
      frame = 0
      setTop(window.scrollY < 80)
      const passed = [...document.querySelectorAll<HTMLElement>('[data-nav]')].filter((el) => el.getBoundingClientRect().top < window.innerHeight * 0.4)
      setSection(passed[passed.length - 1]?.dataset.nav ?? '')
    }
    const onScroll = () => {
      frame ||= requestAnimationFrame(look)
    }
    look()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [pathname])

  const here = section || pageName(pathname)
  const wide = top || hover || menuOpen || !here
  const slot = cn('hidden overflow-hidden transition-[grid-template-columns,opacity] duration-500 lg:grid', EASE)

  return (
    <header className="pointer-events-none fixed inset-x-3 top-3 z-[100] flex justify-center sm:top-5">
      <div
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
        onPointerLeave={() => setHover(false)}
        onFocus={(e) => e.target.matches(':focus-visible') && setHover(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHover(false)}
        className="island-in pointer-events-auto flex h-16 w-full max-w-md items-center sm:max-w-lg justify-between rounded-full bg-navy-deep/95 pl-4 pr-2.5 text-white shadow-[0_18px_40px_-16px_rgba(10,31,77,0.6)] ring-1 ring-white/10 backdrop-blur-md lg:w-auto lg:max-w-none"
      >
        <Brand />

        <div aria-hidden className={cn(slot, wide ? 'grid-cols-[0fr] opacity-0' : 'grid-cols-[1fr]')}>
          <span className="min-w-0 overflow-hidden whitespace-nowrap text-sm text-white/80">
            <span className="block px-7">{here}</span>
          </span>
        </div>
        <div className={cn(slot, wide ? 'grid-cols-[1fr]' : 'grid-cols-[0fr] opacity-0')}>
          <nav className="flex min-w-0 items-center gap-0.5 overflow-hidden px-1 [&>:first-child]:ml-5 [&>:last-child]:mr-4" aria-label="Main">
            {(['bands', 'ministry', 'discover'] as const).map((key) => (
              <NavFlyout key={key} groupKey={key} onOpenChange={setMenuOpen} />
            ))}
            <Link href="/merch" className={navLinkClass(pathname.startsWith('/merch'))}>
              Merch
            </Link>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <MerchCartButton className="relative flex h-10 w-10 items-center justify-center rounded-full opacity-85 transition hover:bg-white/10 hover:opacity-100" />
          <AccountMenu />
          <Link
            href={user ? '/bands' : '/register'}
            className="group ml-1 hidden h-11 items-center gap-2 whitespace-nowrap rounded-full bg-gold px-5 text-sm font-semibold text-ink transition-colors hover:bg-[#e4b457] lg:inline-flex"
          >
            {user ? 'Find a band' : 'Join PCM'}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <MobileSheet open={sheetOpen} onOpenChange={setSheetOpen} />
        </div>
      </div>
    </header>
  )
}
