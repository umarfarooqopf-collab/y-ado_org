import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { apiGet } from "@/lib/api";
import builtIn from "@/data/images.json";

// ── Content types (the same fields the admin dashboard edits) ──
export interface Slide { image: string; caption: string }
export interface YadoEvent {
  title: string; event_date: string; location: string; category: string; focus: string;
  description: string; outcome: string; images: string[]; featured: boolean; registration: boolean;
}
export interface Publication { title: string; category: string; date: string; summary: string; image: string; pdf: string }
export interface News { title: string; date: string; summary: string; body: string; image: string }
export interface TeamMember { name: string; designation: string; bio: string; photo: string; email: string; linkedin: string; facebook: string }
export interface VolunteerProfile { name: string; skills: string; bio: string; photo: string; facebook: string; twitter: string; linkedin: string }
export interface GalleryPhoto { image: string; caption: string }
export interface Partner { name: string; logo: string; website: string }
export interface Testimonial { quote: string; name: string; role: string; photo: string }
export interface Faq { question: string; answer: string }
export interface Focus { slug: string; title: string; summary: string; body: string; image: string }

export interface ContentTypes {
  slide: Slide; event: YadoEvent; publication: Publication; news: News; team: TeamMember;
  volunteer: VolunteerProfile; gallery: GalleryPhoto; partner: Partner; testimonial: Testimonial;
  faq: Faq; focus: Focus;
}
export type ContentType = keyof ContentTypes;
export type Item<T> = T & { id: number };

export interface Settings {
  hero: { title: string; text: string };
  stats: { items: { value: string; label: string }[] };
  about: {
    image: string; story: string; mission: string; vision: string; values: string[];
    impact: string; legal: string; registration_no: string; privacy: string;
  };
  donate: {
    title: string; text: string; uses: { title: string; text: string }[];
    breakdown: { label: string; percent: string }[]; annual_report: string; audit_report: string;
    bank_name: string; account_title: string; account_no: string; iban: string;
    easypaisa_no: string; easypaisa_name: string; paypal_qr: string; email: string;
  };
  contact: {
    email: string; phone: string; address: string; map_url: string;
    facebook: string; instagram: string; linkedin: string; twitter: string; youtube: string;
  };
}

interface RawItem { id: number; type: string; data: unknown; published?: number }
interface ImageSize { w: number; h: number }
interface SiteData { settings: Settings; items: RawItem[]; images?: Record<string, ImageSize> }

declare global {
  interface Window { __YADO__?: SiteData }
}

const SiteContext = createContext<SiteData | null>(null);

/**
 * page.php builds the content into the page, so it is there at once.
 * Without it (local work, database down) we ask the API, then fall back
 * to the content that ships with the app.
 */
export const SiteProvider = ({ children }: { children: ReactNode }) => {
  const [data, setData] = useState<SiteData | null>(window.__YADO__ ?? null);

  useEffect(() => {
    if (data) return;
    apiGet<SiteData>("content.php")
      .then(setData)
      .catch(async () => {
        const d = (await import("@/data/defaults.json")).default as unknown as SiteData;
        setData({ settings: d.settings, items: d.items.filter((i) => i.published) });
      });
  }, [data]);

  if (!data) return <div className="min-h-screen" aria-busy="true" />;
  return <SiteContext.Provider value={data}>{children}</SiteContext.Provider>;
};

function useData() {
  const d = useContext(SiteContext);
  if (!d) throw new Error("useData must be used inside SiteProvider");
  return d;
}

/** Full size of a photo that has sharp WebP copies: uploaded in the admin, or built into the site. */
export const useImageSize = (src: string): ImageSize | undefined =>
  useData().images?.[src] ?? (builtIn as Record<string, ImageSize>)[src];

export const useSettings = () => useData().settings;

export function useItems<K extends ContentType>(type: K): Item<ContentTypes[K]>[] {
  return useData()
    .items.filter((i) => i.type === type)
    .map((i) => ({ id: i.id, ...(i.data as ContentTypes[K]) }));
}

/** Events sorted for display: next upcoming first, most recent past first. */
export function useEvents() {
  const all = useItems("event");
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return {
    all,
    upcoming: all.filter((e) => e.event_date >= today).sort((a, b) => a.event_date.localeCompare(b.event_date)),
    past: all.filter((e) => e.event_date < today).sort((a, b) => b.event_date.localeCompare(a.event_date)),
  };
}

// ── Small formatting helpers ───────────────────────────────────
export function formatDate(d: string) {
  const [y, m, day] = d.split("-").map(Number);
  if (!y || !m || !day) return "";
  return new Date(y, m - 1, day).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export const formatAmount = (n: number) => `Rs. ${n.toLocaleString("en-PK", { maximumFractionDigits: 2 })}`;

export function useTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | YADO` : "YADO | Youth Awareness and Development Organization";
  }, [title]);
}
