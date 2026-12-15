import { ProgrammeHome } from "@/components/ai-academy/ProgrammeHome";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "AI Implementation & Automation Mastery",
  absoluteTitle: "AI Implementation & Automation Mastery Programme | UltimaSpark AI Academy",
  description:
    "11 weeks of live classes with Chibueze. Launch a website, create an AI advert with original music, and build agents that handle customer enquiries.",
  path: "/",
});

export default function HomePage() {
  return <ProgrammeHome displayClass="font-sans tracking-tight" />;
}
