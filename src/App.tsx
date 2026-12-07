import { Fragment, useEffect, useRef, useState } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import { supabase, supabaseConfigMissing } from "./lib/supabase";
import { validateAttachment, validateEmailForm } from "./lib/formValidation";
import {
  Bell,
  BriefcaseBusiness,
  BarChart3,
  BellRing,
  Camera,
  Check,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  FileText,
  FolderKanban,
  Inbox,
  LockKeyhole,
  Mail,
  Paperclip,
  Send,
  ListTodo,
  LayoutDashboard,
  Menu,
  MoreHorizontal,
  Palette,
  PenLine,
  Megaphone,
  Receipt,
  RotateCcw,
  RefreshCw,
  Search,
  Sparkles,
  Settings,
  ShieldCheck,
  Sun,
  Moon,
  Smartphone,
  Trash2,
  UserRound,
  Users,
  Link2,
  X,
} from "lucide-react";

type Theme = "light" | "dark";
type Route =
  | "overview"
  | "inbox"
  | "customers"
  | "quotes"
  | "projects"
  | "invoices"
  | "campaigns"
  | "content"
  | "tasks"
  | "reports"
  | "insights"
  | "email"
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
  { route: "inbox", label: "Unified inbox", icon: Inbox },
  { route: "customers", label: "Customers", icon: Users },
  { route: "quotes", label: "Quotes", icon: CircleDollarSign },
  { route: "projects", label: "Projects", icon: FolderKanban },
  { route: "invoices", label: "Invoices & payments", icon: Receipt },
  { route: "content", label: "Site content", icon: FileText },
  { route: "campaigns", label: "Campaigns", icon: Megaphone },
  { route: "tasks", label: "Tasks & follow-ups", icon: ListTodo },
  { route: "reports", label: "Reports", icon: BarChart3 },
  { route: "insights", label: "AI insights", icon: Sparkles },
  { route: "email", label: "Send email", icon: Mail },
  { route: "account", label: "Account settings", icon: UserRound },
  { route: "settings", label: "Workspace settings", icon: Settings },
];
const queues = [
  {
    label: "New enquiries",
    value: "12",
    note: "Live count",
    icon: Inbox,
    tone: "orange",
  },
  {
    label: "Quotes to review",
    value: "7",
    note: "Live count",
    icon: CircleDollarSign,
    tone: "navy",
  },
  {
    label: "AI escalations",
    value: "3",
    note: "Live count",
    icon: BriefcaseBusiness,
    tone: "purple",
  },
  {
    label: "Active campaigns",
    value: "2",
    note: "Current total",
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

type OverviewData = {
  enquiries: number;
  quotes: number;
  escalations: number;
  campaigns: number | null;
  activity: {
    name: string;
    subject: string;
    channel: string;
    time: string;
    initials: string;
    color: string;
  }[];
};

export function App() {
  const [authenticated, setAuthenticated] = useState(false);
  const [authReady, setAuthReady] = useState(supabaseConfigMissing);
  useEffect(() => {
    if (!authReady) return;
    AOS.init({
      duration: 650,
      easing: "ease-out-cubic",
      once: true,
      offset: 24,
      disableMutationObserver: true,
    });
    const frame = requestAnimationFrame(() => AOS.refreshHard());
    const fallback = window.setTimeout(
      () => document.documentElement.classList.add("aos-fallback"),
      1800,
    );
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(fallback);
    };
  }, [authReady, authenticated]);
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
  const [inboxCount, setInboxCount] = useState<string>("—");
  const [adminName, setAdminName] = useState("");
  const [pullDistance, setPullDistance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const pullStart = useRef<number | null>(null);
  const pullActive = useRef(false);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("merit-admin-theme", theme);
  }, [theme]);
  useEffect(() => {
    const firstFrame = requestAnimationFrame(() => {
      requestAnimationFrame(() => AOS.refreshHard());
    });
    return () => cancelAnimationFrame(firstFrame);
  }, [route]);
  useEffect(() => {
    let active = true;
    async function loadAdminState() {
      if (!supabase) return;
      const [{ data: userData }, profile, contacts, quotes, ai] = await Promise.all([
        supabase.auth.getUser(),
        supabase.from("admin_profiles").select("full_name").maybeSingle(),
        supabase.from("contact_submissions").select("id", { count: "exact", head: true }).eq("status", "new"),
        supabase.from("quote_requests").select("id", { count: "exact", head: true }).in("status", ["submitted", "reviewing"]),
        supabase.from("ai_conversations").select("id", { count: "exact", head: true }).eq("status", "escalated"),
      ]);
      if (!active) return;
      const fullName = (profile.data?.full_name ?? userData.user?.user_metadata?.full_name ?? "").trim();
      setAdminName(fullName);
      if (!fullName) setRoute("account");
      if (!contacts.error && !quotes.error && !ai.error) setInboxCount(String((contacts.count ?? 0) + (quotes.count ?? 0) + (ai.count ?? 0)));
    }
    void loadAdminState();
    return () => { active = false; };
  }, []);
  const navigate = (next: Route) => {
    setRoute(next);
    setOverlay(null);
  };
  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (refreshing || window.scrollY > 0) return;
    pullStart.current = event.touches[0]?.clientY ?? null;
    pullActive.current = false;
  };
  const handleTouchMove = (event: React.TouchEvent<HTMLDivElement>) => {
    if (refreshing || pullStart.current === null || window.scrollY > 0) return;
    const delta = event.touches[0]?.clientY - pullStart.current;
    if (delta <= 0) return;
    pullActive.current = true;
    setPullDistance(Math.min(92, Math.round(delta * 0.42)));
  };
  const handleTouchEnd = () => {
    if (pullStart.current === null) return;
    const shouldRefresh = pullActive.current && pullDistance >= 58;
    pullStart.current = null;
    pullActive.current = false;
    if (!shouldRefresh) {
      setPullDistance(0);
      return;
    }
    setRefreshing(true);
    setPullDistance(64);
    window.setTimeout(() => window.location.reload(), 420);
  };
  return (
    <div
      className="min-h-screen bg-[#f7f5f2] text-slate-900 transition-colors dark:bg-[#171b1f] dark:text-slate-100"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div
        aria-live="polite"
        className="pull-refresh-indicator"
        style={{
          transform: `translate(-50%, ${pullDistance - 52}px)`,
          opacity: pullDistance > 0 ? 1 : 0,
        }}
      >
        <RefreshCw
          size={16}
          className={refreshing ? "animate-spin" : pullDistance >= 58 ? "rotate-180 transition-transform" : ""}
        />
        <span>{refreshing ? "Refreshing" : pullDistance >= 58 ? "Release to refresh" : "Pull to refresh"}</span>
      </div>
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
              badge={item.route === "inbox" ? inboxCount : item.badge}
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
          <p className="mt-2 text-sm font-semibold">Systems operational</p>
          <div className="mt-3 flex items-center gap-2 text-xs text-blue-100">
            <span className="h-2 w-2 rounded-full bg-emerald-300" /> Supabase
            connection ready
          </div>
        </button>
      </aside>
      <div className="lg:pl-72">
        <header
          className={`sticky top-0 border-b border-[#e9e4de]/80 bg-[#f7f5f2]/90 px-4 py-4 backdrop-blur-xl dark:border-slate-800/80 dark:bg-[#171b1f]/90 ${overlay === "notifications" || overlay === "profile" ? "z-30" : "z-10"}`}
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
                {adminName ? adminName.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase() : "AD"}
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
  const [email, setEmail] = useState(() => localStorage.getItem("merit-admin-login-email") ?? "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem("merit-admin-theme") as Theme) || "light");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [recovering, setRecovering] = useState(false);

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
    if (remember) localStorage.setItem("merit-admin-login-email", normalizedEmail);
    else localStorage.removeItem("merit-admin-login-email");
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
  const recoverPassword = async () => {
    const normalizedEmail = email.trim();
    if (!isValidEmail(normalizedEmail)) { setSubmitted(true); setError("Enter your admin email first to request a reset link."); return; }
    if (!supabase) { setError("Supabase authentication is not configured for this environment."); return; }
    setRecovering(true); setError(""); setMessage("");
    const { error: recoveryError } = await supabase.auth.resetPasswordForEmail(normalizedEmail, { redirectTo: window.location.origin });
    setRecovering(false);
    if (recoveryError) setError("We could not send a reset link. Please try again.");
    else setMessage("If this admin email exists, a password reset link has been sent.");
  };
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("merit-admin-theme", theme);
  }, [theme]);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f7f5f2] px-4 py-6 transition-colors dark:bg-[#171b1f] sm:px-6 sm:py-10">
      <section className="relative grid min-h-[min(760px,calc(100vh-3rem))] w-full max-w-6xl overflow-hidden rounded-[2rem] border border-[#e9e4de] bg-[#fffdfa] shadow-[0_24px_80px_rgb(46_42_38_/_0.14)] dark:border-slate-800 dark:bg-slate-900 lg:grid-cols-[0.95fr_1.05fr]">
        <div data-aos="fade-right" className="relative hidden overflow-hidden bg-secondary-600 p-8 text-white lg:flex lg:flex-col lg:justify-between xl:p-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgb(229_107_93_/_0.34),transparent_32%),linear-gradient(135deg,#202a33_0%,#131a20_70%)]" />
          <div className="absolute -bottom-20 -right-14 h-72 w-72 rounded-full border-[34px] border-primary-500/20" />
          <div className="absolute right-20 top-32 h-36 w-36 rotate-12 rounded-[2rem] border border-white/10 bg-white/[0.04]" />
          <div className="relative"><Brand /></div>
          <div className="relative max-w-md">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-primary-300">Merit Graphics workspace</p>
            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.08] xl:text-5xl">Crafting Ideas.<br />Building Brands.</h1>
            <p className="mt-6 max-w-sm text-sm leading-7 text-slate-300">A focused command centre for enquiries, quotes, customer relationships, and the work that moves every brand forward.</p>
            <div className="mt-8 space-y-4 text-sm text-slate-200">
              {["See every opportunity in one place", "Respond faster with shared context", "Keep your brand operations secure"].map((benefit) => <p className="flex items-center gap-3" key={benefit}><span className="h-2 w-2 rounded-full bg-primary-400" />{benefit}</p>)}
            </div>
          </div>
          <div className="relative flex items-center gap-2 text-xs text-slate-400"><LockKeyhole size={15} className="text-primary-300" /> Restricted to authorised Merit administrators</div>
        </div>
        <div data-aos="fade-up" className="flex flex-col justify-center p-6 sm:p-10 lg:p-14">
          <div className="lg:hidden">
            <Brand />
          </div>
          <div className="mx-auto w-full max-w-md">
            <div className="flex items-center justify-between"><p className="text-sm font-bold uppercase tracking-[0.18em] text-primary-600 dark:text-primary-400">Welcome back</p><button type="button" className="icon-button" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label="Toggle appearance">{theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}</button></div>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">Sign in to your workspace</h2>
            <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
              Use your secure administrator credentials to continue.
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
                    aria-invalid={submitted && !isValidEmail(email)}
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
              <div className="flex items-center justify-between gap-4 text-sm"><label className="flex items-center gap-2 text-slate-500 dark:text-slate-400"><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} className="h-4 w-4 accent-primary-600" /> Remember email</label><button type="button" onClick={recoverPassword} disabled={recovering} className="font-semibold text-primary-600 hover:text-primary-700 disabled:opacity-60">{recovering ? "Sending…" : "Forgot password?"}</button></div>
              {error && (
                <p
                  role="alert"
                  className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 dark:bg-red-500/10 dark:text-red-300"
                >
                  {error}
                </p>
              )}
              {message && <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">{message}</p>}
              <button
                disabled={loading}
                className="w-full rounded-xl bg-primary-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-primary-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing you in…" : "Sign in securely"}
              </button>
            </form>
            <p className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <LockKeyhole size={14} /> Your session stays on this device until
              you sign out.
            </p>
            <div className="mt-10 flex items-center justify-between border-t border-slate-200 pt-5 text-xs text-slate-400 dark:border-slate-800"><span>© {new Date().getFullYear()} Merit Graphics</span><span className="flex gap-4"><a href="/privacy" className="hover:text-primary-600">Privacy Policy</a><a href="mailto:support@meritgraphics.co.ke" className="hover:text-primary-600">Support</a></span></div>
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
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  return {
    overview: greeting,
    inbox: "Unified inbox",
    customers: "Customers",
    quotes: "Quotes pipeline",
    projects: "Projects",
    invoices: "Invoices & payments",
    tasks: "Tasks & follow-ups",
    reports: "Reports",
    insights: "AI insights",
    email: "Send email",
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
  if (route === "inbox") return <LiveInboxPage />;
  if (route === "customers") return <CustomersPage />;
  if (route === "quotes") return <LiveQuotesPage />;
  if (route === "projects") return <ProjectsPage />;
  if (route === "content") return <LiveContentPage />;
  if (route === "invoices") return <InvoicesPage />;
  if (route === "campaigns") return <CampaignsLivePage />;
  if (route === "tasks") return <TasksPage />;
  if (route === "reports") return <ReportsPage />;
  if (route === "insights") return <AIInsightsPage />;
  if (route === "email") return <EmailComposerPage />;
  if (route === "account") return <PremiumAccountPage />;
  if (route === "settings") return <SettingsPage />;
  return <OverviewPage onNavigate={onNavigate} />;
}

