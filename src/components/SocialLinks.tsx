import { FaEnvelope, FaFacebookF, FaInstagram, FaLinkedinIn, FaXTwitter, FaYoutube } from "react-icons/fa6";
import { cn } from "@/lib/utils";

const kinds = [
  ["email", "Email", FaEnvelope],
  ["facebook", "Facebook", FaFacebookF],
  ["instagram", "Instagram", FaInstagram],
  ["linkedin", "LinkedIn", FaLinkedinIn],
  ["twitter", "X (Twitter)", FaXTwitter],
  ["youtube", "YouTube", FaYoutube],
] as const;

type Links = Partial<Record<(typeof kinds)[number][0], string>>;

/** Shows only the links that are filled in. */
const SocialLinks = ({ links, name, className, itemClass }: { links: Links; name: string; className?: string; itemClass?: string }) => {
  const list = kinds.filter(([k]) => links[k]);
  if (!list.length) return null;
  return (
    <ul className={cn("flex flex-wrap gap-2", className)}>
      {list.map(([k, label, Icon]) => (
        <li key={k}>
          <a
            href={k === "email" ? `mailto:${links[k]}` : links[k]}
            {...(k === "email" ? {} : { target: "_blank", rel: "noopener noreferrer" })}
            aria-label={`${label}: ${name}`}
            className={cn("flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-primary transition-colors hover:bg-primary hover:text-white", itemClass)}
          >
            <Icon aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
};

export default SocialLinks;
