import { useEffect, useState } from "react";
import AOS from "aos";
import { supabase, supabaseConfigMissing } from "./lib/supabase";
import {
  Bell,
  BriefcaseBusiness,
  ChevronRight,
  CircleDollarSign,
  FileText,
  Inbox,
  LockKeyhole,
  Mail,
  LayoutDashboard,
  Menu,
  MoreHorizontal,
  Palette,
  Search,
  Settings,
  Sun,
  Moon,
  UserRound,
  X,
} from "lucide-react";

type Theme = "light" | "dark";
type Route =
  | "overview"
  | "inbox"
  | "quotes"
  | "content"
  | "campaigns"
  | "account"
  | "settings";
type Overlay = "sidebar" | "notifications" | "profile" | null;

const navItems: {
  route: Route;
  label: string;
  icon: typeof LayoutDashboard;
  badge?: string;
}[] = [
  { route: "overview", label: "Overview", icon: LayoutDashboard },
  { route: "inbox", label: "Unified inbox", icon: Inbox, badge: "15" },
  { route: "quotes", label: "Quotes", icon: CircleDollarSign },
  { route: "content", label: "Site content", icon: FileText },
  { route: "campaigns", label: "Campaigns", icon: Palette },
  { route: "account", label: "Account settings", icon: UserRound },
  { route: "settings", label: "Workspace settings", icon: Settings },
];
const queues = [
  {
    label: "New enquiries",
    value: "12",
    note: "+4 today",
    icon: Inbox,
    tone: "orange",
  },
  {
    label: "Quotes to review",
    value: "7",
    note: "2 urgent",
    icon: CircleDollarSign,
    tone: "navy",
  },
  {
    label: "AI escalations",
    value: "3",
    note: "Needs attention",
    icon: BriefcaseBusiness,
    tone: "purple",
  },
  {
    label: "Active campaigns",
    value: "2",
    note: "1 scheduled",
    icon: Palette,
    tone: "green",
  },
];
const threads = [
  {
    name: "Amani Foods",
    subject: "Brand identity refresh",
    channel: "Quote",
    time: "8 min ago",
    initials: "AF",
    color:
      "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300",
  },
  {
    name: "Nairobi Learning Hub",
    subject: "Website project enquiry",
    channel: "Contact",
    time: "42 min ago",
    initials: "NL",
    color: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  },
  {
    name: "AI handoff",
    subject: "Visitor requested a human reply",
    channel: "AI chat",
    time: "1 hr ago",
    initials: "AI",
    color:
      "bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300",
  },
];

export function App() {
  const [authenticated, setAuthenticated] = useState(false);
  const [authReady, setAuthReady] = useState(supabaseConfigMissing);
  useEffect(() => {
    AOS.init({
      duration: 650,
      easing: "ease-out-cubic",
      once: true,
      offset: 18,
      disable: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    });
  }, []);
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setAuthenticated(Boolean(data.session));
      setAuthReady(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setAuthenticated(Boolean(session));
        setAuthReady(true);
      },
    );
    return () => listener.subscription.unsubscribe();
  }, []);
  if (!authReady) return <AuthLoading />;
  if (!authenticated) {
    return <AuthPage onAuthenticated={() => setAuthenticated(true)} />;
  }
  return <AdminWorkspace onSignOut={() => setAuthenticated(false)} />;
}

