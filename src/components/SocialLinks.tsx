import { SOCIALS } from "@/lib/site";

export function SocialLinks({ className = "", onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <ul className={`flex flex-wrap gap-x-4 gap-y-2 ${className}`}>
      {SOCIALS.map((social) => (
        <li key={social.label}>
          <a
            href={social.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`text-sm font-semibold underline-offset-4 hover:underline ${onDark ? "text-white" : "text-[#2563eb]"}`}
          >
            {social.label}
            <span className={`font-normal ${onDark ? "text-white/60" : "text-[#555]"}`}> {social.handle}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
