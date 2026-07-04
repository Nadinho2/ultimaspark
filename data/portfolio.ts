export interface PortfolioProject {
  name: string;
  description: string;
  category: string;
  tags: string[];
  url: string | null;
  status: "live" | "deployment" | "coming-soon";
}

const projects: PortfolioProject[] = [
  // CLIENT WORK
  {
    name: "BelleHairs Owerri",
    description:
      "Full e-commerce platform for a Nigerian hair brand — product catalog, WhatsApp checkout, order management, and AI WhatsApp chatbot for 24/7 customer replies.",
    category: "Client Work",
    tags: ["Next.js", "Supabase", "Tailwind", "WhatsApp API", "n8n"],
    url: "https://bellehairs.vercel.app",
    status: "live",
  },
  {
    name: "MikeNazy Merchandize",
    description:
      "E-commerce storefront for a Nigerian fashion brand with wholesale and retail pricing, new arrivals section, and WhatsApp checkout for fast ordering.",
    category: "Client Work",
    tags: ["Lovable", "E-commerce", "WhatsApp Checkout"],
    url: "https://mikenazymerchandize.lovable.app",
    status: "live",
  },
  {
    name: "NaijaSubHub",
    description:
      "VTU platform for instant data, airtime, and TV subscriptions — built for 24/7 availability, fast delivery, and competitive pricing across Nigerian networks.",
    category: "Client Work",
    tags: ["Lovable", "VTU", "Payments", "Subscriptions"],
    url: "https://naijasubhub.lovable.app",
    status: "live",
  },
  {
    name: "Octra",
    description:
      "Ecosystem and launch landing page for a Fully Homomorphic Encryption (FHE) Layer-1 blockchain — enabling private smart contracts and encrypted AI computation.",
    category: "Client Work",
    tags: ["Next.js", "Blockchain", "FHE", "Landing Page"],
    url: "https://octra-three.vercel.app",
    status: "live",
  },
  {
    name: "Digital Bookstore",
    description:
      "Full-stack digital bookstore for US/EU markets. First chapter free, full book delivered as signed PDF via secure storage. Includes Stripe payments and rich text book editor.",
    category: "Client Work",
    tags: ["Next.js", "Supabase", "Stripe", "TypeScript", "TipTap"],
    url: null,
    status: "deployment",
  },

  // AI & AUTOMATION
  {
    name: "SparkLeads",
    description:
      "AI-powered lead generation SaaS with live search, email scraping, WhatsApp and email outreach, bulk campaigns, follow-up reminders, content studio, and a full agency tools suite.",
    category: "AI & Automation",
    tags: ["Next.js", "Supabase", "Claude API", "SerpAPI", "Puppeteer"],
    url: "https://trysparkleads.com",
    status: "live",
  },
  {
    name: "mybrainpadi",
    description:
      "Student productivity SaaS for Nigerian university students — AI-generated assignments, exam prep, proposals, and CVs with per-action Paystack payments and a referral system.",
    category: "AI & Automation",
    tags: ["TanStack Start", "Supabase", "Paystack", "Resend", "DeepSeek"],
    url: "https://mybrainpadi.com",
    status: "live",
  },
  {
    name: "Boomkas",
    description:
      "2026 playbook for agentic AI tools — discover, compare, and filter a curated library of tools with pricing, capabilities, and automated blog content via n8n.",
    category: "AI & Automation",
    tags: ["Next.js", "Tailwind", "n8n", "Sanity", "SEO"],
    url: "https://boomkas.vercel.app",
    status: "live",
  },

  // SAAS & WEB APPS
  {
    name: "Tiplytic",
    description:
      "Sports prediction SaaS with live odds via The Odds API, auto-fetching via Vercel Cron, Paystack payments, Clerk auth, and an admin dashboard with full prediction management.",
    category: "SaaS & Web Apps",
    tags: ["Next.js", "Supabase", "Paystack", "Clerk", "n8n"],
    url: "https://tiplytic.vercel.app",
    status: "live",
  },
  {
    name: "VibeRisk",
    description:
      "Risk management and trading journal for professional traders. Track performance, manage risk with advanced metrics, and build discipline through repeatable strategies.",
    category: "SaaS & Web Apps",
    tags: ["Next.js", "TypeScript", "Chart.js", "PostgreSQL"],
    url: "https://viberisk-17i6.vercel.app",
    status: "live",
  },
  {
    name: "OddsEdge",
    description:
      "Advanced odds calculator featuring Expected Value (EV) and parlay calculations to help sports bettors make consistently data-driven decisions.",
    category: "SaaS & Web Apps",
    tags: ["React", "TypeScript", "Tailwind CSS", "Node.js"],
    url: "https://oddsedge-zeta.vercel.app",
    status: "live",
  },
  {
    name: "Vendora",
    description:
      "Minimalist e-commerce aggregator for curated imports and affiliate deals — focused on clean product discovery, smart filtering, and fast checkout experience.",
    category: "SaaS & Web Apps",
    tags: ["Next.js", "E-commerce", "Affiliate", "Catalog"],
    url: "https://vendora-gamma.vercel.app",
    status: "live",
  },
  {
    name: "Trading Bot",
    description:
      "Rule-based trading bot that automates entries, exits, and risk controls — designed for disciplined execution and repeatable trading strategies.",
    category: "SaaS & Web Apps",
    tags: ["Python", "Exchange APIs", "Risk Management"],
    url: null,
    status: "coming-soon",
  },

  // EDUCATION
  {
    name: "UltimaSpark Academy",
    description:
      "Modern online education platform for vibe coding and AI automation — comprehensive courses, resources, and community for developers building with AI tools.",
    category: "Education",
    tags: ["Next.js", "React", "TypeScript", "Tailwind", "Framer Motion"],
    url: "https://www.ultimaspark.com",
    status: "live",
  },
  {
    name: "First Sons Web3 Academy",
    description:
      "Cohort-based Web3 academy for complete beginners — built around vibe coding, shipping real projects with AI tools, and a Discord-first community.",
    category: "Education",
    tags: ["Web3", "AI Tools", "Discord", "Cohort-Based"],
    url: "https://www.firstsons.xyz",
    status: "live",
  },

  // WEB3 & BLOCKCHAIN
  {
    name: "SCALAR Market",
    description:
      "Minimalist prediction market on the Arc Testnet — users bet on outcomes of real-world events with a clean, gas-efficient interface built on Solidity.",
    category: "Web3 & Blockchain",
    tags: ["Next.js", "Solidity", "Arc Protocol", "TypeScript", "Tailwind"],
    url: "https://scarlarmarket.vercel.app",
    status: "live",
  },
  {
    name: "Stake on Arc",
    description:
      "Full-featured staking dApp with a native token on the Arc blockchain. Features yield generation, secure asset management, and a clean staking interface.",
    category: "Web3 & Blockchain",
    tags: ["React", "Solidity", "Ethers.js", "Arc Network", "Tailwind"],
    url: "https://stakeonarc.vercel.app",
    status: "live",
  },
  {
    name: "BTC Yield Vault",
    description:
      "Gasless Bitcoin DCA and Auto-Lend application on Starknet — optimizing yields for BTC holders with minimal friction and Argent-X wallet integration.",
    category: "Web3 & Blockchain",
    tags: ["Starknet", "Cairo", "Next.js", "TypeScript", "Argent-X"],
    url: "https://btc-yield-vault.vercel.app",
    status: "live",
  },
  {
    name: "CryptoVault",
    description:
      "Crypto portfolio companion with live CoinGecko prices, trending coins, wallet portfolio view via injected wallets, and beginner-friendly buying guides for Nigerians.",
    category: "Web3 & Blockchain",
    tags: ["CoinGecko API", "Injected Wallets", "React", "Market Data"],
    url: "https://crypto-portfolio-website.vercel.app",
    status: "live",
  },
  {
    name: "Octra",
    description:
      "Ecosystem and launch landing page for a Fully Homomorphic Encryption (FHE) Layer-1 blockchain — enabling private smart contracts and encrypted AI computation.",
    category: "Web3 & Blockchain",
    tags: ["Next.js", "Blockchain", "FHE", "Landing Page"],
    url: "https://octra-three.vercel.app",
    status: "live",
  },
];

export default projects;
