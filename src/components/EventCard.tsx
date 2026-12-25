import { Link } from "react-router-dom";
import { CalendarDays, MapPin } from "lucide-react";
import Img, { cover } from "@/components/Img";
import { formatDate, type Item, type YadoEvent } from "@/lib/site";

export const EventMeta = ({ event, className = "" }: { event: YadoEvent; className?: string }) => (
  <ul className={`flex flex-wrap gap-x-5 gap-y-1 text-base text-muted-foreground ${className}`}>
    <li className="flex items-center gap-1.5">
      <CalendarDays size={17} aria-hidden="true" />
      <time dateTime={event.event_date}>{formatDate(event.event_date)}</time>
    </li>
    {event.location && (
      <li className="flex items-center gap-1.5">
        <MapPin size={17} aria-hidden="true" />
        {event.location}
      </li>
    )}
  </ul>
);

const EventCard = ({ event }: { event: Item<YadoEvent> }) => (
  <article className="group relative flex h-full flex-col">
    {event.images[0] && (
      <div className="overflow-hidden rounded-lg bg-secondary">
        <Img
          src={event.images[0]}
          alt=""
          sizes={cover(3 / 2, "(min-width: 1024px) 355px, (min-width: 640px) 50vw, 100vw")}
          className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
    )}
    <h3 className="mt-4 text-2xl text-primary">
      <Link to={`/events/${event.id}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">
        {event.title}
      </Link>
    </h3>
    <EventMeta event={event} className="mt-2" />
    <p className="mt-2 line-clamp-3">{event.outcome || event.description}</p>
  </article>
);

export default EventCard;