function AdminWorkspace({ onSignOut }: { onSignOut: () => void }) {
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem("merit-admin-theme") as Theme) || "light",
  );
  const [route, setRoute] = useState<Route>("overview");
  const [overlay, setOverlay] = useState<Overlay>(null);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("merit-admin-theme", theme);
  }, [theme]);
  useEffect(() => {
    requestAnimationFrame(() => AOS.refreshHard());
  }, [route]);
  const navigate = (next: Route) => {
    setRoute(next);
    setOverlay(null);
  };
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      {overlay && (
        <button
          className="fixed inset-0 z-20 cursor-default bg-slate-950/20 backdrop-blur-[3px] dark:bg-slate-950/45"
          onClick={() => setOverlay(null)}
          aria-label="Close overlay"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-72 border-r border-slate-200 bg-white px-5 py-6 transition-transform dark:border-slate-800 dark:bg-slate-900 lg:translate-x-0 ${overlay === "sidebar" ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center justify-between px-2">
          <Brand />
          <button
            className="icon-button lg:hidden"
            onClick={() => setOverlay(null)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>
        <nav className="mt-10 space-y-1">
          {navItems.map((item) => (
            <NavItem
              key={item.route}
              {...item}
              active={route === item.route}
              onClick={() => navigate(item.route)}
            />
          ))}
        </nav>
        <button
          onClick={() => navigate("content")}
          className="absolute inset-x-5 bottom-6 rounded-2xl bg-secondary-500 p-4 text-left text-white shadow-glow"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-200">
            System status
          </p>
          <p className="mt-2 text-sm font-semibold">All services operational</p>
          <div className="mt-3 flex items-center gap-2 text-xs text-blue-100">
            <span className="h-2 w-2 rounded-full bg-emerald-300" /> Supabase
            connection ready
          </div>
        </button>
      </aside>
      <div className="lg:pl-72">
        <header
          className={`sticky top-0 border-b border-slate-200/80 bg-slate-50/90 px-4 py-4 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-950/90 ${overlay === "notifications" || overlay === "profile" ? "z-30" : "z-10"}`}
        >
          <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                className="icon-button lg:hidden"
                onClick={() => setOverlay("sidebar")}
                aria-label="Open navigation"
              >
                <Menu size={20} />
              </button>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Monday, 7 December 2026
                </p>
                <h1 className="font-display text-xl font-bold sm:text-2xl">
                  {pageTitle(route)}
                </h1>
              </div>
            </div>
            <div className="relative flex items-center gap-2">
              <button
                className="icon-button hidden sm:inline-flex"
                onClick={() => navigate("inbox")}
                aria-label="Search"
              >
                <Search size={18} />
              </button>
              <button
                className="icon-button relative"
                onClick={() =>
                  setOverlay(
                    overlay === "notifications" ? null : "notifications",
                  )
                }
                aria-label="Open notifications"
              >
                <Bell size={18} />
                <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-slate-50 bg-primary-500 dark:border-slate-950" />
              </button>
              <button
                className="icon-button"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                aria-label="Toggle theme"
              >
                {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button
                className="ml-1 flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-700 dark:bg-primary-500/15 dark:text-primary-300"
                onClick={() =>
                  setOverlay(overlay === "profile" ? null : "profile")
                }
                aria-label="Open profile menu"
              >
                IA
              </button>
              {overlay === "notifications" && <NotificationPanel />}
              {overlay === "profile" && (
                <ProfilePanel
                  onNavigate={(nextRoute) => navigate(nextRoute)}
                  onSignOut={() => {
                    void supabase?.auth.signOut();
                    setOverlay(null);
                    onSignOut();
                  }}
                />
              )}
            </div>
          </div>
        </header>
        <main
          data-aos="fade-up"
          className={`mx-auto max-w-[1500px] px-4 py-8 transition-[filter] duration-300 sm:px-8 ${overlay ? "blur-sm" : ""}`}
        >
          <Page route={route} onNavigate={navigate} />
        </main>
      </div>
    </div>
  );
}

function AuthLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
      <div
        className="h-10 w-10 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600"
        aria-label="Loading authentication"
      />
    </main>
  );
}

function AuthPage({ onAuthenticated }: { onAuthenticated: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const isValidEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value.trim());
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    const normalizedEmail = email.trim();
    if (!normalizedEmail || !isValidEmail(normalizedEmail)) {
      setError("Enter a valid admin email address.");
      return;
    }
    if (password.length < 8) {
      setError("Your password must be at least 8 characters.");
      return;
    }
    if (!supabase) {
      setError(
        "Supabase authentication is not configured for this environment.",
      );
      return;
    }
    setLoading(true);
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });
    setLoading(false);
    if (authError) {
      setError("The email or password is incorrect.");
      return;
    }
    setError("");
    onAuthenticated();
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 py-10 dark:bg-slate-950 sm:px-6">
      <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary-300/20 blur-3xl" />
      <div className="absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-secondary-500/20 blur-3xl" />
      <section
        data-aos="fade-up"
        className="relative grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 lg:grid-cols-[0.9fr_1.1fr]"
      >
        <div className="hidden bg-secondary-500 p-10 text-white lg:block">
          <Brand />
          <div className="mt-24 max-w-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">
              Private workspace
            </p>
            <h1 className="mt-4 font-display text-4xl font-bold leading-tight">
              Keep every opportunity moving.
            </h1>
            <p className="mt-5 text-sm leading-7 text-blue-100">
              Manage enquiries, quotes, campaigns, and customer conversations
              from one secure place.
            </p>
          </div>
          <div className="mt-24 flex items-center gap-2 text-xs text-blue-100">
            <LockKeyhole size={15} /> Access restricted to Merit administrators
          </div>
        </div>
        <div className="p-6 sm:p-10">
          <div className="lg:hidden">
            <Brand />
          </div>
          <div className="mx-auto max-w-md lg:pt-6">
            <p className="mt-10 text-sm font-semibold uppercase tracking-[0.18em] text-primary-600 dark:text-primary-400 lg:mt-0">
              Welcome back
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold">
              Sign in to Merit Admin
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
              Use your administrator email and password to continue.
            </p>
            <form onSubmit={submit} noValidate className="mt-8 space-y-5">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold">
                  Email address
                </span>
                <span className="relative block">
                  <Mail className="field-icon" size={18} />
                  <input
                    className={`ds-field pl-11 ${submitted && !isValidEmail(email) ? "field-error" : ""}`}
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setError("");
                    }}
                    placeholder="admin@meritgraphics.co.ke"
                  />
                </span>
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-semibold">
                  Password
                </span>
                <span className="relative block">
                  <LockKeyhole className="field-icon" size={18} />
                  <input
                    className={`ds-field pl-11 pr-12 ${submitted && password.length < 8 ? "field-error" : ""}`}
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setError("");
                    }}
                    placeholder="Minimum 8 characters"
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </span>
              </label>
              {error && (
                <p
                  role="alert"
                  className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 dark:bg-red-500/10 dark:text-red-300"
                >
                  {error}
                </p>
              )}
              <button
                disabled={loading}
                className="w-full rounded-xl bg-primary-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-primary-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in…" : "Sign in securely"}
              </button>
            </form>
            <p className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <LockKeyhole size={14} /> Your session stays on this device until
              you sign out.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

