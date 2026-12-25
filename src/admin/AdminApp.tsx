import { useCallback, useEffect, useState } from "react";
import { Link, Navigate, NavLink, Route, Routes, useLocation } from "react-router-dom";
import {
  BookOpen, CalendarDays, ExternalLink, Hand, HelpCircle, House, Image, Images, KeyRound, Lightbulb, LogOut, Mail,
  Menu, MessageSquareQuote, Newspaper, HandCoins, Handshake, Target, TextCursorInput, Ticket, UserRoundCog, Users, UsersRound, X, type LucideIcon,
} from "lucide-react";
import { useTitle } from "@/lib/site";
import { apiPost, errorText } from "@/lib/api";
import { cn } from "@/lib/utils";
import { admin, LOGGED_OUT } from "./api";
import { failed, LoadError, Loading } from "./ui";
import AdminLogin from "./AdminLogin";
import DatabaseUpdate from "./DatabaseUpdate";
import Overview from "./Overview";
import Inbox from "./Inbox";
import ContentPage from "./ContentPage";
import SettingsPage from "./SettingsPage";
import AccountsPage from "./AccountsPage";
import PasswordPage from "./PasswordPage";
import { inboxes, type InboxType } from "./config";

export interface OverviewData {
  counts: Record<InboxType, { total: number | string; unread: number | string }>;
  recent: { type: InboxType; id: string | number; name: string | null; title: string; status: string; at: string }[];
  content: Record<string, number | string>;
  edited: { id: number; type: string; title: string; at: string }[];
}

const menu: { title?: string; links: [string, string, LucideIcon, InboxType?][] }[] = [
  { links: [["Overview", "/admin", House]] },
  { title: "Inbox", links: [
    ["Volunteer applications", "/admin/inbox/application", Hand, "application"], ["Contact messages", "/admin/inbox/contact", Mail, "contact"],
    ["Donations", "/admin/inbox/donation", HandCoins, "donation"], ["Event registrations", "/admin/inbox/event", Ticket, "event"], ["Volunteer ideas", "/admin/inbox/idea", Lightbulb, "idea"]] },
  { title: "Website", links: [
    ["Texts and donation details", "/admin/texts", TextCursorInput], ["Slider photos", "/admin/content/slide", Image], ["Projects and events", "/admin/content/event", CalendarDays],
    ["Publications", "/admin/content/publication", BookOpen], ["News", "/admin/content/news", Newspaper], ["Team", "/admin/content/team", UsersRound], ["Gallery", "/admin/content/gallery", Images],
    ["Focus areas", "/admin/content/focus", Target], ["Partners", "/admin/content/partner", Handshake], ["Testimonials", "/admin/content/testimonial", MessageSquareQuote],
    ["Questions and answers", "/admin/content/faq", HelpCircle], ["Volunteer profiles", "/admin/content/volunteer", Users]] },
  { title: "Accounts", links: [["Volunteer logins", "/admin/accounts", UserRoundCog], ["Change password", "/admin/password", KeyRound]] },
];

