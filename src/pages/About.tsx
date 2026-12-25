import { Link } from "react-router-dom";
import PageHeader from "@/components/PageHeader";
import Img, { cover } from "@/components/Img";
import { useItems, useSettings, useTitle } from "@/lib/site";

const About = () => {
  useTitle("About us");
  const { about, contact } = useSettings();
  const focus = useItems("focus");
  return (
    <>
      <PageHeader title="About YADO" text="Empowering youth and building peaceful communities in the merged districts and beyond." />
      <section className="section wrap grid items-start gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div>
          <h2 className="h-section">Our story</h2>
          {[...about.story.split("\n\n"), about.impact].filter(Boolean).map((p) => <p key={p.slice(0, 40)} className="mt-5 max-w-prose text-lg">{p}</p>)}
        </div>
        {about.image && <Img src={about.image} alt="Participants at a YADO seminar" eager sizes={cover(4 / 3, "(min-width: 1024px) 490px, 100vw")} className="aspect-[4/3] w-full rounded-lg object-cover" />}
      </section>
      <section className="section bg-secondary">
        <div className="wrap grid gap-12 md:grid-cols-2">
          <div><h2 className="h-section">Mission</h2><p className="mt-4 text-lg">{about.mission}</p></div>
          <div><h2 className="h-section">Vision</h2><p className="mt-4 text-lg">{about.vision}</p></div>
          <div className="md:col-span-2">
            <h2 className="h-section">Values</h2>
            <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-2 font-display text-2xl font-semibold text-primary">
              {about.values.filter(Boolean).map((v) => <li key={v}>{v}</li>)}
            </ul>
          </div>
        </div>
      </section>
      {focus.length > 0 && (
        <section className="section wrap">
          <h2 className="h-section">Focus areas</h2>
          <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {focus.map((f) => (
              <li key={f.id} className="group relative">
                <Img src={f.image} alt="" sizes={cover(3 / 2, "(min-width: 1024px) 250px, (min-width: 640px) 50vw, 100vw")} className="aspect-[3/2] w-full rounded-lg object-cover" />
                <h3 className="mt-4 text-2xl text-primary"><Link to={`/focus/${f.slug}`} className="after:absolute after:inset-0 group-hover:underline group-hover:underline-offset-4">{f.title}</Link></h3>
                <p className="mt-2">{f.summary}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="section bg-secondary">
        <div className="wrap grid gap-12 md:grid-cols-2">
          {about.legal && <div><h2 className="text-3xl text-primary">Legal status</h2><p className="mt-4 text-lg">{about.legal}</p>{about.registration_no && <p className="mt-2 text-lg">Registration no. {about.registration_no}</p>}</div>}
          {about.privacy && <div><h2 className="text-3xl text-primary">Volunteer privacy</h2><p className="mt-4 text-lg">{about.privacy}</p></div>}
        </div>
      </section>
      <section className="section wrap">
        <h2 className="h-section">Visit us</h2>
        <p className="mt-4 text-lg">{contact.address}</p>
        {contact.map_url && <a href={contact.map_url} target="_blank" rel="noopener noreferrer" className="btn-line mt-6">Open in Google Maps</a>}
      </section>
    </>
  );
};

export default About;