function Brand() {
  return (
    <div className="flex items-center">
      <img
        src="/brand/merit-logo.jpg"
        alt="Merit Graphics"
        className="h-12 w-auto max-w-[12rem] rounded-xl object-contain"
      />
    </div>
  );
}
function pageTitle(route: Route) {
  return {
    overview: "Good morning, Ian",
    inbox: "Unified inbox",
    quotes: "Quotes pipeline",
    content: "Site content",
    campaigns: "Campaign studio",
    account: "Account settings",
    settings: "Workspace settings",
  }[route];
}
function NavItem({
  icon: Icon,
  label,
  active,
  badge,
  onClick,
}: {
  icon: typeof LayoutDashboard;
  label: string;
  active: boolean;
  badge?: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`nav-item ${active ? "nav-item-active" : ""}`}
    >
      <Icon size={19} />
      <span>{label}</span>
      {badge && (
        <span className="ml-auto rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-bold text-primary-700 dark:bg-primary-500/15 dark:text-primary-300">
          {badge}
        </span>
      )}
    </button>
  );
}
function Page({
  route,
  onNavigate,
}: {
  route: Route;
  onNavigate: (route: Route) => void;
}) {
  if (route === "inbox") return <InboxPage />;
  if (route === "quotes") return <QuotesPage />;
  if (route === "content") return <ContentPage />;
  if (route === "campaigns") return <CampaignsPage />;
  if (route === "account") return <AccountPage />;
  if (route === "settings") return <SettingsPage />;
  return <OverviewPage onNavigate={onNavigate} />;
}