const AdminApp = () => {
  useTitle("Admin");
  const { pathname } = useLocation();
  // undefined: still checking, null: logged out
  const [email, setEmail] = useState<string | null | undefined>(undefined);
  const [needsUpdate, setNeedsUpdate] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<OverviewData | null>(null);
  const [open, setOpen] = useState(false);

  const check = useCallback(() => {
    setError("");
    apiPost<{ admin: { email: string } | null; needs_update: boolean }>("admin.php", { action: "me" })
      .then((r) => {
        setNeedsUpdate(r.needs_update);
        setEmail(r.admin?.email ?? null);
      })
      .catch((e) => setError(errorText(e)));
  }, []);
  useEffect(check, [check]);

  useEffect(() => {
    const out = () => setEmail(null);
    window.addEventListener(LOGGED_OUT, out);
    return () => window.removeEventListener(LOGGED_OUT, out);
  }, []);

  const refresh = useCallback(() => {
    admin<OverviewData>("overview").then(setData).catch(failed);
  }, []);
  useEffect(() => {
    setOpen(false);
    if (email && !needsUpdate) refresh();
  }, [email, needsUpdate, pathname, refresh]);

  if (error) return <div className="wrap py-16"><LoadError error={error} retry={check} /></div>;
  if (email === undefined) return <div className="wrap py-16"><Loading /></div>;
  if (email === null) return <AdminLogin onLogin={check} />;

  const logout = async () => {
    try {
      await admin("logout");
      setData(null);
      setEmail(null);
    } catch (e) {
      failed(e);
    }
  };

  if (needsUpdate) return <DatabaseUpdate email={email} onDone={check} onLogout={logout} />;

  return (
    <div className="min-h-screen bg-secondary lg:pl-72">
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between bg-primary px-4 text-white lg:hidden">
        <span className="font-display text-xl font-bold">YADO admin</span>
        <button type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)} className="flex h-11 w-11 items-center justify-center">{open ? <X /> : <Menu />}</button>
      </header>
      {open && <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="fixed inset-0 z-30 bg-black/40 lg:hidden" />}
      <aside className={cn("fixed inset-y-0 left-0 z-40 w-72 flex-col overflow-y-auto bg-primary text-white lg:flex", open ? "flex" : "hidden")}>
        <div className="flex items-center gap-3 px-5 pb-2 pt-5">
          <img src="/logo.png" alt="" className="h-11 rounded bg-white p-0.5" />
          <span className="font-display text-xl font-bold">YADO admin</span>
        </div>
        <nav aria-label="Admin" className="flex-1 px-3 py-2">
          {menu.map((g) => (
            <div key={g.title ?? "top"} className="mb-4">
              {g.title && <h2 className="px-3 pb-1 font-sans text-base font-normal text-white/65">{g.title}</h2>}
              <ul>
                {g.links.map(([label, to, Icon, box]) => {
                  const unread = box ? Number(data?.counts[box]?.unread ?? 0) : 0;
                  return (
                    <li key={to}>
                      <NavLink to={to} end className={({ isActive }) => cn("flex min-h-[42px] items-center gap-3 rounded-lg px-3 text-base text-white/90 hover:bg-white/10 focus-visible:outline-white", isActive && "bg-white font-semibold text-primary hover:bg-white")}>
                        <Icon size={19} aria-hidden="true" />
                        <span className="flex-1">{label}</span>
                        {unread > 0 && <span className="rounded-full bg-[#b3121d] px-2 text-sm font-semibold text-white" aria-label={`${unread} new`}>{unread}</span>}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
        <div className="border-t border-white/15 p-3">
          <a href="/" target="_blank" className="flex min-h-[42px] items-center gap-3 rounded-lg px-3 text-base hover:bg-white/10"><ExternalLink size={19} /> Open the website</a>
          <button type="button" onClick={logout} className="flex min-h-[42px] w-full items-center gap-3 rounded-lg px-3 text-base hover:bg-white/10"><LogOut size={19} /> Log out</button>
          <p className="truncate px-3 pt-1 text-sm text-white/65">{email}</p>
        </div>
      </aside>
      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-8 lg:py-10">
        <Routes>
          <Route index element={<Overview data={data} />} />
          {(Object.keys(inboxes) as InboxType[]).map((t) => <Route key={t} path={`inbox/${t}`} element={<Inbox key={t} type={t} onChange={refresh} />} />)}
          <Route path="content/:type" element={<ContentPage />} />
          <Route path="texts" element={<SettingsPage />} />
          <Route path="accounts" element={<AccountsPage />} />
          <Route path="password" element={<PasswordPage />} />
          {/* Addresses of the old dashboard */}
          <Route path="login" element={<Navigate to="/admin" replace />} />
          <Route path="dashboard" element={<Navigate to="/admin" replace />} />
          <Route path="*" element={<p className="text-lg">This admin page does not exist. <Link to="/admin" className="link">Go to the overview</Link></p>} />
        </Routes>
      </main>
    </div>
  );
};

export default AdminApp;