function OverviewPage({ onNavigate }: { onNavigate: (route: Route) => void }) {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    async function loadOverview() {
      if (!supabase) {
        setError("Supabase is not configured for this environment.");
        setLoading(false);
        return;
      }
      const [enquiries, quotes, escalations, recentEnquiries, recentQuotes] =
        await Promise.all([
          supabase
            .from("contact_submissions")
            .select("id", { count: "exact", head: true })
            .eq("status", "new"),
          supabase
            .from("quote_requests")
            .select("id", { count: "exact", head: true })
            .in("status", ["submitted", "reviewing"]),
          supabase
            .from("ai_conversations")
            .select("id", { count: "exact", head: true })
            .eq("status", "escalated"),
          supabase
            .from("contact_submissions")
            .select("name, company, service, created_at")
            .order("created_at", { ascending: false })
            .limit(3),
          supabase
            .from("quote_requests")
            .select("name, company, notes, created_at")
            .order("created_at", { ascending: false })
            .limit(3),
        ]);
      const failed = [
        enquiries,
        quotes,
        escalations,
        recentEnquiries,
        recentQuotes,
      ].find((result) => result.error);
      if (failed?.error) {
        if (active) {
          setError("We could not load the overview data.");
          setLoading(false);
        }
        return;
      }
      if (!active) return;
      const contactActivity = (recentEnquiries.data ?? []).map((item) => ({
        name: item.company || item.name,
        subject: `${item.service} enquiry`,
        channel: "Contact",
        time: new Date(item.created_at).toLocaleDateString(),
        initials: item.name.slice(0, 2).toUpperCase(),
        color:
          "bg-primary-50 text-primary-700 dark:bg-primary-500/15 dark:text-primary-300",
      }));
      const quoteActivity = (recentQuotes.data ?? []).map((item) => ({
        name: item.company || item.name,
        subject: item.notes || "Quotation request",
        channel: "Quote",
        time: new Date(item.created_at).toLocaleDateString(),
        initials: item.name.slice(0, 2).toUpperCase(),
        color:
          "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
      }));
      setData({
        enquiries: enquiries.count ?? 0,
        quotes: quotes.count ?? 0,
        escalations: escalations.count ?? 0,
        campaigns: null,
        activity: [...contactActivity, ...quoteActivity].slice(0, 5),
      });
      setLoading(false);
    }
    void loadOverview();
    return () => {
      active = false;
    };
  }, []);
  const queueValues = [
    data?.enquiries,
    data?.quotes,
    data?.escalations,
    data?.campaigns,
  ];
  return (
    <div data-aos="fade-up" className="space-y-8">
      <section className="rounded-2xl border border-[#e9e4de] bg-[#fffdfa] p-6 shadow-[0_8px_24px_rgb(46_42_38_/_0.05)] dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400">
            Overview
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Your operations at a glance.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500 dark:text-slate-400 sm:text-base">
            Monitor live customer activity, quotations, and operational
            readiness from one workspace.
          </p>
          <button
            onClick={() => onNavigate("inbox")}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-700"
          >
            Open inbox <ChevronRight size={16} />
          </button>
        </div>
      </section>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {queues.map(({ label, note, icon: Icon, tone }, index) => (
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
                <p className="mt-1 font-display text-3xl font-bold">
                  {loading ? "—" : (queueValues[index] ?? "—")}
                </p>
              </div>
              <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                {note}
              </p>
            </div>
          </button>
        ))}
      </section>
      <section className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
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
            {error ? (
              <p className="p-6 text-sm font-semibold text-red-600 dark:text-red-300">
                {error}
              </p>
            ) : loading ? (
              <p className="p-6 text-sm text-slate-500">
                Loading live activity…
              </p>
            ) : data?.activity.length ? (
              data.activity.map((thread) => (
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
              ))
            ) : (
              <p className="p-6 text-sm text-slate-500">
                No recent activity yet.
              </p>
            )}
          </div>
        </div>
        <CampaignCard />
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
  const [actionMessage, setActionMessage] = useState("");
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary-600 dark:text-primary-400">
            Workspace
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold">{title}</h2>
        </div>
        <button
          onClick={() => setActionMessage(`${action} is available from the records below.`)}
          className="rounded-xl bg-primary-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-primary-700"
        >
          {action}
        </button>
      </div>
      {actionMessage && <div className="rounded-xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm font-semibold text-primary-700 dark:border-primary-500/30 dark:bg-primary-500/10 dark:text-primary-300">{actionMessage}</div>}
      {children}
    </div>
  );
}
type InboxRecord = {
  id: string;
  name: string;
  subject: string;
  channel: "Contact" | "Quote" | "AI chat";
  status: string;
  time: string;
  initials: string;
  detail: string;
  email: string;
  phone: string;
};

