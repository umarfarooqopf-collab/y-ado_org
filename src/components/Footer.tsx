import { Link } from "react-router-dom";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/Navigation";
import SocialLinks from "@/components/SocialLinks";
import { useItems, useSettings } from "@/lib/site";

const Column = ({ title, links }: { title: string; links: string[][] }) => (
  <nav aria-label={title}>
    <h2 className="text-xl">{title}</h2>
    <ul className="mt-3 space-y-1">
      {links.map(([label, to]) => (
        <li key={to}>
          <Link to={to} className="inline-block py-1 text-white/80 underline-offset-4 hover:text-white hover:underline">{label}</Link>
        </li>
      ))}
    </ul>
  </nav>
);

const Footer = () => {
  const { contact, about } = useSettings();
  const focus = useItems("focus");
  const { facebook, instagram, linkedin, twitter, youtube } = contact;

  return (
    <footer className="bg-primary pb-[76px] text-white md:pb-0">
      <div className="wrap grid gap-10 py-14 !max-w-7xl sm:grid-cols-2 lg:grid-cols-[1.7fr_1fr_1fr_1fr]">
        <div>
          <Logo light />
          <address className="mt-6 max-w-sm space-y-3 not-italic text-white/85">
            {contact.address && (
              <p className="flex gap-3"><MapPin size={20} className="mt-1 shrink-0" aria-hidden="true" />{contact.address}</p>
            )}
            {contact.phone && (
              <p className="flex gap-3"><Phone size={20} className="mt-1 shrink-0" aria-hidden="true" /><a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="hover:underline">{contact.phone}</a></p>
            )}
            {contact.email && (
              <p className="flex gap-3"><Mail size={20} className="mt-1 shrink-0" aria-hidden="true" /><a href={`mailto:${contact.email}`} className="hover:underline">{contact.email}</a></p>
            )}
          </address>
          <SocialLinks links={{ facebook, instagram, linkedin, twitter, youtube }} name="YADO" className="mt-6" itemClass="bg-white/15 text-white hover:bg-white hover:text-primary" />
        </div>
        <Column title="About YADO" links={[["Who we are", "/about"], ["Our team", "/team"], ["Our volunteers", "/volunteers"], ["Gallery", "/gallery"], ["Contact", "/contact"]]} />
        <Column title="Our work" links={[...focus.map((f) => [f.title, `/focus/${f.slug}`]), ["Projects and events", "/events"], ["Publications and news", "/publications"]]} />
        <Column title="Get involved" links={[["Donate", "/donate"], ["Become a volunteer", "/volunteer/register"], ["Event registration", "/event/reg"], ["Volunteer login", "/volunteer/login"], ["Staff login", "/admin"]]} />
      </div>
      <div className="border-t border-white/15">
        <div className="wrap flex flex-col gap-2 py-6 text-base text-white/75 !max-w-7xl md:flex-row md:justify-between">
          <p>© {new Date().getFullYear()} Youth Awareness and Development Organization</p>
          {about.legal && <p className="max-w-2xl md:text-right">{about.legal}</p>}
        </div>
        <div className="wrap flex justify-center border-t border-white/15 py-2 text-base text-white/75 !max-w-7xl">
          <a href="https://www.mediumminds.com" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-3 underline-offset-4 hover:text-white hover:underline">
            Powered by MediumMinds
            <img src="/logos/mediumminds-light.webp" alt="" width={249} height={160} loading="lazy" className="h-8 w-auto" />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
