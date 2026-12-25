import { Link, useParams } from "react-router-dom";
import EventCard from "@/components/EventCard";
import Img, { cover } from "@/components/Img";
import PageHeader from "@/components/PageHeader";
import NotFound from "@/pages/NotFound";
import { useEvents, useItems, useTitle } from "@/lib/site";

const FocusArea = () => {
  const { slug } = useParams();
  const all = useItems("focus");
  const area = all.find((f) => f.slug === slug?.toLowerCase());
  const { upcoming, past } = useEvents();
  useTitle(area?.title ?? "Page not found");
  if (!area) return <NotFound />;
  const events = [...upcoming, ...past].filter((e) => e.focus === area.slug);

  return (
    <>
      <PageHeader title={area.title} text={area.summary} />
      <section className="section wrap grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          {area.body.split("\n\n").map((p) => <p key={p.slice(0, 40)} className="mb-5 max-w-prose text-lg">{p}</p>)}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/donate" className="btn-red">Support this work</Link>
            <Link to="/volunteer/register" className="btn-line">Volunteer</Link>
          </div>
        </div>
        {area.image && <Img src={area.image} alt="" eager sizes={cover(4 / 3, "(min-width: 1024px) 515px, 100vw")} className="aspect-[4/3] w-full rounded-lg object-cover" />}
      </section>
      {events.length > 0 && (
        <section className="section bg-secondary">
          <div className="wrap">
            <h2 className="h-section">Projects and events</h2>
            <div className="mt-8 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">{events.map((e) => <EventCard key={e.id} event={e} />)}</div>
          </div>
        </section>
      )}
      <nav aria-label="Other focus areas" className="wrap py-14">
        <h2 className="text-2xl text-primary">Other focus areas</h2>
        <ul className="mt-3 flex flex-wrap gap-x-8 gap-y-2">
          {all.filter((f) => f.id !== area.id).map((f) => <li key={f.id}><Link to={`/focus/${f.slug}`} className="link inline-block py-2 text-lg">{f.title}</Link></li>)}
        </ul>
      </nav>
    </>
  );
};

export default FocusArea;
