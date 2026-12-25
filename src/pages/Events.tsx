import { Link } from "react-router-dom";
import EventCard from "@/components/EventCard";
import PageHeader from "@/components/PageHeader";
import { useEvents, useTitle } from "@/lib/site";

const Events = () => {
  useTitle("Projects and events");
  const { upcoming, past } = useEvents();
  return (
    <>
      <PageHeader title="Projects and events" text="Seminars, school sessions, relief drives and youth events." />
      <section className="section wrap">
        <h2 className="h-section">Coming up</h2>
        {upcoming.length ? (
          <div className="mt-8 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">{upcoming.map((e) => <EventCard key={e.id} event={e} />)}</div>
        ) : (
          <p className="mt-4 text-lg">No events are scheduled right now. <Link to="/contact" className="link">Contact us</Link> to hear about the next one, or see what we have done below.</p>
        )}
      </section>
      {past.length > 0 && (
        <section className="section bg-secondary">
          <div className="wrap">
            <h2 className="h-section">What we have done</h2>
            <div className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{past.map((e) => <EventCard key={e.id} event={e} />)}</div>
          </div>
        </section>
      )}
    </>
  );
};

export default Events;
