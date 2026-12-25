import { Link } from "react-router-dom";
import type { ContentType } from "@/lib/site";
import type { OverviewData } from "./AdminApp";
import { when } from "./api";
import { contents, inboxes, type InboxType } from "./config";
import { Loading, PageTitle } from "./ui";
import { StatusBadge } from "./Inbox";

const Overview = ({ data }: { data: OverviewData | null }) => {
  if (!data) return <Loading />;
  return (
    <>
      <PageTitle title="Overview" text="What came in, and what is on the website." />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(Object.keys(inboxes) as InboxType[]).map((t) => {
          const c = data.counts[t];
          return (
            <li key={t}>
              <Link to={`/admin/inbox/${t}`} className="block h-full rounded-lg bg-white p-5 ring-1 ring-border hover:ring-2 hover:ring-leaf">
                <span className="font-semibold">{inboxes[t].title}</span>
                <span className="mt-2 flex items-baseline gap-3">
                  <span className="font-display text-4xl font-bold text-primary">{c.total}</span>
                  {Number(c.unread) > 0 ? <span className="font-semibold text-accent">{c.unread} new</span> : <span className="text-muted-foreground">nothing new</span>}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <section className="rounded-lg bg-white p-5 ring-1 ring-border">
          <h2 className="text-2xl text-primary">Recent responses</h2>
          {data.recent.length ? (
            <ul className="mt-2 divide-y">
              {data.recent.map((r) => (
                <li key={`${r.type}${r.id}`}>
                  <Link to={`/admin/inbox/${r.type}`} className="flex items-start justify-between gap-3 py-3 hover:bg-secondary">
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{r.name || "Anonymous"}</span>
                      <span className="block text-base text-muted-foreground">{inboxes[r.type].title}, {when(r.at)}</span>
                    </span>
                    <StatusBadge status={r.status} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="mt-3">Nothing yet. Messages from the website forms will appear here.</p>}
        </section>
        <section className="rounded-lg bg-white p-5 ring-1 ring-border">
          <h2 className="text-2xl text-primary">On the website</h2>
          <ul className="mt-2 divide-y">
            {(["event", "publication", "news", "team", "gallery", "testimonial"] as ContentType[]).map((t) => (
              <li key={t}>
                <Link to={`/admin/content/${t}`} className="flex justify-between py-2.5 hover:bg-secondary"><span>{contents[t].title}</span><strong>{data.content[t] ?? 0}</strong></Link>
              </li>
            ))}
          </ul>
          {data.edited.length > 0 && (
            <>
              <h3 className="mt-5 text-xl text-primary">Last edited</h3>
              <ul className="mt-1 space-y-2">
                {data.edited.map((e) => <li key={e.id}><span className="block truncate">{e.title || contents[e.type as ContentType]?.one}</span><span className="text-base text-muted-foreground">{when(e.at)}</span></li>)}
              </ul>
            </>
          )}
        </section>
      </div>
    </>
  );
};

export default Overview;
