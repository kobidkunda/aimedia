import Link from "next/link";

const groups = [
  {
    "title": "Admin pages",
    "description": "Operational control center templates for platform teams.",
    "routes": [
      {
        "label": "Admin Overview",
        "href": "/admin/admin-overview"
      },
      {
        "label": "Analytics Growth",
        "href": "/admin/analytics-growth"
      },
      {
        "label": "API Usage Webhooks",
        "href": "/admin/api-usage-webhooks"
      },
      {
        "label": "Billing Credits",
        "href": "/admin/billing-credits"
      },
      {
        "label": "Invoices Payments",
        "href": "/admin/invoices-payments"
      },
      {
        "label": "Jobs Queues Workers",
        "href": "/admin/jobs-queues-workers"
      },
      {
        "label": "Moderation Safety",
        "href": "/admin/moderation-safety"
      },
      {
        "label": "Notifications Campaigns",
        "href": "/admin/notifications-campaigns"
      },
      {
        "label": "Projects Media Storage",
        "href": "/admin/projects-media-storage"
      },
      {
        "label": "Promotions Coupons Offers",
        "href": "/admin/promotions-coupons-offers"
      },
      {
        "label": "Providers Models",
        "href": "/admin/providers-models"
      },
      {
        "label": "Referrals Affiliates",
        "href": "/admin/referrals-affiliates"
      },
      {
        "label": "Security Compliance Access",
        "href": "/admin/security-compliance-access"
      },
      {
        "label": "Settings Infrastructure",
        "href": "/admin/settings-infrastructure"
      },
      {
        "label": "Subscriptions Plans",
        "href": "/admin/subscriptions-plans"
      },
      {
        "label": "Support Audit",
        "href": "/admin/support-audit"
      },
      {
        "label": "System Status Incidents",
        "href": "/admin/system-status-incidents"
      },
      {
        "label": "Templates CMS SEO",
        "href": "/admin/templates-cms-seo"
      },
      {
        "label": "Users Management",
        "href": "/admin/users-management"
      },
      {
        "label": "Workspaces Teams",
        "href": "/admin/workspaces-teams"
      }
    ]
  },
  {
    "title": "User pages",
    "description": "Customer workspace templates for creators and teams.",
    "routes": [
      {
        "label": "Account Settings Security",
        "href": "/user/account-settings-security"
      },
      {
        "label": "Ai Creation Studio",
        "href": "/user/ai-creation-studio"
      },
      {
        "label": "Billing Plans Credits",
        "href": "/user/billing-plans-credits"
      },
      {
        "label": "Explore Templates",
        "href": "/user/explore-templates"
      },
      {
        "label": "Help Center Support",
        "href": "/user/help-center-support"
      },
      {
        "label": "Job Queue",
        "href": "/user/job-queue"
      },
      {
        "label": "Projects Assets",
        "href": "/user/projects-assets"
      },
      {
        "label": "Team Workspace",
        "href": "/user/team-workspace"
      },
      {
        "label": "User Analytics Performance",
        "href": "/user/user-analytics-performance"
      },
      {
        "label": "User Dashboard",
        "href": "/user/user-dashboard"
      }
    ]
  }
];

export default function Home() {
  return (
    <main className="home">
      <section className="home-hero">
        <p className="eyebrow">Admin pages and user pages</p>
        <h1>ISS media platform UI templates</h1>
        <p>Browse the responsive reference pages for administrators and end users. Each route uses the shared template shell with page-specific content kept inside its route folder.</p>
      </section>
      {groups.map((group) => (
        <section key={group.title}>
          <h2>{group.title}</h2>
          <p>{group.description}</p>
          <div className="route-grid">
            {group.routes.map((route) => (
              <Link className="route-card" href={route.href} key={route.href}>
                <small>{group.title}</small>
                <h2>{route.label}</h2>
                <span>Open template →</span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
