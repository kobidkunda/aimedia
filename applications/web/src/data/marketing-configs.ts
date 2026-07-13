import type { MarketingConfig } from "./types";

export const marketingConfigs: Record<string, MarketingConfig> = {
  home: {
    key: "home", variant: "home", eyebrow: "Revenue operations, beautifully unified", title: "Turn every customer signal into durable growth.", subtitle: "Lunexa brings subscriptions, billing, analytics, automation, and customer intelligence into one premium operating system.", primaryCta: "Start free", secondaryCta: "Explore the product", proof: "Trusted by ambitious teams building recurring revenue.", stat: "32%", statLabel: "faster revenue growth after 90 days",
    features: [
      { title: "One command center", copy: "See revenue, customers, risk, and product usage in one calm, deeply connected workspace." },
      { title: "Automate the busywork", copy: "Build recovery, onboarding, reporting, and support flows without stitching together fragile tools." },
      { title: "Act before churn", copy: "Surface health signals and next-best actions while there is still time to save and expand the account." }
    ]
  },
  features: {
    key: "features", variant: "features", eyebrow: "Product capabilities", title: "The complete operating layer for recurring revenue.", subtitle: "From first payment to expansion and renewal, every surface is designed to help teams move with confidence.", primaryCta: "See all features", secondaryCta: "Book a walkthrough", proof: "Built for finance, growth, support, and product teams.", stat: "14", statLabel: "connected workflows in one workspace",
    features: [
      { title: "Subscription intelligence", copy: "Understand plan movement, churn drivers, expansion revenue, and trial conversion in real time." },
      { title: "Customer health", copy: "Blend product usage, payment behavior, support, and engagement into a clear health score." },
      { title: "Reporting without spreadsheets", copy: "Schedule polished reports, export structured data, and share insight with every stakeholder." },
      { title: "Extensible by design", copy: "Connect APIs, webhooks, and integrations without compromising the quality of the core experience." }
    ]
  },
  pricing: {
    key: "pricing", variant: "pricing", eyebrow: "Simple, scalable pricing", title: "Start lean. Scale without rebuilding your stack.", subtitle: "Every plan includes the same premium experience. Upgrade when your volume, team, and automation needs grow.", primaryCta: "Start free", secondaryCta: "Talk to sales", proof: "No setup fees. Cancel or change plans anytime.", stat: "20%", statLabel: "saved with annual billing",
    features: [
      { title: "Starter", copy: "$0 / month · Essential customer and revenue visibility for small teams." },
      { title: "Growth", copy: "$79 / month · Advanced analytics, automation, and team collaboration." },
      { title: "Scale", copy: "$199 / month · Higher limits, custom branding, priority support, and API access." },
      { title: "Enterprise", copy: "Custom · SSO, SCIM, governance, dedicated support, and flexible deployment." }
    ]
  },
  solutions: {
    key: "solutions", variant: "solutions", eyebrow: "Solutions by team", title: "Give every team the clarity to improve the customer journey.", subtitle: "Shared data and purpose-built workflows align finance, growth, product, support, and leadership.", primaryCta: "Explore solutions", secondaryCta: "See customer stories", proof: "A single source of truth without forcing every team into the same workflow.", stat: "5", statLabel: "teams aligned around one customer record",
    features: [
      { title: "For finance", copy: "Own collections, forecasts, invoices, payouts, and revenue reporting with fewer manual handoffs." },
      { title: "For growth", copy: "Measure acquisition quality, activation, conversion, and expansion by segment and channel." },
      { title: "For customer success", copy: "Prioritize risk, automate playbooks, and guide every account toward measurable outcomes." },
      { title: "For product", copy: "Connect usage behavior to plan value, retention, upgrades, and roadmap decisions." }
    ]
  },
  customers: {
    key: "customers", variant: "customers", eyebrow: "Customer stories", title: "Growth teams choose Lunexa when fragmented tools stop scaling.", subtitle: "See how modern businesses create a calmer operating rhythm and a more valuable customer experience.", primaryCta: "Read customer stories", secondaryCta: "Become a customer", proof: "Teams move faster when insight and execution live together.", stat: "41%", statLabel: "less time spent preparing recurring reports",
    features: [
      { title: "Acme Cloud", copy: "Unified billing and customer health to reduce early-stage churn across three product lines." },
      { title: "Vertex Labs", copy: "Built a product-led expansion motion using usage limits and plan recommendations." },
      { title: "Pioneer Co", copy: "Automated collections and recovered revenue while improving the customer payment experience." }
    ]
  },
  integrations: {
    key: "integrations", variant: "integrations", eyebrow: "Connected by design", title: "Bring your essential tools into one elegant operating layer.", subtitle: "Connect payments, CRM, email, analytics, support, and data infrastructure without losing context.", primaryCta: "Browse integrations", secondaryCta: "View API docs", proof: "Reliable sync, transparent health, and flexible automation.", stat: "99.8%", statLabel: "integration sync health across active workspaces",
    features: [
      { title: "Payments", copy: "Keep transactions, invoices, refunds, and payout status synchronized with customer records." },
      { title: "CRM and lifecycle", copy: "Coordinate account ownership, lifecycle stage, segmentation, and opportunity data." },
      { title: "Data and analytics", copy: "Send events, enrich profiles, and export trusted data into your warehouse or BI stack." },
      { title: "API and webhooks", copy: "Use scoped keys, event subscriptions, and observable delivery logs for custom workflows." }
    ]
  },
  resources: {
    key: "resources", variant: "resources", eyebrow: "Guides and resources", title: "Practical playbooks for building healthier recurring revenue.", subtitle: "Explore frameworks, benchmarks, templates, and product education created for modern operating teams.", primaryCta: "Explore resources", secondaryCta: "Visit the help center", proof: "Clear, actionable guidance — not generic growth advice.", stat: "120+", statLabel: "guides, templates, and operating playbooks",
    features: [
      { title: "Revenue operations library", copy: "Forecasting, collections, pricing, expansion, reporting, and operating cadence guides." },
      { title: "Customer success playbooks", copy: "Onboarding, health scoring, renewal planning, risk management, and expansion motions." },
      { title: "Implementation templates", copy: "Reusable checklists, dashboard definitions, lifecycle models, and governance documents." }
    ]
  },
  blog: {
    key: "blog", variant: "blog", eyebrow: "Lunexa journal", title: "Ideas for operating a more intelligent subscription business.", subtitle: "Product thinking, revenue strategy, customer experience, and practical lessons from ambitious teams.", primaryCta: "Read the latest", secondaryCta: "Subscribe to updates", proof: "Original analysis designed to be useful in the next meeting.", stat: "Weekly", statLabel: "deep, practical articles for operators",
    features: [
      { title: "Why healthy growth starts with shared definitions", copy: "A practical framework for aligning finance, product, and customer teams around the same metrics." },
      { title: "Designing a better failed-payment journey", copy: "How recovery workflows can improve revenue without damaging customer trust." },
      { title: "From product usage to expansion signal", copy: "Turn behavioral data into a thoughtful, timely upgrade motion." }
    ]
  },
  about: {
    key: "about", variant: "about", eyebrow: "About Lunexa", title: "We believe operational software should feel calm, clear, and deeply useful.", subtitle: "Lunexa is built for teams that care about craft, customer outcomes, and sustainable growth.", primaryCta: "Meet the team", secondaryCta: "View open roles", proof: "A product company focused on thoughtful systems, not dashboard noise.", stat: "1", statLabel: "shared mission: make recurring revenue easier to operate",
    features: [
      { title: "Clarity over complexity", copy: "We reduce cognitive load and reveal the decisions that matter instead of adding more noise." },
      { title: "Craft is a business advantage", copy: "A refined interface improves speed, confidence, adoption, and the quality of every customer interaction." },
      { title: "Systems should improve over time", copy: "Our products are designed to become more useful as your data, workflows, and team mature." }
    ]
  },
  contact: {
    key: "contact", variant: "contact", eyebrow: "Contact our team", title: "Tell us what you are building and where your workflow is breaking.", subtitle: "We’ll help you evaluate the right plan, migration path, integrations, and rollout approach.", primaryCta: "Book a conversation", secondaryCta: "Contact support", proof: "Typical response time: under one business day.", stat: "24h", statLabel: "or less for a thoughtful response",
    features: [
      { title: "Sales", copy: "Discuss pricing, implementation, security, procurement, and enterprise requirements." },
      { title: "Support", copy: "Get help with your workspace, billing, integrations, data, or product configuration." },
      { title: "Partnerships", copy: "Explore technology, agency, consulting, and ecosystem opportunities." }
    ]
  }
};
