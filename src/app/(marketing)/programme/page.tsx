import { ProgrammeHome } from "@/components/ai-academy/ProgrammeHome";
import { isBachsConfigured } from "@/lib/bachs";
import { getPublishedCourses } from "@/lib/catalogue";
import { sessionUserId } from "@/lib/current-user";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "AI Implementation & Automation Mastery",
  absoluteTitle: "AI Implementation & Automation Mastery | UltimaSpark Academy",
  description:
    "The sales page for the 11-week programme with Chibueze. Read the weeks, the projects, and the fees. Pay on the academy website when you are ready.",
  path: "/programme",
});

export default async function ProgrammePage() {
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
