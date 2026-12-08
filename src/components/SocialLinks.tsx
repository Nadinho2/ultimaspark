import { SOCIALS } from "@/lib/site";

export function SocialLinks({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-x-4 gap-y-2 ${className}`}>
      {SOCIALS.map((social) => (
        <li key={social.label}>
          <a
            href={social.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-spark-ink underline-offset-4 hover:underline"
          >
            {social.label}
            <span className="font-normal text-text-secondary"> {social.handle}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