type CustomerRecord = {
  key: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  sources: string[];
  lastActivity: string;
};

function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [expandedCustomer, setExpandedCustomer] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    async function loadCustomers() {
      if (!supabase) {
        setError("Supabase is not configured for this environment.");
        setLoading(false);
        return;
      }
      const [contacts, quotes] = await Promise.all([
        supabase
          .from("contact_submissions")
          .select("name, email, phone, company, created_at, source")
          .order("created_at", { ascending: false })
          .limit(200),
        supabase
          .from("quote_requests")
          .select("name, email, phone, company, created_at, source")
          .order("created_at", { ascending: false })
          .limit(200),
      ]);
      const failed = [contacts, quotes].find((result) => result.error);
      if (failed?.error) {
        if (active) {
          setError("We could not load customers.");
          setLoading(false);
        }
        return;
      }
      if (!active) return;
      const byEmail = new Map<string, CustomerRecord>();
      [
        ...(contacts.data ?? []).map((row) => ({ ...row, source: "Contact" })),
        ...(quotes.data ?? []).map((row) => ({ ...row, source: "Quote" })),
      ].forEach((row) => {
        const key = row.email.toLowerCase();
        const existing = byEmail.get(key);
        if (existing) {
          if (!existing.sources.includes(row.source))
            existing.sources.push(row.source);
          return;
        }
        byEmail.set(key, {
          key,
          name: row.name,
          company: row.company || "Individual customer",
          email: row.email,
          phone: row.phone || "Not provided",
          sources: [row.source],
          lastActivity: new Date(row.created_at).toLocaleDateString(),
        });
      });
      setCustomers([...byEmail.values()]);
      setLoading(false);
    }
    void loadCustomers();
    return () => {
      active = false;
    };
  }, []);
  const visible = customers.filter((customer) =>
    `${customer.name} ${customer.company} ${customer.email}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  return (
    <Workspace title="Customer directory" action="Add customer">
      <div className="space-y-4">
        <div className="card flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative min-w-0 flex-1">
            <Search className="field-icon" size={17} />
            <input
              className="ds-field pl-10"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search customers by name, company, or email"
            />
          </div>
          <span className="px-3 text-sm text-slate-500 dark:text-slate-400">
            {loading
              ? "Loading…"
              : `${visible.length} customer${visible.length === 1 ? "" : "s"}`}
          </span>
        </div>
        <div className="card overflow-hidden">
          {error ? (
            <p className="p-8 text-sm font-semibold text-red-600 dark:text-red-300">
              {error}
            </p>
          ) : loading ? (
            <p className="p-8 text-sm text-slate-500">
              Loading customer records…
            </p>
          ) : visible.length === 0 ? (
            <div className="p-12 text-center">
              <Users className="mx-auto text-slate-400" size={28} />
              <p className="mt-4 font-semibold">
                {customers.length
                  ? "No customers match your search"
                  : "No customers yet"}
              </p>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Customers will be created from contact and quote submissions.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-[#faf7f4] text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-950">
                  <tr>
                    <th className="px-5 py-4 font-bold">Customer</th>
                    <th className="px-5 py-4 font-bold">Contact</th>
                    <th className="px-5 py-4 font-bold">Sources</th>
                    <th className="px-5 py-4 font-bold">Last activity</th>
                    <th className="px-5 py-4" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {visible.map((customer) => (
                    <tr
                      className="transition hover:bg-[#faf7f4] dark:hover:bg-slate-800/40"
                      key={customer.key}
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold">{customer.name}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          {customer.company}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p>{customer.email}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          {customer.phone}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex gap-1">
                          {customer.sources.map((source) => (
                            <span
                              className="rounded-md bg-primary-50 px-2 py-1 text-xs font-semibold text-primary-700 dark:bg-primary-500/10 dark:text-primary-300"
                              key={source}
                            >
                              {source}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-500">
                        {customer.lastActivity}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => setExpandedCustomer(expandedCustomer === customer.key ? null : customer.key)}
                          className="font-semibold text-primary-600 dark:text-primary-400"
                        >
                          {expandedCustomer === customer.key ? "Close" : "View"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Workspace>
  );
}

function LiveInboxPage() {
  const [records, setRecords] = useState<InboxRecord[]>([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadInbox() {
      if (!supabase) {
        setError("Supabase is not configured for this environment.");
        setLoading(false);
        return;
      }
      const [contacts, quotes, ai] = await Promise.all([
        supabase
          .from("contact_submissions")
          .select("id, name, email, phone, company, service, message, status, created_at")
          .order("created_at", { ascending: false })
          .limit(50),
        supabase
          .from("quote_requests")
          .select("id, name, email, phone, company, business_type, notes, status, created_at")
          .order("created_at", { ascending: false })
          .limit(50),
        supabase
          .from("ai_conversations")
          .select("id, visitor_session_id, status, created_at")
          .order("created_at", { ascending: false })
          .limit(50),
      ]);
      const failed = [contacts, quotes, ai].find((result) => result.error);
      if (failed?.error) {
        if (active) {
          setError("We could not load inbox records.");
          setLoading(false);
        }
        return;
      }
      if (!active) return;
      const contactRows = (contacts.data ?? []).map((item) => ({
        id: item.id,
        name: item.company || item.name,
        subject: `${item.service} enquiry`,
        detail: item.message,
        email: item.email,
        phone: item.phone,
        channel: "Contact" as const,
        status: item.status,
        time: new Date(item.created_at).toLocaleDateString(),
        initials: item.name.slice(0, 2).toUpperCase(),
      }));
      const quoteRows = (quotes.data ?? []).map((item) => ({
        id: item.id,
        name: item.company || item.name,
        subject: `${item.business_type} quotation request`,
        detail: item.notes || "Quotation request received.",
        email: item.email,
        phone: item.phone,
        channel: "Quote" as const,
        status: item.status,
        time: new Date(item.created_at).toLocaleDateString(),
        initials: item.name.slice(0, 2).toUpperCase(),
      }));
      const aiRows = (ai.data ?? []).map((item) => ({
        id: item.id,
        name: item.visitor_session_id || "Website visitor",
        subject: "AI support conversation",
        detail: "Open the AI conversation record to review the full transcript.",
        email: "",
        phone: "",
        channel: "AI chat" as const,
        status: item.status,
        time: new Date(item.created_at).toLocaleDateString(),
        initials: "AI",
      }));
      setRecords(
        [...contactRows, ...quoteRows, ...aiRows].sort((a, b) =>
          b.time.localeCompare(a.time),
        ),
      );
      setLoading(false);
    }
    void loadInbox();
    return () => {
      active = false;
    };
  }, []);

  const visible = records.filter(
    (record) =>
      (filter === "All" || record.channel === filter) &&
      `${record.name} ${record.subject} ${record.status}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  return (
    <Workspace title="All customer conversations" action="New reply">
      <div className="space-y-4">
        <div className="card flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search className="field-icon" size={17} />
            <input
              className="ds-field pl-10"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search enquiries, quotes, and AI conversations"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {["All", "Contact", "Quote", "AI chat"].map((option) => (
              <button
                onClick={() => setFilter(option)}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${filter === option ? "bg-primary-50 text-primary-700 dark:bg-primary-500/10 dark:text-primary-300" : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"}`}
                key={option}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
        <div className="card overflow-hidden">
          {error ? (
            <p className="p-8 text-sm font-semibold text-red-600 dark:text-red-300">
              {error}
            </p>
          ) : loading ? (
            <p className="p-8 text-sm text-slate-500">
              Loading live conversations…
            </p>
          ) : visible.length === 0 ? (
            <div className="p-12 text-center">
              <Inbox className="mx-auto text-slate-400" size={28} />
              <p className="mt-4 font-semibold">
                {records.length
                  ? "No matching conversations"
                  : "No conversations yet"}
              </p>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                New contact, quote, and AI records will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {visible.map((record) => (
                <div key={`${record.channel}-${record.id}`} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                <button onClick={() => setExpandedId(expandedId === `${record.channel}-${record.id}` ? null : `${record.channel}-${record.id}`)} className="flex w-full items-center gap-4 p-5 text-left transition hover:bg-[#faf7f4] dark:hover:bg-slate-800/40">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-xs font-bold text-primary-700 dark:bg-primary-500/15 dark:text-primary-300">
                    {record.initials}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2 font-semibold">
                      {record.name}
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] uppercase text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                        {record.channel}
                      </span>
                    </span>
                    <span className="mt-1 block truncate text-sm text-slate-500 dark:text-slate-400">
                      {record.subject}
                    </span>
                  </span>
                  <span className="hidden rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400 sm:inline-flex">
                    {record.status}
                  </span>
                  <span className="text-xs text-slate-400">{record.time}</span>
                  <ChevronRight size={16} className="text-slate-400" />
                </button>
                {expandedId === `${record.channel}-${record.id}` && <div className="grid gap-4 bg-[#faf7f4] px-5 pb-5 pt-1 text-sm dark:bg-slate-950/40 sm:grid-cols-[1fr_auto]"><div><p className="font-semibold">{record.subject}</p><p className="mt-2 whitespace-pre-wrap leading-6 text-slate-600 dark:text-slate-300">{record.detail}</p></div><div className="text-slate-500"><p>{record.email || "No email recorded"}</p><p className="mt-1">{record.phone || "No phone recorded"}</p></div></div>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Workspace>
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
              "All conversations",
              "Unread · 8",
              "Quotes · 7",
              "Contact forms · 5",
              "AI handoffs · 3",
            ].map((filter, i) => (
              <button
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
function LiveQuotesPage() {
  const [quotes, setQuotes] = useState<
    {
      id: string;
      name: string;
      company: string;
      amount: string;
      status: string;
      createdAt: string;
      email: string;
      phone: string;
    }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedQuote, setExpandedQuote] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    async function loadQuotes() {
      if (!supabase) {
        setError("Supabase is not configured for this environment.");
        setLoading(false);
        return;
      }
      const result = await supabase
        .from("quote_requests")
        .select(
          "id, name, email, phone, company, estimated_min, estimated_max, currency, status, created_at",
        )
        .order("created_at", { ascending: false })
        .limit(100);
      if (result.error) {
        if (active) {
          setError("We could not load quote requests.");
          setLoading(false);
        }
        return;
      }
      if (!active) return;
      setQuotes(
        (result.data ?? []).map((quote) => ({
          id: quote.id,
          name: quote.name,
          company: quote.company || "Individual customer",
          amount: `${quote.currency} ${quote.estimated_min.toLocaleString()}–${quote.estimated_max.toLocaleString()}`,
          status: quote.status,
          createdAt: new Date(quote.created_at).toLocaleDateString(),
          email: quote.email,
          phone: quote.phone || "",
        })),
      );
      setLoading(false);
    }
    void loadQuotes();
    return () => {
      active = false;
    };
  }, []);
  const stages = ["submitted", "reviewing", "sent", "won"];
  return (
    <Workspace title="Quotation pipeline" action="Create quote">
      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {stages.map((stage) => {
            const stageQuotes = quotes.filter(
              (quote) => quote.status === stage,
            );
            return (
              <section className="card min-h-64 p-4" key={stage}>
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold capitalize">{stage}</h3>
                  <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-bold text-slate-500 dark:bg-slate-800">
                    {loading ? "—" : stageQuotes.length}
                  </span>
                </div>
                {error ? (
                  <p className="mt-5 text-sm text-red-600">{error}</p>
                ) : loading ? (
                  <p className="mt-5 text-sm text-slate-500">Loading…</p>
                ) : stageQuotes.length === 0 ? (
                  <p className="mt-5 rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500 dark:border-slate-700">
                    No quotes in this stage.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {stageQuotes.map((quote) => (
                      <Fragment key={quote.id}>
                      <button
                        onClick={() => setExpandedQuote(expandedQuote === quote.id ? null : quote.id)}
                        className="w-full rounded-xl border border-slate-200 p-4 text-left transition hover:border-primary-300 hover:shadow-sm dark:border-slate-800"
                      >
                        <p className="font-semibold">{quote.company}</p>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                          {quote.name}
                        </p>
                        <p className="mt-3 text-sm font-bold text-primary-600 dark:text-primary-400">
                          {quote.amount}
                        </p>
                        <p className="mt-2 text-xs text-slate-400">
                          Submitted {quote.createdAt}
                        </p>
                      </button>
                      {expandedQuote === quote.id && <div className="rounded-xl bg-[#faf7f4] p-3 text-xs text-slate-500 dark:bg-slate-950/40"><p>{quote.email}</p><p className="mt-1">{quote.phone || "No phone recorded"}</p></div>}
                      </Fragment>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
        <div className="card p-5 text-sm text-slate-500 dark:text-slate-400">
          Quote totals are read from the trusted server-calculated request
          snapshot. Proposal editing and status mutations will be enabled after
          the admin Edge Functions are connected.
        </div>
      </div>
    </Workspace>
  );
}

function ProjectsPage() {
  return (
    <Workspace title="Project delivery" action="Create project">
      <div className="card p-8 text-center">
        <FolderKanban className="mx-auto text-slate-400" size={30} />
        <h3 className="mt-5 font-display text-xl font-bold">
          No project records yet
        </h3>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500 dark:text-slate-400">
          The current canonical Supabase migrations do not yet include project,
          milestone, assignment, or task tables. This page is ready for those
          real relationships and will not display invented project records.
        </p>
        <button className="mt-6 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">
          Review schema plan
        </button>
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
function InvoicesPage() {
  return (
    <Workspace title="Invoices & payments" action="Create invoice">
      <div className="card p-8 text-center">
        <Receipt className="mx-auto text-slate-400" size={30} />
        <h3 className="mt-5 font-display text-xl font-bold">
          No invoice records yet
        </h3>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500 dark:text-slate-400">
          The current Supabase migrations do not yet include invoices, payment
          intents, or confirmed payment events. Financial status will remain
          empty until authoritative payment tables and providers are connected.
        </p>
        <p className="mt-5 text-xs font-bold uppercase tracking-wide text-amber-600">
          No financial transactions simulated
        </p>
      </div>
    </Workspace>
  );
}

function LiveContentPage() {
  const [assets, setAssets] = useState<
    {
      id: string;
      title: string;
      mimeType: string;
      status: string;
      createdAt: string;
    }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  useEffect(() => {
    let active = true;
    async function loadAssets() {
      if (!supabase) {
        setError("Supabase is not configured for this environment.");
        setLoading(false);
        return;
      }
      const result = await supabase
        .from("media_assets")
        .select("id, title, mime_type, status, created_at")
        .order("created_at", { ascending: false })
        .limit(100);
      if (result.error) {
        if (active) {
          setError("We could not load site media.");
          setLoading(false);
        }
        return;
      }
      if (!active) return;
      setAssets(
        (result.data ?? []).map((asset) => ({
          id: asset.id,
          title: asset.title,
          mimeType: asset.mime_type,
          status: asset.status,
          createdAt: new Date(asset.created_at).toLocaleDateString(),
        })),
      );
      setLoading(false);
    }
    void loadAssets();
    return () => {
      active = false;
    };
  }, []);
  const visible = assets.filter((asset) =>
    `${asset.title} ${asset.mimeType} ${asset.status}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  return (
    <Workspace title="Site content & media" action="Upload media">
      <div className="space-y-4">
        <div className="card flex items-center gap-3 p-3">
          <div className="relative min-w-0 flex-1">
            <Search className="field-icon" size={17} />
            <input
              className="ds-field pl-10"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search approved media"
            />
          </div>
          <span className="hidden px-2 text-sm text-slate-500 sm:inline">
            {loading ? "Loading…" : `${visible.length} assets`}
          </span>
        </div>
        <div className="card overflow-hidden">
          {error ? (
            <p className="p-8 text-sm font-semibold text-red-600 dark:text-red-300">
              {error}
            </p>
          ) : loading ? (
            <p className="p-8 text-sm text-slate-500">Loading media library…</p>
          ) : visible.length === 0 ? (
            <div className="p-12 text-center">
              <FileText className="mx-auto text-slate-400" size={28} />
              <p className="mt-4 font-semibold">
                {assets.length
                  ? "No media matches your search"
                  : "No media assets yet"}
              </p>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Published site content will be managed from approved media
                records.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {visible.map((asset) => (
                <div className="flex items-center gap-4 p-5" key={asset.id}>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-300">
                    <FileText size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{asset.title}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {asset.mimeType} · Added {asset.createdAt}
                    </p>
                  </div>
                  <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold capitalize text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    {asset.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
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
function CampaignsLivePage() {
  return (
    <Workspace title="Campaign studio" action="Create campaign">
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="card p-6">
          <div className="flex items-start justify-between">
            <div>
              <Megaphone className="text-primary-600" size={24} />
              <h3 className="mt-5 font-display text-xl font-bold">
                Campaign management
              </h3>
              <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500 dark:text-slate-400">
                Schedule controlled public-site experiences such as Black Friday
                offers, announcement bars, and seasonal landing sections.
              </p>
            </div>
            <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-bold text-slate-500 dark:bg-slate-800">
              No campaign records yet
            </span>
          </div>
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
            <p className="font-semibold">No campaign records available</p>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              The campaigns migration must be added before scheduling or
              publishing can be enabled.
            </p>
          </div>
        </div>
        <div className="card p-6">
          <h3 className="font-display text-lg font-bold">
            Publishing safeguards
          </h3>
          <ul className="mt-5 space-y-4 text-sm text-slate-500 dark:text-slate-400">
            <li className="flex gap-3">
              <span className="text-primary-600">01</span>Preview before publish
            </li>
            <li className="flex gap-3">
              <span className="text-primary-600">02</span>Contrast and URL
              validation
            </li>
            <li className="flex gap-3">
              <span className="text-primary-600">03</span>One live campaign per
              surface
            </li>
            <li className="flex gap-3">
              <span className="text-primary-600">04</span>Revision history and
              rollback
            </li>
          </ul>
        </div>
      </div>
    </Workspace>
  );
}

function TasksPage() {
  return (
    <Workspace title="Tasks & follow-ups" action="Create task">
      <div className="card p-8 text-center">
        <ListTodo className="mx-auto text-slate-400" size={30} />
        <h3 className="mt-5 font-display text-xl font-bold">
          No task records yet
        </h3>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500 dark:text-slate-400">
          Follow-up records, owners, due dates, and reminders will appear here
          after the tasks and activity migration is added.
        </p>
        <div className="mx-auto mt-6 grid max-w-xl gap-3 text-left sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
            <p className="text-xs uppercase tracking-wide text-slate-400">
              Today
            </p>
            <p className="mt-2 font-semibold">—</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
            <p className="text-xs uppercase tracking-wide text-slate-400">
              Overdue
            </p>
            <p className="mt-2 font-semibold">—</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
            <p className="text-xs uppercase tracking-wide text-slate-400">
              Assigned
            </p>
            <p className="mt-2 font-semibold">—</p>
          </div>
        </div>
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
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              Ready
            </span>
          </div>
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
            <Palette className="mx-auto text-slate-400" size={24} />
            <p className="mt-4 font-semibold">No campaign records yet</p>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
              Campaign controls will appear here after the canonical campaigns
              migration is added and applied.
            </p>
          </div>
        </div>
        <CampaignCard />
      </div>
    </Workspace>
  );
}
function ReportsPage() {
  return (
    <Workspace title="Reports & insights" action="Export report">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="card p-5">
          <BarChart3 className="text-primary-600" size={22} />
          <h3 className="mt-5 font-display font-bold">Lead conversion</h3>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Contact-to-quote performance over time.
          </p>
        </div>
        <div className="card p-5">
          <CircleDollarSign className="text-primary-600" size={22} />
          <h3 className="mt-5 font-display font-bold">Quote value</h3>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Trusted quote ranges by period and service.
          </p>
        </div>
        <div className="card p-5">
          <Inbox className="text-primary-600" size={22} />
          <h3 className="mt-5 font-display font-bold">Channel activity</h3>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Inbound activity across forms, email, WhatsApp, and AI.
          </p>
        </div>
      </div>
      <div className="card mt-6 p-8 text-center">
        <BarChart3 className="mx-auto text-slate-400" size={30} />
        <h3 className="mt-5 font-display text-xl font-bold">
          No report data yet
        </h3>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500 dark:text-slate-400">
          Charts will render only after the reporting queries and date-range
          filters are connected to authoritative Supabase data.
        </p>
      </div>
    </Workspace>
  );
}

function AIInsightsPage() {
  const [scope, setScope] = useState("business performance");
  const [data, setData] = useState<{ enquiries: number; quotes: number; escalations: number } | null>(null);
  const [insight, setInsight] = useState("");
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    async function load() {
      if (!supabase) { setError("Supabase is not configured for this environment."); setLoading(false); return; }
      const [enquiries, quotes, escalations] = await Promise.all([
        supabase.from("contact_submissions").select("id", { count: "exact", head: true }),
        supabase.from("quote_requests").select("id", { count: "exact", head: true }),
        supabase.from("ai_conversations").select("id", { count: "exact", head: true }).eq("status", "escalated"),
      ]);
      if (!active) return;
      const failed = [enquiries, quotes, escalations].find((result) => result.error);
      if (failed?.error) setError("We could not load the live data for this insight.");
      else setData({ enquiries: enquiries.count ?? 0, quotes: quotes.count ?? 0, escalations: escalations.count ?? 0 });
      setLoading(false);
    }
    void load();
    return () => { active = false; };
  }, []);
  const generate = async () => {
    if (!data || !supabase) return;
    setGenerating(true); setError("");
    const prompt = `You are Merit Graphics Admin's business intelligence assistant. Give a concise, practical ${scope} insight using only this verified data. Separate observations from recommendations. If insufficient, say so. Data: ${JSON.stringify(data)}`;
    const result = await supabase.functions.invoke("gemini-chat", { body: { messages: [{ sender: "user", text: prompt }] } });
    if (result.error) setError("AI insight is temporarily unavailable. Please try again shortly.");
    else {
      const response = result.data as { response?: string; reply?: string; text?: string } | null;
      setInsight(response?.response ?? response?.reply ?? response?.text ?? "The AI returned no insight.");
    }
    setGenerating(false);
  };
  return (
    <Workspace title="AI insights" action="Generate insight">
      <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <section data-aos="fade-right" className="card p-6 sm:p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-300"><Sparkles size={23} /></div>
          <h2 className="mt-6 font-display text-2xl font-bold">Ask the business data</h2>
          <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">Generate a focused explanation from records currently available in Supabase.</p>
          <label className="mt-8 block"><span className="mb-2 block text-sm font-semibold">Insight focus</span><select className="ds-field" value={scope} onChange={(event) => setScope(event.target.value)}><option>business performance</option><option>lead quality and conversion</option><option>quote demand and services</option><option>AI escalation patterns</option></select></label>
          <div className="mt-6 grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
            {[["Enquiries", data?.enquiries], ["Quote requests", data?.quotes], ["AI escalations", data?.escalations]].map(([label, value]) => <div className="rounded-xl border border-slate-200 px-4 py-3 dark:border-slate-800" key={label as string}><p className="text-xs font-bold uppercase tracking-wide text-slate-400">{label}</p><p className="mt-1 font-display text-2xl font-bold">{loading ? "…" : value}</p></div>)}
          </div>
          <button onClick={generate} disabled={!data || generating} className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"><Sparkles size={17} /> {generating ? "Generating insight…" : "Generate insight"}</button>
        </section>
        <section data-aos="fade-up" className="card min-h-[420px] p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-primary-600">Verified data</p><h2 className="mt-2 font-display text-xl font-bold">Insight brief</h2></div><span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-bold text-slate-500 dark:bg-slate-800">AI-assisted</span></div>
          {error ? <p className="mt-8 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700 dark:bg-red-500/10 dark:text-red-300">{error}</p> : insight ? <div className="mt-8 whitespace-pre-wrap text-sm leading-7 text-slate-600 dark:text-slate-300">{insight}</div> : <div className="mt-16 text-center text-slate-500 dark:text-slate-400"><Sparkles className="mx-auto text-primary-500" size={30} /><p className="mt-4 font-semibold">No insight generated yet</p><p className="mt-2 text-sm">Choose a focus and generate a brief from live records.</p></div>}
        </section>
      </div>
    </Workspace>
  );
}

function EmailComposerPage() {
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const chooseFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] ?? null;
    const validationError = validateAttachment(selected);
    if (validationError) { setError(validationError); return; }
    setError(""); setFile(selected);
  };
  const send = async (event: React.FormEvent) => {
    event.preventDefault(); setStatus(""); setError("");
    const formError = validateEmailForm({ to, subject, body });
    if (formError) { setError(formError); return; }
    if (!supabase) { setError("Supabase is not configured for this environment."); return; }
    setSending(true);
    let attachment: { path: string; name: string; type: string } | null = null;
    if (file) {
      const path = `outbound/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
      const uploaded = await supabase.storage.from("email-attachments").upload(path, file, { upsert: false });
      if (uploaded.error) { setError("The email was not sent because the attachment could not be uploaded."); setSending(false); return; }
      attachment = { path, name: file.name, type: file.type };
    }
    const result = await supabase.functions.invoke("send-email", { body: { to: to.trim(), subject: subject.trim(), body: body.trim(), attachments: attachment ? [attachment] : [] } });
    if (result.error) setError("We could not send this email. Check the email provider configuration.");
    else { setStatus("Email queued successfully."); setTo(""); setSubject(""); setBody(""); setFile(null); }
    setSending(false);
  };
  return (
    <Workspace title="Send email" action="Compose email">
      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section data-aos="fade-up" className="card overflow-hidden">
          <div className="border-b border-slate-200 bg-secondary-600 p-6 text-white dark:border-slate-800 sm:p-8"><div className="flex items-center gap-3"><Mail className="text-primary-300" size={22} /><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-300">Merit Graphics correspondence</p><h2 className="mt-2 font-display text-2xl font-bold">Reply with confidence</h2></div></div><p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">Compose a branded response to a customer. Delivery is handled server-side and recorded for the admin activity trail.</p></div>
          <form onSubmit={send} className="space-y-5 p-6 sm:p-8">
            <label className="block"><span className="mb-2 block text-sm font-semibold">Recipient</span><input className="ds-field" type="email" value={to} onChange={(event) => setTo(event.target.value)} placeholder="client@example.com" /></label>
            <label className="block"><span className="mb-2 block text-sm font-semibold">Subject</span><input className="ds-field" value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="Re: Your Merit Graphics enquiry" /></label>
            <label className="block"><span className="mb-2 block text-sm font-semibold">Message</span><textarea className="ds-field min-h-52 resize-y" value={body} onChange={(event) => setBody(event.target.value)} placeholder="Write your response..." /></label>
            <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-5 dark:border-slate-800"><label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold dark:border-slate-700"><Paperclip size={16} /> Attach document<input className="sr-only" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" onChange={chooseFile} /></label>{file && <span className="text-sm text-slate-500">{file.name}</span>}<button disabled={sending} className="ml-auto inline-flex items-center gap-2 rounded-lg bg-primary-600 px-5 py-3 text-sm font-bold text-white hover:bg-primary-700 disabled:opacity-50"><Send size={16} /> {sending ? "Sending…" : "Send email"}</button></div>
            {status && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{status}</p>}{error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}
          </form>
        </section>
        <aside data-aos="fade-right" className="card h-fit p-6 sm:p-8"><div className="flex items-center gap-3"><Send className="text-primary-600" size={21} /><h2 className="font-display text-xl font-bold">Delivery safeguards</h2></div><ul className="mt-6 space-y-4 text-sm leading-6 text-slate-500 dark:text-slate-400"><li><strong className="text-slate-900 dark:text-white">Attachments:</strong> PDF and image files up to 10 MB.</li><li><strong className="text-slate-900 dark:text-white">Audit trail:</strong> Sent messages are stored with the acting admin.</li><li><strong className="text-slate-900 dark:text-white">Automatic quote reply:</strong> New quote requests enter the email queue after the email provider is configured.</li></ul></aside>
      </div>
    </Workspace>
  );
}

function PremiumAccountPage() {
  const [section, setSection] = useState("Profile overview");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [notifications, setNotifications] = useState({
    enquiries: true,
    quotes: true,
    ai: true,
    campaigns: false,
  });
  const sections = [
    ["Profile overview", UserRound],
    ["Personal information", PenLine],
    ["Security & authentication", ShieldCheck],
    ["Sessions & devices", Smartphone],
    ["Notifications & preferences", BellRing],
    ["Appearance & personalisation", Palette],
    ["Activity & login history", Clock3],
    ["Connected applications", Link2],
    ["Digital signature", PenLine],
    ["Availability & working hours", Clock3],
  ] as const;
  useEffect(() => {
    async function loadProfile() {
      if (!supabase) return;
      const { data } = await supabase.auth.getUser();
      setEmail(data.user?.email ?? "");
      const { data: profile } = await supabase?.from("admin_profiles").select("full_name").maybeSingle() ?? { data: null };
      setName(String(profile?.full_name ?? data.user?.user_metadata?.full_name ?? ""));
      setAvatar(String(data.user?.user_metadata?.avatar_url ?? ""));
    }
    void loadProfile();
  }, []);
  const saveProfile = async () => {
    if (!supabase) {
      setError("Supabase is not configured for this environment.");
      return;
    }
    setSaving(true);
    const { data: authData, error: updateError } = await supabase.auth.updateUser({
      data: { full_name: name.trim(), avatar_url: avatar },
    });
    const profileResult = authData.user
      ? await supabase.from("admin_profiles").upsert({ user_id: authData.user.id, full_name: name.trim(), updated_at: new Date().toISOString() })
      : { error: null };
    setSaving(false);
    if (updateError || profileResult.error) setError("We could not save your profile.");
    else {
      setError("");
      setMessage("Profile changes saved.");
    }
  };
  const resetPassword = async () => {
    if (!supabase || !email) return;
    if (!window.confirm("Send a password reset email to this admin address?"))
      return;
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email,
      { redirectTo: window.location.origin },
    );
    if (resetError) setError("We could not send the password reset email.");
    else setMessage("Password reset email sent.");
  };
  const revokeOtherSessions = async () => {
    if (
      !supabase ||
      !window.confirm("Sign out all other devices? This cannot be undone.")
    )
      return;
    const { error: revokeError } = await supabase.auth.signOut({
      scope: "others",
    });
    if (revokeError) setError("We could not revoke other sessions.");
    else setMessage("Other sessions revoked.");
  };
  const chooseAvatar = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file for your avatar.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("Avatar images must be 2 MB or smaller.");
      return;
    }
    setError("");
    setAvatar(URL.createObjectURL(file));
  };
  const sectionGroups: { label: string; items: readonly (typeof sections)[number][] }[] = [
    { label: "Profile", items: sections.slice(0, 2) },
    { label: "Security", items: sections.slice(2, 4) },
    { label: "Preferences", items: sections.slice(4, 6) },
    { label: "Workspace", items: sections.slice(6) },
  ];
  return (
    <Workspace
      title="Profile & account management"
      action={saving ? "Saving…" : "Save changes"}
    >
      <div className="mx-auto grid max-w-6xl gap-12 xl:grid-cols-[230px_1fr]">
        <aside data-aos="fade-right" className="card h-fit p-3">
          <p className="px-3 pb-3 text-xs font-bold uppercase tracking-[0.16em] text-slate-400">
            Account settings
          </p>
          {sectionGroups.map(({ label: group, items }) => (
            <div className="border-t border-slate-100 py-3 first:border-0 first:pt-0 dark:border-slate-800" key={group as string}>
              <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                {group}
              </p>
              {items.map(([label, Icon]) => (
                <button
                  onClick={() => setSection(label)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition ${section === label ? "bg-primary-50 text-primary-700 dark:bg-primary-500/10 dark:text-primary-300" : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"}`}
                  key={label}
                >
                  <Icon size={17} />
                  <span className="truncate">{label}</span>
                </button>
              ))}
            </div>
          ))}
        </aside>
        <div className="min-w-0 space-y-10">
          <section data-aos="fade-up" className="card overflow-hidden">
            <div className="border-b border-[#e9e4de] bg-secondary-600 p-8 text-white dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-5">
                <div className="relative">
                  <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-primary-100 text-2xl font-bold text-primary-700 dark:bg-primary-500/15 dark:text-primary-300">
                    {avatar ? (
                      <img
                        src={avatar}
                        alt="Profile avatar"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      name.slice(0, 2).toUpperCase() || "AD"
                    )}
                  </div>
                  <label className="absolute -bottom-2 -right-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-primary-500 text-white shadow-lg">
                    <Camera size={15} />
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="sr-only"
                      onChange={chooseAvatar}
                    />
                  </label>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-300">
                    {section}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-bold">
                    {name || "Administrator"}
                  </h3>
                  <p className="mt-1 text-sm text-slate-300">
                    {email || "Authenticated Supabase user"}
                  </p>
                </div>
                <span className="ml-auto flex items-center gap-2 rounded-md bg-emerald-400/15 px-3 py-2 text-xs font-bold text-emerald-200">
                  <span className="h-2 w-2 rounded-full bg-emerald-300" />{" "}
                  Active account
                </span>
              </div>
            </div>
            <div className="p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="font-display text-lg font-bold">{section}</h4>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Manage the controls available for this account area.
                  </p>
                </div>
                {message && (
                  <span className="flex items-center gap-2 text-sm font-semibold text-emerald-600">
                    <Check size={16} />
                    {message}
                  </span>
                )}
              </div>
              <div className="mt-6">
                {section === "Profile overview" ||
                section === "Personal information" ? (
                  <ProfileFields
                    name={name}
                    setName={setName}
                    email={email}
                    avatar={avatar}
                  />
                ) : section === "Security & authentication" ? (
                  <SecurityFields onReset={resetPassword} />
                ) : section === "Sessions & devices" ? (
                  <SessionsFields onRevoke={revokeOtherSessions} />
                ) : section === "Notifications & preferences" ? (
                  <NotificationFields
                    values={notifications}
                    setValues={setNotifications}
                  />
                ) : section === "Appearance & personalisation" ? (
                  <AppearanceFields />
                ) : section === "Activity & login history" ? (
                  <ActivityLogFields />
                ) : (
                  <PendingAccountSection title={section} />
                )}
              </div>
              {error && (
                <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 dark:bg-red-500/10 dark:text-red-300">
                  {error}
                </p>
              )}{" "}
              {(section === "Profile overview" ||
                section === "Personal information") && (
                <div className="mt-6 flex flex-wrap gap-3 border-t border-[#e9e4de] pt-5 dark:border-slate-800">
                  <button
                    onClick={saveProfile}
                    disabled={saving}
                    className="rounded-lg bg-primary-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-700 disabled:opacity-60"
                  >
                    {saving ? "Saving…" : "Save changes"}
                  </button>
                  <button
                    onClick={() => {
                      setName("");
                      setAvatar("");
                      setMessage("");
                    }}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
                  >
                    <RotateCcw size={16} /> Discard
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </Workspace>
  );
}

function ProfileFields({
  name,
  setName,
  email,
  avatar,
}: {
  name: string;
  setName: (value: string) => void;
  email: string;
  avatar: string;
}) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <label className="block">
        <span className="mb-2 block text-sm font-semibold">Full name</span>
        <input
          className="ds-field"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Your name"
        />
      </label>
      <label className="block">
        <span className="mb-2 block text-sm font-semibold">Email address</span>
        <input
          className="ds-field bg-slate-50 dark:bg-slate-800"
          value={email}
          readOnly
        />
      </label>
      <label className="block md:col-span-2">
        <span className="mb-2 block text-sm font-semibold">Avatar image</span>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          PNG, JPEG, or WebP up to 2 MB. Your selected image is previewed above
          and will be persisted when Storage is connected.
        </p>
      </label>
    </div>
  );
}
function SecurityFields({ onReset }: { onReset: () => void }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4 dark:border-slate-800">
        <div>
          <p className="font-semibold">Password</p>
          <p className="mt-1 text-sm text-slate-500">
            Reset through Supabase’s verified email flow.
          </p>
        </div>
        <button
          onClick={onReset}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold dark:border-slate-700"
        >
          Send reset email
        </button>
      </div>
      <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4 dark:border-slate-800">
        <div>
          <p className="font-semibold">Multi-factor authentication</p>
          <p className="mt-1 text-sm text-slate-500">
            MFA enrollment will be enabled after the project’s MFA policy is
            confirmed.
          </p>
        </div>
        <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-bold text-slate-500 dark:bg-slate-800">
          Not configured
        </span>
      </div>
    </div>
  );
}
function SessionsFields({ onRevoke }: { onRevoke: () => void }) {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <Smartphone className="text-primary-600" size={20} />
          <div>
            <p className="font-semibold">Current browser session</p>
            <p className="mt-1 text-sm text-slate-500">
              This device · Active now
            </p>
          </div>
          <span className="ml-auto h-2 w-2 rounded-full bg-emerald-500" />
        </div>
      </div>
      <div className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500 dark:border-slate-700">
        Supabase does not expose a session inventory to this browser page. Only
        the supported “sign out other sessions” action is available.
      </div>
      <button
        onClick={onRevoke}
        className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 dark:border-red-500/30"
      >
        {" "}
        <Trash2 size={16} /> Revoke other sessions
      </button>
    </div>
  );
}
function NotificationFields({
  values,
  setValues,
}: {
  values: {
    enquiries: boolean;
    quotes: boolean;
    ai: boolean;
    campaigns: boolean;
  };
  setValues: (values: {
    enquiries: boolean;
    quotes: boolean;
    ai: boolean;
    campaigns: boolean;
  }) => void;
}) {
  return (
    <div className="space-y-2">
      {(
        [
          ["enquiries", "New enquiries"],
          ["quotes", "Quote requests"],
          ["ai", "AI escalations"],
          ["campaigns", "Campaign changes"],
        ] as const
      ).map(([key, label]) => (
        <label
          className="flex items-center justify-between rounded-xl border border-slate-200 p-4 dark:border-slate-800"
          key={key}
        >
          <span>
            <p className="font-semibold">{label}</p>
            <p className="mt-1 text-sm text-slate-500">
              Browser notification preference
            </p>
          </span>
          <input
            type="checkbox"
            checked={values[key]}
            onChange={(event) =>
              setValues({ ...values, [key]: event.target.checked })
            }
            className="h-5 w-5 accent-primary-600"
          />
        </label>
      ))}
    </div>
  );
}
function AppearanceFields() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <button className="rounded-xl border-2 border-primary-500 p-4 text-left">
        <span className="block h-14 rounded-lg bg-[#f7f5f2]" />
        <p className="mt-3 font-semibold">Warm light</p>
        <p className="mt-1 text-xs text-slate-500">Merit default appearance</p>
      </button>
      <button className="rounded-xl border border-slate-200 p-4 text-left dark:border-slate-700">
        <span className="block h-14 rounded-lg bg-[#171b1f]" />
        <p className="mt-3 font-semibold">Deep charcoal</p>
        <p className="mt-1 text-xs text-slate-500">
          Use the header theme control to switch
        </p>
      </button>
    </div>
  );
}
function ActivityLogFields() {
  const [logs, setLogs] = useState<
    {
      id: string;
      actor: string;
      role: string;
      action: string;
      source: string;
      createdAt: string;
    }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    async function loadLogs() {
      if (!supabase) {
        setError("Supabase is not configured for this environment.");
        setLoading(false);
        return;
      }
      const result = await supabase
        .from("audit_logs")
        .select("id, actor_id, actor_role, action, source, created_at")
        .order("created_at", { ascending: false })
        .limit(50);
      if (result.error) {
        if (active) {
          setError("We could not load the activity log.");
          setLoading(false);
        }
        return;
      }
      if (!active) return;
      setLogs(
        (result.data ?? []).map((log) => ({
          id: log.id,
          actor: log.actor_id || "System",
          role: log.actor_role || "Not recorded",
          action: log.action,
          source: log.source,
          createdAt: new Date(log.created_at).toLocaleString(),
        })),
      );
      setLoading(false);
    }
    void loadLogs();
    return () => {
      active = false;
    };
  }, []);
  return (
    <div data-aos="fade-up" className="space-y-4">
      {error ? (
        <p className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700 dark:bg-red-500/10 dark:text-red-300">
          {error}
        </p>
      ) : loading ? (
        <p className="p-4 text-sm text-slate-500">Loading activity history…</p>
      ) : logs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
          <Clock3 className="mx-auto text-slate-400" size={26} />
          <p className="mt-4 font-semibold">No activity recorded yet</p>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Admin actions will appear here when audit events are written.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-[#faf7f4] text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-950">
              <tr>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-3 font-medium">{log.actor}</td>
                  <td className="px-4 py-3 text-slate-500">{log.createdAt}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      {log.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold">{log.action}</td>
                  <td className="px-4 py-3 capitalize text-slate-500">
                    {log.source}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function PendingAccountSection({ title }: { title: string }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
      <p className="font-semibold">{title} has no records yet</p>
      <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
        This area requires its dedicated Supabase schema and server-side
        integration before it can store or execute changes.
      </p>
    </div>
  );
}

function LiveAccountPage() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    void supabase?.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email ?? "");
      setName(String(data.user?.user_metadata?.full_name ?? ""));
    });
  }, []);
  const save = async () => {
    if (!supabase) {
      setError("Supabase is not configured for this environment.");
      return;
    }
    const { error: updateError } = await supabase.auth.updateUser({
      data: { full_name: name.trim() },
    });
    if (updateError) setError("We could not save your profile.");
    else {
      setError("");
      setMessage("Profile updated successfully.");
    }
  };
  const resetPassword = async () => {
    if (!supabase || !email) return;
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email,
      { redirectTo: window.location.origin },
    );
    if (resetError) setError("We could not send a password reset email.");
    else {
      setError("");
      setMessage("Password reset email sent.");
    }
  };
  return (
    <Workspace title="Account settings" action="Save profile">
      <div className="grid max-w-4xl gap-6 lg:grid-cols-[0.75fr_1.25fr]">
        <div className="card p-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-100 text-xl font-bold text-primary-700 dark:bg-primary-500/15 dark:text-primary-300">
            {name.slice(0, 2).toUpperCase() || "AD"}
          </div>
          <h3 className="mt-5 font-display text-xl font-bold">
            {name || "Administrator"}
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Authenticated Supabase user
          </p>
          <button
            onClick={resetPassword}
            className="mt-6 text-sm font-bold text-primary-600 dark:text-primary-400"
          >
            Send password reset email
          </button>
        </div>
        <div className="card space-y-5 p-6">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">
              Display name
            </span>
            <input
              className="ds-field"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">
              Admin email
            </span>
            <input
              className="ds-field bg-slate-50 dark:bg-slate-800"
              type="email"
              value={email}
              readOnly
            />
          </label>
          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 dark:bg-red-500/10 dark:text-red-300">
              {error}
            </p>
          )}
          {message && (
            <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
              {message}
            </p>
          )}
          <button
            onClick={save}
            className="rounded-xl bg-primary-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-700"
          >
            Save profile
          </button>
        </div>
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
          <h3 className="mt-5 font-display text-xl font-bold">Your profile</h3>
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
            <input className="ds-field" placeholder="Your name" />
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

function CampaignCard() {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-display text-lg font-bold">Campaign preview</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Current public-site promotion
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          Awaiting data
        </span>
      </div>
      <div className="mt-6 rounded-2xl bg-slate-950 p-5 text-white">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary-300">
          Campaign workspace
        </p>
        <h4 className="mt-3 font-display text-2xl font-bold">
          No published campaign data yet.
        </h4>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          This preview will use live campaign settings once the campaigns schema
          is available.
        </p>
      </div>
      <div className="mt-5 flex items-center justify-between text-sm">
        <span className="text-slate-500 dark:text-slate-400">
          No active campaign
        </span>
        <span className="font-bold text-slate-500 dark:text-slate-400">
          Awaiting schema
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
          "New quotation request received",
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
          <p className="font-semibold">Administrator</p>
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
