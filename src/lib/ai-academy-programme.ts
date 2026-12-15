/** Facts taken from https://ultimaspark-ai-academy.pages.dev/ — do not invent prices or dates. */

export const PROGRAMME = {
  name: "AI Implementation & Automation Mastery Programme",
  startIso: "2027-02-27",
  startLabel: "27 February 2027",
  weeks: 11,
  learnersLabel: "2,000+",
  recordingMonths: 6,
  whatsapp: "2348130896049",
  whatsappDisplay: "+234 813 089 6049",
  email: "whizzchibz@gmail.com",
  instructor: {
    name: "Chibueze Amuchie",
    role: "Course instructor · AI Automation Architect",
    photo: "https://ultimaspark-ai-academy.pages.dev/instructor.jpg",
    linkedin: "https://www.linkedin.com/in/chibuezeamuchiec/",
    tiktok: "https://www.tiktok.com/@whizzchibz",
    teachClip: "https://vt.tiktok.com/ZSGAjovCJ/",
  },
} as const;

export function programmeWhatsApp(text: string) {
  return `https://wa.me/${PROGRAMME.whatsapp}?text=${encodeURIComponent(text)}`;
}

export const TOOLS = ["Claude", "YouTube", "n8n", "UGC", "ChatGPT", "Lovable", "AI agents", "AI music", "GitHub"] as const;

export const AUDIENCE = [
  {
    title: "Your own business",
    body: "Bring a task you repeat, or a process you already run, and build an assistant that organises notes, prepares a weekly report, or follows up with customers.",
  },
  {
    title: "Client work",
    body: "Learn to build these systems for clients: a website that collects enquiries, a workflow that confirms them, and an assistant that has a report ready by morning.",
  },
  {
    title: "YouTube",
    body: "Build a workflow that uses AI agents to draft scripts, turn scenes into videos, and schedule uploads. You decide where to review and edit before anything goes live.",
  },
] as const;

export const BY_HAND = [
  "You answer every enquiry yourself",
  "You write every advert from a blank page",
  "Follow-ups depend on you remembering",
  "Nothing runs after you log off",
];

export const WITH_SYSTEMS = [
  "Your website takes an enquiry overnight",
  "A workflow sends a confirmation",
  "Your assistant has a report ready by morning",
  "You review and edit before anything goes live",
];

export const CLASS_RHYTHM = [
  ["Live class", "Google Meet, two or three times a week, two hours a session. Chibueze teaches every class."],
  ["Study group", "The cohort is split into groups. Each week the group builds a project from that week’s class."],
  ["Three capstones", "Those weekly projects are separate from the three finished builds you leave with."],
  ["After the programme", "Six months of class recordings, and support after the programme ends."],
] as const;

export const MODULES: [string, string][] = [
  ["Generative AI and Prompting", "Give AI clear instructions, add the context it needs and check the result before you use it."],
  ["AI Animation, AI Music, UGC, YouTube Automation and Editing", "Create user-generated content such as product demos and unboxing videos. Turn a script into animated scenes, compose original music with AI and edit the footage into a finished video. Automate YouTube tasks such as drafting descriptions and scheduling uploads."],
  ["Business Processes, Problem Identification and Cost Economics", "Map how a business gets work done, identify bottlenecks and decide which tasks need human judgement. Compare the cost of building, running and maintaining an automation with the time and money it could save."],
  ["Workflow Automation with n8n", "Connect forms, email, databases, landing pages and dashboards in n8n. Practise data normalization, standardization and validation by mapping different field names, formatting phone numbers consistently and flagging missing details."],
  ["RAG Agents and AI Voice Calls", "Build a retrieval-augmented generation agent that looks up answers in your business documents. Connect it to a voice assistant that can answer calls, book appointments and pass complex enquiries to a person."],
  ["AI Agents and Smart Assistants with Claude Code and ChatGPT", "Build assistants that sort email, prepare reports and support marketing. Use Claude Code and ChatGPT to write data rules so agents can match customer records, align date formats and flag errors for your approval."],
  ["Vibe Coding (Build Websites and Apps with AI)", "Use AI to build portfolio websites, e-commerce websites that take orders, and business websites that capture enquiries. Set up forms, logins and permissions, then publish."],
  ["Introduction to AI Governance", "Set limits on what AI can access and do, protect sensitive data and keep a record of important actions."],
  ["Systems Engineering and Deployment", "Track changes with GitHub, run connected services with Docker Compose and take your build from your computer to a live server."],
  ["Testing and Error Handling", "Test messy data, duplicate submissions and unresponsive tools. Build checks that catch errors and help your system recover."],
  ["Monetisation and Business Consultation", "Package your skills into services, price projects and explain their value to clients. Guest consultants share how they turn these skills into paid work."],
];

export const CAPSTONES = [
  ["01", "A live website", "Launch a business or portfolio website that showcases your services and collects enquiries around the clock."],
  ["02", "AI animation and AI music", "Turn a client brief into an animated advert with original music, visuals and a voiceover for a product launch."],
  ["03", "AI agents", "Build a sales assistant that sorts enquiries, drafts replies for approval and prepares a morning report."],
] as const;

export const PERKS = [
  "Free access to the Builders Community for 1 year",
  "Bonus: LinkedIn and Upwork profile setup",
  "Six months of class recordings",
];

