import NewsCard from "@/components/NewsCard";
import PageHeader from "@/components/PageHeader";
import PublicationRow from "@/components/PublicationRow";
import { useItems, useTitle } from "@/lib/site";

const Publications = () => {
  useTitle("Publications and news");
  const publications = useItems("publication");
  const news = useItems("news");
  return (
    <>
      <PageHeader title={news.length ? "Publications and news" : "Publications"} text="Reports and resources for youth development and peacebuilding." />
      <section className="section bg-secondary">
        <div className="wrap space-y-6">
          {publications.map((p) => <PublicationRow key={p.id} item={p} />)}
          {!publications.length && <p className="text-lg">No publications are online yet.</p>}
        </div>
      </section>
      {news.length > 0 && (
        <section id="news" className="section wrap">
          <h2 className="h-section">News</h2>
          <div className="mt-8 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">{news.map((n) => <NewsCard key={n.id} item={n} />)}</div>
        </section>
      )}
    </>
  );
};

export default Publications;
