import type { ContentType, Settings } from "@/lib/site";

// ── Inboxes ─────────────────────────────────────────────────
export type InboxType = "application" | "contact" | "donation" | "event" | "idea";
export type Row = Record<string, string | number | null>;

export const inboxes: Record<InboxType, { title: string; one: string; name: string; date: string; summary: (r: Row) => string; fields: [string, string][] }> = {
  application: {
    title: "Volunteer applications", one: "application", name: "name", date: "submitted_at",
    summary: (r) => String(r.motivation ?? ""),
    fields: [["email", "Email"], ["phone", "Phone"], ["address", "Address"], ["skills", "Skills and experience"], ["motivation", "Why they want to volunteer"]],
  },
  contact: {
    title: "Contact messages", one: "message", name: "name", date: "created_at",
    summary: (r) => String(r.subject ?? ""),
    fields: [["email", "Email"], ["subject", "Subject"], ["message", "Message"]],
  },
  donation: {
    title: "Donations", one: "entry", name: "name", date: "created_at",
    summary: (r) => (r.kind === "inquiry" ? `Question: ${r.message ?? ""}` : `Donation of Rs. ${Number(r.amount).toLocaleString("en-PK")}`),
    fields: [["amount", "Amount (Rs.)"], ["email", "Email"], ["phone", "Phone"], ["message", "Question"]],
  },
  event: {
    title: "Event registrations", one: "registration", name: "full_name", date: "created_at",
    summary: (r) => String(r.event_name ?? ""),
    fields: [["event_name", "Event"], ["email", "Email"], ["phone", "Phone"], ["address", "Address"], ["current_college", "College or university"], ["date_of_birth", "Date of birth"], ["cnic", "CNIC"]],
  },
  idea: {
    title: "Volunteer ideas", one: "idea", name: "idea_title", date: "created_at",
    summary: (r) => String(r.description ?? ""),
    fields: [["idea_title", "Idea"], ["description", "Description"], ["volunteer_id", "Volunteer ID"]],
  },
};

// ── Website content ─────────────────────────────────────────
export interface FieldDef {
  key: string;
  label: string;
  kind: "text" | "long" | "date" | "image" | "images" | "pdf" | "url" | "email" | "bool" | "focus";
  required?: boolean;
  hint?: string;
}

const text = (key: string, label: string, required = false, hint?: string): FieldDef => ({ key, label, kind: "text", required, hint });
const long = (key: string, label: string, hint?: string): FieldDef => ({ key, label, kind: "long", hint });
const image = (label = "Picture"): FieldDef => ({ key: "image", label, kind: "image" });
const url = (key: string, label: string): FieldDef => ({ key, label, kind: "url", hint: "Full address, starting with https://" });

export const contents: Record<ContentType, { title: string; one: string; text: string; name: string; image?: string; fields: FieldDef[]; view: string }> = {
  slide: { title: "Slider photos", one: "slide", text: "The large photos at the top of the homepage.", name: "caption", image: "image", view: "/",
    fields: [image(), text("caption", "Caption", false, "Say what the photo shows, where and when.")] },
  event: { title: "Projects and events", one: "event", text: "Past and upcoming work. The website sorts it by date.", name: "title", image: "images", view: "/events",
    fields: [text("title", "Title", true), { key: "event_date", label: "Date", kind: "date", required: true }, text("location", "Place"), text("category", "Type", false, "For example: Seminar, Training, Relief distribution"),
      { key: "focus", label: "Focus area", kind: "focus" }, long("description", "Description"), long("outcome", "Outcome", "What was achieved, for example how many people took part. Leave empty if not known."),
      { key: "images", label: "Photos", kind: "images" }, { key: "featured", label: "Show on the homepage", kind: "bool" }, { key: "registration", label: "Open for online registration (until the event date)", kind: "bool" }] },
  publication: { title: "Publications", one: "publication", text: "Reports people can open as PDF.", name: "title", image: "image", view: "/publications",
    fields: [text("title", "Title", true), text("category", "Category"), { key: "date", label: "Date", kind: "date" }, long("summary", "Summary"), image("Cover picture"), { key: "pdf", label: "PDF file", kind: "pdf", hint: "Up to 20 MB" }] },
  news: { title: "News", one: "news item", text: "The news section appears on the website once there is at least one item.", name: "title", image: "image", view: "/publications",
    fields: [text("title", "Title", true), { key: "date", label: "Date", kind: "date" }, long("summary", "Short summary"), long("body", "Full text"), image()] },
  team: { title: "Team", one: "team member", text: "The first four people are also shown on the homepage.", name: "name", image: "photo", view: "/team",
    fields: [text("name", "Name", true), text("designation", "Role"), long("bio", "About"), { key: "photo", label: "Photo", kind: "image" }, { key: "email", label: "Email", kind: "email" }, url("linkedin", "LinkedIn"), url("facebook", "Facebook")] },
  gallery: { title: "Gallery", one: "photo", text: "The first five photos are also shown on the homepage.", name: "caption", image: "image", view: "/gallery",
    fields: [image(), text("caption", "Caption")] },
  focus: { title: "Focus areas", one: "focus area", text: "Cards on the homepage, each with its own page.", name: "title", image: "image", view: "/",
    fields: [text("title", "Title", true), long("summary", "Short text for the card"), long("body", "Full text"), image()] },
  partner: { title: "Partners", one: "partner", text: "Logos on the homepage.", name: "name", image: "logo", view: "/#partners",
    fields: [text("name", "Name", true), { key: "logo", label: "Logo", kind: "image" }, url("website", "Website")] },
  testimonial: { title: "Testimonials", one: "testimonial", text: "Appears on the homepage once there is at least one. Only use real quotes, with permission.", name: "name", image: "photo", view: "/",
    fields: [{ key: "quote", label: "Quote", kind: "long", required: true }, text("name", "Name", true), text("role", "Role or place"), { key: "photo", label: "Photo", kind: "image" }] },
  faq: { title: "Questions and answers", one: "question", text: "Common questions on the homepage.", name: "question", view: "/#faq",
    fields: [text("question", "Question", true), long("answer", "Answer")] },
  volunteer: { title: "Volunteer profiles", one: "volunteer profile", text: "People shown on the public volunteers page.", name: "name", image: "photo", view: "/volunteers",
    fields: [text("name", "Name", true), text("skills", "Skills"), long("bio", "About"), { key: "photo", label: "Photo", kind: "image" }, url("facebook", "Facebook"), url("twitter", "X (Twitter)"), url("linkedin", "LinkedIn")] },
};

