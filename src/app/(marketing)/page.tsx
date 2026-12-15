import { ProgrammeHome } from "@/components/ai-academy/ProgrammeHome";
import { isBachsConfigured } from "@/lib/bachs";
import { getPublishedCourses } from "@/lib/catalogue";
import { sessionUserId } from "@/lib/current-user";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "AI Implementation & Automation Mastery",
  absoluteTitle: "AI Implementation & Automation Mastery Programme | UltimaSpark AI Academy",
  description:
    "11 weeks of live classes with Chibueze. Launch a website, create an AI advert with original music, and build agents that handle customer enquiries.",
  path: "/",
});

export default async function HomePage() {
  const mastery = (await getPublishedCourses()).find((course) => course.slug === "ai-mastery");
  return (
    <ProgrammeHome
      displayClass="font-sans tracking-tight"
      bachsReady={isBachsConfigured()}
      signedIn={Boolean(await sessionUserId())}
      selfPacedNgn={mastery?.selfPacedEnabled ? mastery.priceSelfPacedNgn : null}
      cohortNgn={mastery?.groupEnabled ? mastery.priceGroupNgn : null}
      cohortName={mastery?.cohorts[0] ?? "Feb 2027"}
    />
  );
}
