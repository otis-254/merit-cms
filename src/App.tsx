import { useEffect, useState } from 'react'
import { Bell, BriefcaseBusiness, ChevronRight, CircleDollarSign, FileText, Inbox, LayoutDashboard, Menu, Moon, MoreHorizontal, Palette, Search, Sun, X } from 'lucide-react'

type Theme = 'light' | 'dark'

const queues = [
  { label: 'New enquiries', value: '12', note: '+4 today', icon: Inbox, tone: 'orange' },
  { label: 'Quotes to review', value: '7', note: '2 urgent', icon: CircleDollarSign, tone: 'navy' },
  { label: 'AI escalations', value: '3', note: 'Needs attention', icon: BriefcaseBusiness, tone: 'purple' },
  { label: 'Active campaigns', value: '2', note: '1 scheduled', icon: Palette, tone: 'green' },
]

const threads = [
  { name: 'Amani Foods', subject: 'Brand identity refresh', channel: 'Quote', time: '8 min ago', initials: 'AF', color: 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300' },
  { name: 'Nairobi Learning Hub', subject: 'Website project enquiry', channel: 'Contact', time: '42 min ago', initials: 'NL', color: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300' },
  { name: 'AI handoff', subject: 'Visitor requested a human reply', channel: 'AI chat', time: '1 hr ago', initials: 'AI', color: 'bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300' },
]

export function App() {
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('merit-admin-theme') as Theme) || 'light')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('merit-admin-theme', theme)
  }, [theme])

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <aside className={`fixed inset-y-0 left-0 z-30 w-72 border-r border-slate-200 bg-white px-5 py-6 transition-transform dark:border-slate-800 dark:bg-slate-900 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between px-2">
          <div><p className="font-display text-xl font-bold text-secondary-500 dark:text-blue-300">Merit<span className="text-primary-600">.</span></p><p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">Admin workspace</p></div>
          <button className="icon-button lg:hidden" onClick={() => setSidebarOpen(false)} aria-label="Close navigation"><X size={18} /></button>
        </div>
        <nav className="mt-10 space-y-1">
          <NavItem icon={LayoutDashboard} label="Overview" active />
          <NavItem icon={Inbox} label="Unified inbox" badge="15" />
          <NavItem icon={CircleDollarSign} label="Quotes" />
          <NavItem icon={FileText} label="Site content" />
          <NavItem icon={Palette} label="Campaigns" />
        </nav>
        <div className="absolute inset-x-5 bottom-6 rounded-2xl bg-secondary-500 p-4 text-white shadow-glow">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-200">System status</p>
          <p className="mt-2 text-sm font-semibold">All services operational</p>
          <div className="mt-3 flex items-center gap-2 text-xs text-blue-100"><span className="h-2 w-2 rounded-full bg-emerald-300" /> Supabase connection ready</div>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-slate-50/90 px-4 py-4 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-950/90 sm:px-8">
          <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4">
            <div className="flex items-center gap-3"><button className="icon-button lg:hidden" onClick={() => setSidebarOpen(true)} aria-label="Open navigation"><Menu size={20} /></button><div><p className="text-sm text-slate-500 dark:text-slate-400">Monday, 7 December 2026</p><h1 className="font-display text-xl font-bold sm:text-2xl">Good morning, Ian</h1></div></div>
            <div className="flex items-center gap-2"><button className="icon-button hidden sm:inline-flex" aria-label="Search"><Search size={18} /></button><button className="icon-button" aria-label="Notifications"><Bell size={18} /></button><button className="icon-button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Toggle theme">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button><div className="ml-1 flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-700 dark:bg-primary-500/15 dark:text-primary-300">IA</div></div>
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] space-y-8 px-4 py-8 sm:px-8">
          <section className="rounded-3xl bg-gradient-to-br from-secondary-500 via-secondary-600 to-secondary-950 p-6 text-white shadow-glow sm:p-8"><div className="max-w-2xl"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">Operations overview</p><h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">Keep every opportunity moving.</h2><p className="mt-3 max-w-xl text-sm leading-7 text-blue-100 sm:text-base">Your unified inbox brings enquiries, quotes, and AI handoffs into one calm workspace.</p><button className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-secondary-600 transition hover:bg-blue-50">Open inbox <ChevronRight size={16} /></button></div></section>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{queues.map(({ label, value, note, icon: Icon, tone }) => <div className="card p-5" key={label}><div className={`metric-icon ${tone}`}><Icon size={20} /></div><div className="mt-5 flex items-end justify-between gap-3"><div><p className="text-sm text-slate-500 dark:text-slate-400">{label}</p><p className="mt-1 font-display text-3xl font-bold">{value}</p></div><p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{note}</p></div></div>)}</section>
          <section className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
            <div className="card overflow-hidden"><div className="flex items-center justify-between border-b border-slate-200 p-5 dark:border-slate-800"><div><h3 className="font-display text-lg font-bold">Recent activity</h3><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Your latest customer conversations</p></div><button className="text-sm font-bold text-primary-600 hover:text-primary-700 dark:text-primary-400">View all</button></div><div className="divide-y divide-slate-100 dark:divide-slate-800">{threads.map((thread) => <div className="flex items-center gap-4 p-5 transition hover:bg-slate-50 dark:hover:bg-slate-800/40" key={thread.name}><div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xs font-bold ${thread.color}`}>{thread.initials}</div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="font-semibold">{thread.name}</p><span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:bg-slate-800 dark:text-slate-400">{thread.channel}</span></div><p className="mt-1 truncate text-sm text-slate-500 dark:text-slate-400">{thread.subject}</p></div><div className="flex items-center gap-3"><span className="hidden text-xs text-slate-400 sm:inline">{thread.time}</span><MoreHorizontal size={18} className="text-slate-400" /></div></div>)}</div></div>
            <div className="card p-5"><div className="flex items-start justify-between"><div><h3 className="font-display text-lg font-bold">Live campaign</h3><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Current public-site promotion</p></div><span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">Live</span></div><div className="mt-6 rounded-2xl bg-slate-950 p-5 text-white"><p className="text-xs font-bold uppercase tracking-[0.18em] text-primary-300">Black Friday</p><h4 className="mt-3 font-display text-2xl font-bold">Make your brand impossible to miss.</h4><p className="mt-3 text-sm leading-6 text-slate-300">Design packages built for businesses ready to move.</p><button className="mt-5 rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-bold transition hover:bg-primary-500">Preview campaign</button></div><div className="mt-5 flex items-center justify-between text-sm"><span className="text-slate-500 dark:text-slate-400">Expires in 18 days</span><button className="font-bold text-primary-600 dark:text-primary-400">Manage</button></div></div>
          </section>
        </main>
      </div>
    </div>
  )
}

function NavItem({ icon: Icon, label, active = false, badge }: { icon: typeof LayoutDashboard; label: string; active?: boolean; badge?: string }) { return <button className={`nav-item ${active ? 'nav-item-active' : ''}`}><Icon size={19} /><span>{label}</span>{badge && <span className="ml-auto rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-bold text-primary-700 dark:bg-primary-500/15 dark:text-primary-300">{badge}</span>}</button> }