// ── Texts of the homepage and other pages ───────────────────
export interface SettingField {
  key: string;
  label: string;
  kind: "text" | "long" | "image" | "pdf" | "lines" | "rows";
  hint?: string;
  rows?: { key: string; label: string }[];
  addLabel?: string;
}
export const settingGroups: { key: keyof Settings; title: string; text: string; fields: SettingField[] }[] = [
  { key: "hero", title: "Top of the homepage", text: "The first thing visitors read.", fields: [
    { key: "title", label: "Headline", kind: "text" }, { key: "text", label: "Introduction", kind: "long" }] },
  { key: "stats", title: "Impact numbers", text: "Rows without a number are hidden on the website. Only use numbers you can prove to a donor.", fields: [
    { key: "items", label: "Numbers", kind: "rows", rows: [{ key: "value", label: "Number, e.g. 100+" }, { key: "label", label: "What it counts" }], addLabel: "Add a number" }] },
  { key: "about", title: "Who we are", text: "Used on the homepage and the About page.", fields: [
    { key: "story", label: "Our story", kind: "long", hint: "Leave an empty line between paragraphs." }, { key: "image", label: "Picture", kind: "image" },
    { key: "mission", label: "Mission", kind: "long" }, { key: "vision", label: "Vision", kind: "long" }, { key: "values", label: "Values", kind: "lines", hint: "One per line" },
    { key: "impact", label: "Where we work", kind: "long" }, { key: "legal", label: "Legal status", kind: "long" }, { key: "registration_no", label: "Registration number", kind: "text", hint: "Hidden while empty" },
    { key: "privacy", label: "Volunteer privacy", kind: "long" }] },
  { key: "donate", title: "Donations", text: "Check account details twice: donors copy them from the website.", fields: [
    { key: "title", label: "Headline", kind: "text" }, { key: "text", label: "Introduction", kind: "long" },
    { key: "uses", label: "What donations support", kind: "rows", rows: [{ key: "title", label: "Title" }, { key: "text", label: "Text" }], addLabel: "Add an entry" },
    { key: "breakdown", label: "How the money is divided", kind: "rows", hint: "Hidden while empty. The percentages should add up to 100.", rows: [{ key: "label", label: "Area, e.g. Education" }, { key: "percent", label: "Percent, e.g. 40" }], addLabel: "Add an area" },
    { key: "annual_report", label: "Annual report", kind: "pdf", hint: "Hidden while empty" }, { key: "audit_report", label: "Audit report", kind: "pdf", hint: "Hidden while empty" },
    { key: "bank_name", label: "Bank", kind: "text" }, { key: "account_title", label: "Account title", kind: "text" }, { key: "account_no", label: "Account number", kind: "text" }, { key: "iban", label: "IBAN", kind: "text" },
    { key: "easypaisa_no", label: "Easypaisa number", kind: "text" }, { key: "easypaisa_name", label: "Easypaisa name", kind: "text" }, { key: "paypal_qr", label: "PayPal QR code", kind: "image" }, { key: "email", label: "Email for donors", kind: "text" }] },
  { key: "contact", title: "Contact and social media", text: "Empty entries are hidden on the website.", fields: [
    { key: "email", label: "Email", kind: "text" }, { key: "phone", label: "Phone", kind: "text" }, { key: "address", label: "Address", kind: "long" }, { key: "map_url", label: "Google Maps link", kind: "text" },
    ...["facebook", "instagram", "linkedin", "twitter", "youtube"].map((k): SettingField => ({ key: k, label: { facebook: "Facebook", instagram: "Instagram", linkedin: "LinkedIn", twitter: "X (Twitter)", youtube: "YouTube" }[k]!, kind: "text", hint: "Full address, starting with https://" }))] },
];
