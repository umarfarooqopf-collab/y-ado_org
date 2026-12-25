import { Link, useParams } from "react-router-dom";
import Img from "@/components/Img";
import NotFound from "@/pages/NotFound";
import { formatDate, useItems, useTitle } from "@/lib/site";

const NewsDetail = () => {
  const { id } = useParams();
  const item = useItems("news").find((n) => String(n.id) === id);
  useTitle(item?.title ?? "Page not found");
  if (!item) return <NotFound />;
  return (
    <article className="wrap !max-w-4xl py-10 md:py-16">
      <Link to="/publications#news" className="link">All news</Link>
      <h1 className="mt-6 text-4xl text-primary md:text-5xl">{item.title}</h1>
      <p className="mt-3 text-muted-foreground">{formatDate(item.date)}</p>
      {item.image && <Img src={item.image} alt="" eager sizes="(min-width: 896px) 832px, 100vw" className="mt-8 w-full rounded-lg object-cover" />}
      <div className="mt-8 max-w-prose whitespace-pre-line text-lg">{item.body || item.summary}</div>
    </article>
  );
};

export default NewsDetail;