function OverviewPage({ onNavigate }: { onNavigate: (route: Route) => void }) {
  return (
    <div data-aos="fade-up" className="space-y-8">
      <section
        data-aos="fade-down"
        className="rounded-3xl bg-gradient-to-br from-secondary-500 via-secondary-600 to-secondary-950 p-6 text-white shadow-glow sm:p-8"
      >
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">
            Operations overview
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Keep every opportunity moving.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-7 text-blue-100 sm:text-base">
            Your unified inbox brings enquiries, quotes, and AI handoffs into
            one calm workspace.
          </p>
          <button
            onClick={() => onNavigate("inbox")}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-secondary-600 transition hover:bg-blue-50"
          >
            Open inbox <ChevronRight size={16} />
          </button>
        </div>
      </section>
      <section
        data-aos="fade-up"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {queues.map(({ label, value, note, icon: Icon, tone }) => (
          <button
            onClick={() =>
              onNavigate(
                label === "Quotes to review"
                  ? "quotes"
                  : label === "Active campaigns"
                    ? "campaigns"
                    : "inbox",
              )
            }
            className="card p-5 text-left transition hover:-translate-y-0.5 hover:shadow-lg"
            key={label}
          >
            <div className={`metric-icon ${tone}`}>
              <Icon size={20} />
            </div>
            <div className="mt-5 flex items-end justify-between gap-3">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {label}
                </p>
                <p className="mt-1 font-display text-3xl font-bold">{value}</p>
              </div>
              <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                {note}
              </p>
            </div>
          </button>
        ))}
      </section>
      <section
        data-aos="fade-up"
        className="grid gap-6 xl:grid-cols-[1.5fr_1fr]"
      >
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 p-5 dark:border-slate-800">
            <div>
              <h3 className="font-display text-lg font-bold">
                Recent activity
              </h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Your latest customer conversations
              </p>
            </div>
            <button
              onClick={() => onNavigate("inbox")}
              className="text-sm font-bold text-primary-600 hover:text-primary-700 dark:text-primary-400"
            >
              View all
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {threads.map((thread) => (
              <div
                className="flex items-center gap-4 p-5 transition hover:bg-slate-50 dark:hover:bg-slate-800/40"
                key={thread.name}
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xs font-bold ${thread.color}`}
                >
                  {thread.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{thread.name}</p>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      {thread.channel}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-sm text-slate-500 dark:text-slate-400">
                    {thread.subject}
                  </p>
                </div>
                <span className="hidden text-xs text-slate-400 sm:inline">
                  {thread.time}
                </span>
                <MoreHorizontal size={18} className="text-slate-400" />
              </div>
            ))}
          </div>
        </div>
        <CampaignCard onNavigate={() => onNavigate("campaigns")} />
      </section>
    </div>
  );
}

function Workspace({
  title,
  action,
  children,
}: {
  title: string;
  action: string;
  children: React.ReactNode;
}) {
  return (
    <div data-aos="fade-up" className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary-600 dark:text-primary-400">
            Workspace
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold">{title}</h2>
        </div>
        <button
          onClick={() =>
            window.alert(`${action} is ready for Supabase integration.`)
          }
          className="rounded-xl bg-primary-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-primary-700"
        >
          {action}
        </button>
      </div>
      {children}
    </div>
  );
}
function InboxPage() {
  return (
    <Workspace title="All customer conversations" action="New reply">
      <div className="space-y-4">
        <div className="card p-3 sm:flex sm:items-center sm:gap-4">
          <p className="px-3 py-2 text-xs font-bold uppercase tracking-[0.18em] text-slate-400 sm:shrink-0">
            Filters
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              "All threads · 15",
              "Unread · 8",
              "Quotes · 7",
              "Contact forms · 5",
              "AI handoffs · 3",
            ].map((filter, i) => (
              <button
                onClick={() => window.alert(`Filter applied: ${filter}`)}
                className={`rounded-xl px-3 py-2 text-left text-sm font-semibold transition ${i === 0 ? "bg-primary-50 text-primary-700 dark:bg-primary-500/10 dark:text-primary-300" : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"}`}
                key={filter}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
        <div className="card divide-y divide-slate-100 overflow-hidden dark:divide-slate-800">
          {threads
            .concat({
              name: "Kijani Collective",
              subject: "Social media design retainer",
              channel: "Contact",
              time: "Yesterday",
              initials: "KC",
              color:
                "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
            })
            .map((thread) => (
              <button
                onClick={() => window.alert(`Opening ${thread.name}`)}
                className="flex w-full items-center gap-4 p-5 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/40"
                key={thread.name}
              >
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl text-xs font-bold ${thread.color}`}
                >
                  {thread.initials}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2 font-semibold">
                    {thread.name}
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] uppercase text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      {thread.channel}
                    </span>
                  </span>
                  <span className="mt-1 block truncate text-sm text-slate-500 dark:text-slate-400">
                    {thread.subject}
                  </span>
                </span>
                <span className="text-xs text-slate-400">{thread.time}</span>
              </button>
            ))}
        </div>
      </div>
    </Workspace>
  );
}
function QuotesPage() {
  return (
    <Workspace title="Move proposals from review to won" action="Create quote">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {["Submitted", "Reviewing", "Sent", "Won"].map((stage, i) => (
          <div className="card min-h-64 p-4" key={stage}>
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold">{stage}</h3>
              <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-bold text-slate-500 dark:bg-slate-800">
                {[4, 3, 2, 5][i]}
              </span>
            </div>
            <div className="mt-4 space-y-3">
              <button
                onClick={() =>
                  window.alert(
                    `Opening ${i < 3 ? ["Amani Foods", "Nairobi Learning Hub", "Kijani Collective"][i] : "Tawi Health"}`,
                  )
                }
                className="w-full rounded-2xl border border-slate-200 p-4 text-left transition hover:border-primary-300 hover:shadow-sm dark:border-slate-800"
              >
                <p className="font-semibold">
                  {i < 3
                    ? [
                        "Amani Foods",
                        "Nairobi Learning Hub",
                        "Kijani Collective",
                      ][i]
                    : "Tawi Health"}
                </p>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  {i < 3
                    ? ["KES 185,000", "KES 240,000", "KES 72,000"][i]
                    : "KES 96,000"}
                </p>
                <p className="mt-3 text-xs font-bold text-primary-600 dark:text-primary-400">
                  Open details →
                </p>
              </button>
            </div>
          </div>
        ))}
      </div>
    </Workspace>
  );
}
function ContentPage() {
  return (
    <Workspace title="Manage public-facing content" action="Add content">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[
          [
            "Portfolio projects",
            "24 published",
            "Reorder case studies and featured work.",
          ],
          [
            "Services",
            "6 published",
            "Update service descriptions and packages.",
          ],
          [
            "Testimonials",
            "11 published",
            "Review social proof before it appears publicly.",
          ],
          [
            "Site settings",
            "Contact and SEO",
            "Manage contact details, socials, and defaults.",
          ],
          [
            "Media library",
            "38 assets",
            "Choose approved public and private media.",
          ],
          [
            "Chatbot settings",
            "Online",
            "Control the assistant prompt and escalation rules.",
          ],
        ].map(([title, status, description]) => (
          <button
            className="card p-5 text-left transition hover:-translate-y-0.5 hover:shadow-lg"
            key={title}
          >
            <div className="flex items-center justify-between">
              <FileText size={20} className="text-primary-600" />
              <Settings size={17} className="text-slate-400" />
            </div>
            <h3 className="mt-6 font-display text-lg font-bold">{title}</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {description}
            </p>
            <p className="mt-5 text-xs font-bold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
              {status}
            </p>
          </button>
        ))}
      </div>
    </Workspace>
  );
}
function CampaignsPage() {
  return (
    <Workspace
      title="Control seasonal site experiences"
      action="Create campaign"
    >
      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-bold">Campaigns</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Preview, schedule, publish, or pause designs.
              </p>
            </div>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              2 active
            </span>
          </div>
          <div className="mt-6 space-y-3">
            {[
              ["Black Friday 2026", "Expired", "Default design restored"],
              ["Studio refresh", "Live", "Homepage · Services"],
              ["Black Friday 2027", "Draft", "Starts 19 Nov 2027"],
            ].map(([name, status, detail]) => (
              <button
                className="flex w-full items-center gap-4 rounded-2xl border border-slate-200 p-4 text-left transition hover:border-primary-300 dark:border-slate-800"
                key={name}
              >
                <span className="h-3 w-3 rounded-full bg-primary-500" />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{name}</span>
                  <span className="mt-1 block text-sm text-slate-500 dark:text-slate-400">
                    {detail}
                  </span>
                </span>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {status}
                </span>
                <ChevronRight size={17} className="text-slate-400" />
              </button>
            ))}
          </div>
        </div>
        <CampaignCard />
      </div>
    </Workspace>
  );
}
function AccountPage() {
  return (
    <Workspace title="Manage your administrator account" action="Save profile">
      <div className="grid max-w-3xl gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="card p-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-100 text-xl font-bold text-primary-700 dark:bg-primary-500/15 dark:text-primary-300">
            IA
          </div>
          <h3 className="mt-5 font-display text-xl font-bold">Ian Atetwe</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Administrator
          </p>
          <p className="mt-6 text-sm leading-6 text-slate-500 dark:text-slate-400">
            Your account controls access to the private CMS workspace.
          </p>
        </div>
        <div className="card space-y-5 p-6">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">
              Display name
            </span>
            <input className="ds-field" defaultValue="Ian Atetwe" />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">
              Admin email
            </span>
            <input
              className="ds-field"
              type="email"
              defaultValue="admin@meritgraphics.co.ke"
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">
              Two-factor authentication
            </span>
            <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <span>
                <strong className="block text-sm">Authenticator app</strong>
                <span className="mt-1 block text-xs text-emerald-600">
                  Enabled
                </span>
              </span>
              <button className="text-sm font-bold text-primary-600 dark:text-primary-400">
                Manage
              </button>
            </div>
          </label>
        </div>
      </div>
    </Workspace>
  );
}

function SettingsPage() {
  return (
    <Workspace title="Configure the admin workspace" action="Save settings">
      <div className="grid max-w-4xl gap-4 sm:grid-cols-2">
        <button className="card p-5 text-left">
          <Settings className="text-primary-600" size={21} />
          <h3 className="mt-5 font-display text-lg font-bold">Notifications</h3>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Choose which lead, quote, AI, and campaign events notify you.
          </p>
          <span className="mt-5 block text-xs font-bold uppercase tracking-wide text-emerald-600">
            Push enabled
          </span>
        </button>
        <button className="card p-5 text-left">
          <Palette className="text-primary-600" size={21} />
          <h3 className="mt-5 font-display text-lg font-bold">
            Public-site defaults
          </h3>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Manage fallback campaign design and publishing preferences.
          </p>
          <span className="mt-5 block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Default theme active
          </span>
        </button>
      </div>
    </Workspace>
  );
}

function CampaignCard({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-display text-lg font-bold">Live campaign</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Current public-site promotion
          </p>
        </div>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
          Live
        </span>
      </div>
      <div className="mt-6 rounded-2xl bg-slate-950 p-5 text-white">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary-300">
          Black Friday
        </p>
        <h4 className="mt-3 font-display text-2xl font-bold">
          Make your brand impossible to miss.
        </h4>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          Design packages built for businesses ready to move.
        </p>
        <button
          onClick={onNavigate}
          className="mt-5 rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-bold transition hover:bg-primary-500"
        >
          Manage campaign
        </button>
      </div>
      <div className="mt-5 flex items-center justify-between text-sm">
        <span className="text-slate-500 dark:text-slate-400">
          Expires in 18 days
        </span>
        <span className="font-bold text-primary-600 dark:text-primary-400">
          Preview ready
        </span>
      </div>
    </div>
  );
}
function NotificationPanel() {
  return (
    <div className="overlay-panel right-0 top-14 w-80">
      <div className="flex items-center justify-between">
        <h2 className="font-display font-bold">Notifications</h2>
        <span className="rounded-full bg-primary-100 px-2 py-1 text-xs font-bold text-primary-700 dark:bg-primary-500/15 dark:text-primary-300">
          3 new
        </span>
      </div>
      <div className="mt-4 space-y-2">
        {[
          "New quote from Amani Foods",
          "AI conversation escalated",
          "Black Friday campaign expires soon",
        ].map((item) => (
          <button
            className="w-full rounded-xl p-3 text-left text-sm transition hover:bg-slate-100 dark:hover:bg-slate-800"
            key={item}
          >
            <p className="font-semibold">{item}</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              A few minutes ago
            </p>
          </button>
        ))}
      </div>
      <button className="mt-3 w-full border-t border-slate-200 pt-3 text-sm font-bold text-primary-600 dark:border-slate-800 dark:text-primary-400">
        Mark all as read
      </button>
    </div>
  );
}
function ProfilePanel({
  onNavigate,
  onSignOut,
}: {
  onNavigate: (route: Route) => void;
  onSignOut: () => void;
}) {
  return (
    <div className="overlay-panel right-0 top-14 w-60">
      <div className="flex items-center gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-700 dark:bg-primary-500/15 dark:text-primary-300">
          IA
        </div>
        <div>
          <p className="font-semibold">Ian Atetwe</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Administrator
          </p>
        </div>
      </div>
      <button onClick={() => onNavigate("account")} className="panel-action">
        <UserRound size={17} /> Account settings
      </button>
      <button onClick={() => onNavigate("settings")} className="panel-action">
        <Settings size={17} /> Workspace settings
      </button>
      <button
        onClick={onSignOut}
        className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-left text-sm font-semibold text-red-600 dark:border-slate-800"
      >
        Sign out
      </button>
    </div>
  );
}
