import PageHeader from "@/components/PageHeader";
import Photo from "@/components/Photo";
import SocialLinks from "@/components/SocialLinks";
import { useItems, useTitle } from "@/lib/site";

const Team = () => {
  useTitle("Our team");
  const team = useItems("team");
  return (
    <>
      <PageHeader title="Our team" text="The people leading YADO's work for youth and peace." />
      <ul className="section wrap grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {team.map((m) => (
          <li key={m.id}>
            <Photo src={m.photo} name={m.name} sizes="(min-width: 1024px) 345px, (min-width: 640px) 50vw, 100vw" className="aspect-[4/5] w-full rounded-lg" />
            <h2 className="mt-4 text-2xl text-primary">{m.name}</h2>
            <p className="font-semibold text-muted-foreground">{m.designation}</p>
            {m.bio && <p className="mt-3">{m.bio}</p>}
            <SocialLinks links={{ email: m.email, facebook: m.facebook, linkedin: m.linkedin }} name={m.name} className="mt-4" />
          </li>
        ))}
      </ul>
    </>
  );
};

export default Team;
