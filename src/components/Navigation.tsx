import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  ["About", "/about"],
  ["Our work", "/events"],
  ["Publications", "/publications"],
  ["Gallery", "/gallery"],
  ["Team", "/team"],
  ["Volunteers", "/volunteers"],
  ["Contact", "/contact"],
];

export const Logo = ({ light }: { light?: boolean }) => (
  <Link to="/" className="flex items-center gap-3" aria-label="YADO home">
    <img src="/lovable-uploads/cda4251c-7762-4377-ad67-d9eee8c67116.png" alt="" width={271} height={250} className={cn("h-14 w-auto", light && "rounded-lg bg-white p-1")} />
    <span className={cn("font-display text-2xl font-bold leading-none", light ? "text-white" : "text-primary")}>
      YADO
      <span className={cn("mt-1 hidden font-sans text-[0.8rem] font-normal leading-tight sm:block lg:hidden xl:block", light ? "text-white/80" : "text-muted-foreground")}>
        Youth Awareness and<br />Development Organization
      </span>
    </span>
  </Link>
);

const Navigation = () => {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="sticky top-0 z-50 border-b bg-background">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-white focus:p-3">
        Skip to content
      </a>
      <div className="wrap flex h-[76px] items-center justify-between gap-6 !max-w-7xl">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {links.map(([label, to]) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "rounded px-3 py-2 font-medium transition-colors hover:text-leaf",
                  isActive && "text-primary underline decoration-accent decoration-[3px] underline-offset-8",
                )
              }
            >
              {label}
            </NavLink>
          ))}
          <Link to="/donate" className="btn-red ml-3 min-h-[44px] px-5 py-2">Donate</Link>
        </nav>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="-mr-2 flex h-12 w-12 items-center justify-center rounded text-primary lg:hidden"
        >
          {open ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>
      {open && (
        <nav id="mobile-menu" aria-label="Main" className="absolute inset-x-0 top-full max-h-[calc(100dvh-76px)] overflow-y-auto border-t bg-background shadow-xl lg:hidden">
          <ul className="wrap py-3">
            {links.map(([label, to]) => (
              <li key={to} className="border-b">
                <NavLink to={to} className={({ isActive }) => cn("block py-3.5 text-lg font-medium", isActive && "text-leaf")}>
                  {label}
                </NavLink>
              </li>
            ))}
            <li className="grid grid-cols-2 gap-3 py-5">
              <Link to="/volunteer/register" className="btn-line">Volunteer</Link>
              <Link to="/donate" className="btn-red">Donate</Link>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
};

export default Navigation;
