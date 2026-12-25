import { Link } from "react-router-dom";
import Img, { cover } from "@/components/Img";
import { formatDate, type Item, type News } from "@/lib/site";

const NewsCard = ({ item: n }: { item: Item<News> }) => (
  <article className="group relative">
    {n.image && <Img src={n.image} alt="" sizes={cover(3 / 2, "(min-width: 1024px) 340px, (min-width: 640px) 50vw, 100vw")} className="mb-4 aspect-[3/2] w-full rounded-lg object-cover" />}
    <p className="text-muted-foreground">{formatDate(n.date)}</p>
    <h3 className="mt-1 text-2xl text-primary">
      <Link to={`/news/${n.id}`} className="after:absolute after:inset-0 group-hover:underline group-hover:underline-offset-4">{n.title}</Link>
    </h3>
    <p className="mt-2 line-clamp-3">{n.summary}</p>
  </article>
);

export default NewsCard;
