import { Link, useParams } from "react-router-dom";
import { EventMeta } from "@/components/EventCard";
import Img, { cover } from "@/components/Img";
import NotFound from "@/pages/NotFound";
import { useEvents, useItems, useTitle } from "@/lib/site";

const EventDetail = () => {
  const { id } = useParams();
  const { all, upcoming } = useEvents();
  const event = all.find((e) => String(e.id) === id);
  const focus = useItems("focus").find((f) => f.slug === event?.focus);
  useTitle(event?.title ?? "Page not found");
  if (!event) return <NotFound />;
  const [first, ...photos] = event.images;
  const canRegister = event.registration && upcoming.some((e) => e.id === event.id);

  return (
    <article className="wrap py-10 md:py-16">
      <Link to="/events" className="link">All projects and events</Link>
      <h1 className="mt-6 max-w-4xl text-4xl text-primary md:text-6xl">{event.title}</h1>
      <EventMeta event={event} className="mt-4 text-lg" />
      {first && <Img src={first} alt={event.title} eager sizes="(min-width: 1152px) 1088px, 100vw" className="mt-8 max-h-[600px] w-full rounded-lg bg-secondary object-cover" />}
      <div className="mt-10 grid gap-10 lg:grid-cols-[2fr_1fr]">
        <div>
          <p className="max-w-prose whitespace-pre-line text-lg">{event.description}</p>
          {event.outcome && (
            <div className="mt-8 border-l-4 border-leaf pl-5">
              <h2 className="text-2xl text-primary">Outcome</h2>
              <p className="mt-2 max-w-prose whitespace-pre-line text-lg">{event.outcome}</p>
            </div>
          )}
        </div>
        <aside className="self-start rounded-lg bg-secondary p-6">
          <dl className="space-y-3">
            {event.category && <div><dt className="text-muted-foreground">Type</dt><dd className="font-semibold">{event.category}</dd></div>}
            {focus && <div><dt className="text-muted-foreground">Focus area</dt><dd><Link className="link" to={`/focus/${focus.slug}`}>{focus.title}</Link></dd></div>}
          </dl>
          {canRegister && <Link to={`/event/reg?event=${event.id}`} className="btn-green mt-5 w-full">Register for this event</Link>}
          <Link to="/donate" className="btn-red mt-5 w-full">Support our work</Link>
        </aside>
      </div>
      {photos.length > 0 && (
        <section className="mt-14">
          <h2 className="text-3xl text-primary">Photos</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((p, i) => <Img key={p} src={p} alt={`${event.title}, photo ${i + 2}`} sizes={cover(4 / 3, "(min-width: 1024px) 355px, (min-width: 640px) 50vw, 100vw")} className="aspect-[4/3] w-full rounded-lg object-cover" />)}
          </div>
        </section>
      )}
    </article>
  );
};

export default EventDetail;
