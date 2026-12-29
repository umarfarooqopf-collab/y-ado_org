import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BadgeCheck, Mail, MapPin, Phone } from "lucide-react";
import HeroSlider from "@/components/HeroSlider";
import CountUp from "@/components/CountUp";
import Reveal from "@/components/Reveal";
import Img, { cover } from "@/components/Img";
import Photo from "@/components/Photo";
import EventCard, { EventMeta } from "@/components/EventCard";
import FaqList from "@/components/FaqList";
import PublicationRow from "@/components/PublicationRow";
import NewsCard from "@/components/NewsCard";
import { useEvents, useItems, useSettings, useTitle } from "@/lib/site";

const More = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={to} className="link inline-flex min-h-[44px] items-center gap-1.5">
    {children}
  </Link>
);

const SectionHead = ({ title, text, more }: { title: string; text?: string; more?: ReactNode }) => (
  <div className="mb-10 flex flex-col justify-between gap-3 md:flex-row md:items-end">
    <div>
      <h2 className="h-section">{title}</h2>
      {text && <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{text}</p>}
    </div>
    {more}
  </div>
);

/**
 * People on the homepage, in this order. The Team page keeps the order set in the admin.
 * Found by name; the id still finds them after a name is corrected in the admin.
 */
const HOME_TEAM = [
  { name: "Khial Zaman Orakzai", id: 108 },
  { name: "Noor Qadeem Khan", id: 112 },
  { name: "Jameela Mateen", id: 120 },
  { name: "Umar Farooq", id: 113 },
];
const plain = (name: string) => name.trim().replace(/\s+/g, " ").toLowerCase();

