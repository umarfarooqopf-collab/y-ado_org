import { useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Photo from "@/components/Photo";
import SocialLinks from "@/components/SocialLinks";
import { useItems, useTitle } from "@/lib/site";

const Volunteers = () => {
  useTitle("Our volunteers");
  const [q, setQ] = useState("");
  const volunteers = useItems("volunteer");
  const shown = volunteers.filter((v) => `${v.name} ${v.skills}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <PageHeader title="Our volunteers" text="Meet the people who give their time and skills.">
        <Link to="/volunteer/register" className="btn-light mt-7">Join them</Link>
      </PageHeader>
      <section className="wrap py-12">
        <label className="relative block max-w-md">
          <span className="sr-only">Search by name or skill</span>
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} aria-hidden="true" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or skill" className="h-12 w-full rounded-lg border border-input bg-white pl-12 pr-4" />
        </label>
        <ul className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((v) => (
            <li key={v.id} className="flex gap-4">
              <Photo src={v.photo} name={v.name} sizes="96px" className="h-24 w-24 shrink-0 rounded-full" />
              <div className="min-w-0">
                <h2 className="text-xl text-primary">{v.name}</h2>
                <p className="font-semibold text-muted-foreground">{v.skills}</p>
                {v.bio && (v.bio.length > 110 ? (
                  <details className="group mt-1">
                    <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                      <span className="group-open:hidden">{v.bio.slice(0, 90).trimEnd()}… </span>
                      <span className="link group-open:hidden">Read more</span>
                      <span className="hidden group-open:inline">{v.bio} <span className="link">Show less</span></span>
                    </summary>
                  </details>
                ) : <p className="mt-1">{v.bio}</p>)}
                <SocialLinks links={{ facebook: v.facebook, twitter: v.twitter, linkedin: v.linkedin }} name={v.name} className="mt-3" />
              </div>
            </li>
          ))}
        </ul>
        {!shown.length && <p className="mt-10 text-lg">Nobody matches “{q}”. Try another name or skill.</p>}
      </section>
    </>
  );
};

export default Volunteers;
