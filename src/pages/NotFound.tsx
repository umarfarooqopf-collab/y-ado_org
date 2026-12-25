import { Link } from "react-router-dom";
import { useTitle } from "@/lib/site";

const NotFound = () => {
  useTitle("Page not found");
  return (
    <div className="wrap py-20 md:py-32">
      <h1 className="text-4xl text-primary md:text-6xl">This page does not exist</h1>
      <p className="mt-4 max-w-xl text-lg">The address may be mistyped, or the page may have moved. These links will get you going again.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/" className="btn-green">Go to the homepage</Link>
        <Link to="/events" className="btn-line">See our work</Link>
        <Link to="/contact" className="btn-line">Contact us</Link>
      </div>
    </div>
  );
};

export default NotFound;