export const PROJECTS = [
  {
    name: "MyBrainPadi",
    href: "https://mybrainpadi.com/",
    host: "mybrainpadi.com",
    image: "https://ultimaspark-ai-academy.pages.dev/mybrainpadi.jpg",
    body: "Bring research and learning tools into one workspace. A single interface guides students from a topic to academic sources.",
  },
  {
    name: "OddsBanta",
    href: "https://oddsbanta.com/",
    host: "oddsbanta.com",
    image: "https://ultimaspark-ai-academy.pages.dev/oddsbanta.jpg",
    body: "Turn sports data into probability estimates. An analytics dashboard presents predictions and communicates uncertainty.",
  },
  {
    name: "SparkLeads",
    href: "https://www.trysparkleads.com/",
    host: "trysparkleads.com",
    image: "https://ultimaspark-ai-academy.pages.dev/sparkleads.jpg",
    body: "Find potential clients by business type and city. Phone numbers, emails and addresses in one place for outreach.",
  },
] as const;

export const DEFENCES = [
  { href: "https://vt.tiktok.com/ZSGA62BgW/", label: "Project defence 1" },
  { href: "https://vt.tiktok.com/ZSGAjEKBG/", label: "Project defence 2" },
  { href: "https://vt.tiktok.com/ZSGAjTJoA/", label: "Project defence 3" },
] as const;

/** Server-side dollar prices. The form never chooses the amount. */
export function masteryUsdAmount(learningType: "self_paced" | "cohort" | "one_on_one", cohort: string): number | null {
  if (learningType === "cohort" && cohort === "Feb 2027") return 200;
  if (learningType === "cohort" && cohort === "Executive") return 300;
  if (learningType === "one_on_one") return 700;
  return null;
}

export const PLANS = [
  {
    id: "general",
    kicker: "Up to 30 learners",
    title: "General Cohort",
    price: "₦200,000 / US$200",
    note: "Early bird",
    regular: "Regular fee ₦250,000 / US$250",
    body: "Learn with peers and practise in weekly study groups.",
    deposit: "₦100,000 / US$100 upfront (50%). Pay the remaining 50% before 27 February 2027.",
    payments: [
      { label: "Nigeria only", amount: "₦200,000", currency: "NGN", href: "https://checkout.bachs.io/pay/pl_aa8499bc5d33" },
      { label: "Outside Nigeria", amount: "US$200", currency: "USD", href: "https://checkout.bachs.io/pay/pl_1a57f719ed30" },
    ],
    instalment: "Hello Chibueze, I would like to join the General Cohort for AI Implementation and Automation Mastery. Please send the payment and registration details for the first instalment.",
  },
  {
    id: "executive",
    kicker: "Up to 10 learners",
    title: "Executive Cohort",
    price: "US$300",
    note: "Full programme fee",
    regular: null,
    body: "Live discussions with a maximum of nine other learners.",
    deposit: "US$150 upfront (50%). US$150 one month after your first payment.",
    payments: [
      { label: "Pay in full", amount: "US$300", currency: "USD", href: "https://checkout.bachs.io/pay/pl_3bd3fa920d9b" },
    ],
    instalment: "Hello Chibueze, I would like to join the Executive Cohort for AI Implementation and Automation Mastery at US$300. Please send the payment and registration details for the first instalment of US$150.",
  },
  {
    id: "vip",
    kicker: "Flexible schedule",
    title: "VIP One-on-One",
    price: "US$700",
    note: "Full programme fee",
    regular: null,
    body: "Work directly with Chibueze in private sessions scheduled around you.",
    deposit: "US$350 upfront (50%). US$350 one month later, or two payments of US$175 for the balance.",
    payments: [
      { label: "Pay in full", amount: "US$700", currency: "USD", href: "https://checkout.bachs.io/pay/pl_4b786ec40bf4" },
    ],
    instalment: "Hello Chibueze, I would like to join VIP One-on-One for AI Implementation and Automation Mastery at US$700. Please send the payment and registration details for the first instalment of US$350.",
  },
] as const;

export const FAQS: [string, string][] = [
  ["When do live classes start?", "The General Cohort starts on 27 February 2027. The programme runs for 11 weeks. VIP sessions follow a flexible schedule."],
  ["How are classes taught, and how often do we meet?", "Chibueze teaches every class live on Google Meet. You meet two or three times a week for two hours a session."],
  ["How do study groups and weekly projects work?", "The cohort is divided into study groups. Each week your group works on a new project from that week’s class. Those projects are separate from the three capstone projects."],
  ["Can I revisit a class?", "Yes. You have six months of access to class recordings."],
  ["How do I register?", "Choose a cohort and pay in full through Bachs. For instalments, message Chibueze on WhatsApp before you pay. You can also call +234 813 089 6049."],
  ["Do I need coding experience?", "The programme starts with prompting and moves on to websites, automation and deployment. Plan to use a computer for GitHub and Docker Compose. Check your setup with Chibueze on WhatsApp."],
  ["Should I budget for tools or hosting?", "Your choice of AI tools, usage and web hosting can affect costs. Ask which accounts you need before buying subscriptions."],
  ["Which cohort fits my schedule?", "General has up to 30 learners. Executive has up to 10. VIP is one-on-one on a flexible schedule. Ask Chibueze for class days, times and time zone."],
  ["How long is early bird pricing?", "Confirm availability before paying. The General fee changes from ₦200,000 to ₦250,000 in Nigeria, and from US$200 to US$250 elsewhere, when early bird closes."],
  ["Can I get a refund?", "You can request a refund before classes begin. Once classes start, a refund may be considered in the early stages if you and the academy both agree. Later refunds are not offered, because you already have class materials and six months of recordings."],
  ["Can I get a certificate or defer?", "Ask Chibueze about certificate availability and deferral terms before you pay."],
];