const Index = () => {
  useTitle();
  const { hero, stats, about, donate, contact } = useSettings();
  const slides = useItems("slide");
  const focus = useItems("focus");
  const partners = useItems("partner");
  const everyone = useItems("team");
  const team = HOME_TEAM.flatMap((p) => everyone.find((m) => plain(m.name) === plain(p.name)) ?? everyone.find((m) => m.id === p.id) ?? []);
  const testimonials = useItems("testimonial");
  const gallery = useItems("gallery");
  const publications = useItems("publication");
  const news = useItems("news");
  const faqs = useItems("faq");
  const { all, upcoming, past } = useEvents();

  const numbers = stats.items.filter((s) => s.value && s.label);
  const featured = past.filter((e) => e.featured);
  const work = (featured.length ? featured : past).slice(0, 4);
  const [lead, ...rest] = work;

  return (
    <>
      {/* Hero */}
      <HeroSlider slides={slides}>
        <p className="text-[clamp(13px,4vw,16px)] font-semibold motion-safe:animate-fade-in-up">Peace • Education • Justice • Development</p>
        <h1 className="relative isolate mt-4 text-[clamp(36px,4.6vw,72px)] leading-[1.05] text-white [animation-delay:100ms] motion-safe:animate-fade-in-up">
          {hero.title.split(/(peaceful and sustainable)/i).map((part, i) =>
            i % 2 ? <span key={i} className="relative -z-10 bg-[linear-gradient(#e81820,#e81820)] bg-[length:100%_88%] bg-center bg-no-repeat box-decoration-clone px-[0.14em]">{part}</span> : part,
          )}
        </h1>
        <p className="mt-5 max-w-[480px] text-[19px] leading-normal [animation-delay:200ms] motion-safe:animate-fade-in-up">{hero.text}</p>
        <div className="mt-7 flex flex-col gap-3 [animation-delay:300ms] motion-safe:animate-fade-in-up sm:flex-row">
          <Link to="/donate" className="btn rounded-[6px] border-2 border-[#e81820] bg-[#e81820] px-8 text-white hover:border-white hover:bg-white hover:text-[#006838]">Donate</Link>
          <Link to="/volunteer/register" className="btn rounded-[6px] border-2 border-white px-6 text-white hover:bg-white hover:text-[#006838]">Volunteer with us</Link>
        </div>
      </HeroSlider>

      {/* Impact counters */}
      {numbers.length > 0 && (
        <section aria-label="Our impact in numbers" className="border-b">
          <dl className="wrap flex flex-wrap justify-between gap-y-8 py-10 md:py-14">
            {numbers.map((s) => (
              <div key={s.label} className="flex w-1/2 flex-col-reverse justify-end md:w-auto">
                <dt className="text-lg text-muted-foreground">{s.label}</dt>
                <dd className="font-display text-5xl font-bold leading-none text-primary md:text-6xl"><CountUp value={s.value} /></dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* Who we are */}
      <section id="who-we-are" className="section">
        <Reveal className="wrap grid items-start gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div>
            <h2 className="h-section">Who we are</h2>
            {about.story.split("\n\n").map((p) => <p key={p.slice(0, 40)} className="mt-5 max-w-prose text-lg">{p}</p>)}
            <p className="mt-5"><More to="/about">Read more about YADO</More></p>
          </div>
          {about.image && <Img src={about.image} alt="Participants at a YADO seminar" sizes={cover(4 / 3, "(min-width: 1024px) 490px, 100vw")} className="aspect-[4/3] w-full rounded-lg object-cover" />}
        </Reveal>
        <Reveal className="wrap mt-14">
          <div className="grid gap-10 border-t pt-10 md:grid-cols-3">
          <div>
            <h3 className="text-2xl text-primary">Our mission</h3>
            <p className="mt-3">{about.mission}</p>
          </div>
          <div>
            <h3 className="text-2xl text-primary">Our vision</h3>
            <p className="mt-3">{about.vision}</p>
          </div>
          <div>
            <h3 className="text-2xl text-primary">Our values</h3>
            <ul className="mt-3 columns-2 gap-6 space-y-1.5">
              {about.values.filter(Boolean).map((v) => <li key={v}>{v}</li>)}
            </ul>
          </div>
          </div>
        </Reveal>
      </section>

      {/* Focus areas */}
      {focus.length > 0 && (
        <section id="focus-areas" className="section bg-secondary">
          <Reveal className="wrap">
            <SectionHead title="What we focus on" />
            <div className="grid gap-5 sm:grid-cols-2">
              {focus.map((f) => (
                <Link key={f.id} to={`/focus/${f.slug}`} className="group grid overflow-hidden rounded-lg bg-white ring-1 ring-border transition-shadow hover:shadow-lg lg:grid-cols-[2fr_3fr]">
                  <Img src={f.image} alt="" sizes={(r) => `(min-width: 1024px) max(215px, ${Math.round(280 * r)}px), ${cover(16 / 9, "(min-width: 640px) 50vw, 100vw")(r)}`} className="aspect-[16/9] h-full w-full object-cover lg:aspect-auto" />
                  <div className="p-6">
                    <h3 className="text-2xl text-primary">{f.title}</h3>
                    <p className="mt-2">{f.summary}</p>
                    <span className="link mt-4 inline-flex items-center gap-1.5">
                      See this work <ArrowRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </Reveal>
        </section>
      )}

      {/* Our work */}
      {all.length > 0 && (
        <section id="our-work" className="section">
          <Reveal className="wrap">
            <SectionHead title="Our work" more={<More to="/events">All projects and events</More>} />
            {upcoming.length > 0 && (
              <div className="mb-14">
                <h3 className="mb-5 text-2xl">Coming up</h3>
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                  {upcoming.slice(0, 3).map((e) => <EventCard key={e.id} event={e} />)}
                </div>
              </div>
            )}
            {lead && (
              <article className="group relative grid gap-6 lg:grid-cols-[3fr_2fr] lg:items-center lg:gap-12">
                {lead.images[0] && <Img src={lead.images[0]} alt="" sizes={cover(4 / 3, "(min-width: 1024px) 625px, 100vw")} className="aspect-[4/3] w-full rounded-lg object-cover" />}
                <div>
                  <h3 className="text-3xl text-primary md:text-4xl">
                    <Link to={`/events/${lead.id}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">{lead.title}</Link>
                  </h3>
                  <EventMeta event={lead} className="mt-3" />
                  <p className="mt-4 text-lg">{lead.description.split("\n\n")[0]}</p>
                  {lead.outcome && <p className="mt-5 border-l-4 border-leaf pl-4 text-lg font-semibold text-primary">{lead.outcome}</p>}
                </div>
              </article>
            )}
            {rest.length > 0 && (
              <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((e) => <EventCard key={e.id} event={e} />)}
              </div>
            )}
          </Reveal>
        </section>
      )}

      {/* Why donate */}
      <section id="why-donate" className="section bg-primary text-white">
        <Reveal className="wrap grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="text-3xl md:text-[2.75rem]">{donate.title}</h2>
            <p className="mt-4 max-w-xl text-lg text-white/90">{donate.text}</p>
            <ul className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {donate.uses.filter((u) => u.title).map((u) => (
                <li key={u.title}>
                  <h3 className="text-xl">{u.title}</h3>
                  <p className="mt-1 text-white/85">{u.text}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="self-start rounded-lg bg-white p-6 text-foreground md:p-9">
            <h3 className="text-2xl text-primary">How to donate</h3>
            <ol className="mt-4 space-y-4">
              {["Send your gift by bank transfer to the YADO account.", "Take a screenshot of the payment.", "Send it to us with the short form on the Donate page, so we can confirm it."].map((t, i) => (
                <li key={t} className="flex gap-4">
                  <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary font-display text-xl font-bold text-primary">{i + 1}</span>
                  <span className="pt-1">{t}</span>
                </li>
              ))}
            </ol>
            <Link to="/donate" className="btn-red mt-7 w-full">See account details</Link>
            {about.legal && (
              <p className="mt-6 flex gap-3 border-t pt-5 text-base">
                <BadgeCheck className="mt-0.5 shrink-0 text-leaf" size={24} aria-hidden="true" />
                <span>{about.legal}{about.registration_no && ` Registration no. ${about.registration_no}.`} <Link to="/donate#transparency" className="link">How we stay accountable</Link></span>
              </p>
            )}
          </div>
        </Reveal>
      </section>

      {/* Partners */}
      {partners.length > 0 && (
        <section id="partners" className="section">
          <Reveal className="wrap">
            <SectionHead title="Our partners" text="Organizations we collaborate with." />
            <ul className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-4 lg:flex lg:justify-between">
              {partners.map((p) => {
                const inner = (
                  <>
                    <Img src={p.logo} alt="" sizes="112px" className="mx-auto h-20 w-28 object-contain" />
                    <span className="mt-3 block text-base leading-snug text-muted-foreground">{p.name}</span>
                  </>
                );
                return (
                  <li key={p.id} className="text-center lg:w-full lg:max-w-[150px]">
                    {p.website ? <a href={p.website} target="_blank" rel="noopener noreferrer" className="block hover:underline">{inner}</a> : inner}
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </section>
      )}

      {/* Technical partner */}
      <section id="technical-partner" aria-labelledby="technical-partner-title">
        <div className="wrap">
          <div className="flex flex-col items-center gap-6 border-t py-12 text-center sm:flex-row sm:gap-10 sm:text-left">
            <a href="https://www.mediumminds.com" target="_blank" rel="noopener noreferrer" className="shrink-0">
              <img src="/logos/mediumminds.webp" alt="MediumMinds website (opens in a new tab)" width={480} height={318} loading="lazy" className="h-auto w-40" />
            </a>
            <div>
              <h2 id="technical-partner-title" className="text-2xl text-primary md:text-3xl">Technical Partner: MediumMinds</h2>
              <a href="https://www.mediumminds.com" target="_blank" rel="noopener noreferrer" className="link mt-1 inline-flex min-h-[44px] items-center">Visit mediumminds.com</a>
            </div>
          </div>
        </div>
      </section>

      {/* Team */}
      {team.length > 0 && (
        <section id="team" className="section bg-secondary">
          <Reveal className="wrap">
            <SectionHead title="The people behind YADO" more={<More to="/team">Meet the whole team</More>} />
            <ul className="grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-4">
              {team.map((m) => (
                <li key={m.id}>
                  <Photo src={m.photo} name={m.name} sizes="(min-width: 1024px) 260px, 50vw" className="aspect-[4/5] w-full rounded-lg !bg-white" />
                  <h3 className="mt-3 text-xl text-primary">{m.name}</h3>
                  <p className="text-muted-foreground">{m.designation}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </section>
      )}

      {/* Testimonials: appear once added in the admin */}
      {testimonials.length > 0 && (
        <section id="testimonials" className="section">
          <Reveal className="wrap">
            <SectionHead title="What people say" />
            <div className="grid gap-10 md:grid-cols-2">
              {testimonials.slice(0, 4).map((t) => (
                <figure key={t.id}>
                  <blockquote className="font-display text-2xl leading-snug text-primary">“{t.quote}”</blockquote>
                  <figcaption className="mt-4 flex items-center gap-3">
                    {t.photo && <Photo src={t.photo} name={t.name} sizes="60px" className="h-12 w-12 rounded-full" />}
                    <span><strong>{t.name}</strong>{t.role && <span className="block text-muted-foreground">{t.role}</span>}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </Reveal>
        </section>
      )}

      {/* Gallery */}
      {gallery.length > 0 && (
        <section id="gallery" className="section">
          <Reveal className="wrap">
            <SectionHead title="From the field" more={<More to="/gallery">Open the gallery</More>} />
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:grid-rows-2">
              {gallery.slice(0, 5).map((g, i) => (
                <li key={g.id} className={i === 0 ? "col-span-2 row-span-2" : ""}>
                  <Img src={g.image} alt={g.caption} sizes={cover(4 / 3, i === 0 ? "(min-width: 768px) 540px, 100vw" : "(min-width: 768px) 265px, 50vw")} className="aspect-[4/3] h-full w-full rounded-lg object-cover" />
                </li>
              ))}
            </ul>
          </Reveal>
        </section>
      )}

      {/* Publications and news */}
      {publications.length + news.length > 0 && (
        <section id="publications" className="section bg-secondary">
          <Reveal className="wrap">
            <SectionHead title={news.length ? "Publications and news" : "Publications"} more={<More to="/publications">See all</More>} />
            <div className="space-y-6">
              {publications.slice(0, 2).map((p) => <PublicationRow key={p.id} item={p} />)}
            </div>
            {news.length > 0 && (
              <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {news.slice(0, 3).map((n) => <NewsCard key={n.id} item={n} />)}
              </div>
            )}
          </Reveal>
        </section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <section id="faq" className="section">
          <Reveal className="wrap grid gap-8 lg:grid-cols-[1fr_2fr]">
            <h2 className="h-section">Common questions</h2>
            <FaqList items={faqs} />
          </Reveal>
        </section>
      )}

      {/* Volunteer */}
      <section id="volunteer" className="bg-accent text-white">
        <div className="wrap flex flex-col items-start justify-between gap-7 py-14 md:flex-row md:items-center md:py-20">
          <div>
            <h2 className="text-3xl md:text-[2.75rem]">Give your time to your community</h2>
            <p className="mt-3 max-w-xl text-lg text-white/90">Build skills, meet people who care, and take part in our seminars, school sessions and relief work.</p>
          </div>
          <Link to="/volunteer/register" className="btn-light shrink-0 text-accent">Apply to volunteer</Link>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="section">
        <Reveal className="wrap grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="h-section">Talk to us</h2>
            <Link to="/contact" className="btn-green mt-6">Send a message</Link>
          </div>
          <address className="grid gap-8 text-lg not-italic sm:grid-cols-2">
            {contact.address && (
              <p className="flex gap-3 sm:col-span-2"><MapPin className="mt-1 shrink-0 text-leaf" aria-hidden="true" />
                <span>{contact.address}{contact.map_url && <><br /><a href={contact.map_url} target="_blank" rel="noopener noreferrer" className="link">Open in Google Maps</a></>}</span></p>
            )}
            {contact.phone && <p className="flex gap-3"><Phone className="mt-1 shrink-0 text-leaf" aria-hidden="true" /><a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="link">{contact.phone}</a></p>}
            {contact.email && <p className="flex gap-3"><Mail className="mt-1 shrink-0 text-leaf" aria-hidden="true" /><a href={`mailto:${contact.email}`} className="link">{contact.email}</a></p>}
          </address>
        </Reveal>
      </section>
    </>
  );
};

export default Index;
