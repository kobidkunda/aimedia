import TemplatePage from "@/components/template-page";
import type { PageConfig } from "@/lib/types";

const config: PageConfig = {
  "role": "Admin",
  "eyebrow": "Admin console / Security Compliance Access",
  "title": "Security Compliance Access",
  "icon": "\ud83d\udd10",
  "accent": "#ea580c",
  "description": "A responsive security compliance access workspace for monitoring activity, triaging exceptions, and completing high priority media platform workflows.",
  "nav": [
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
  ],
  "metrics": [
    {
      "label": "Active records",
      "value": "1684",
      "change": "+12.4% this week",
      "tone": "good"
    },
    {
      "label": "Pending review",
      "value": "30",
      "change": "Needs attention",
      "tone": "warn"
    },
    {
      "label": "Automation rate",
      "value": "82%",
      "change": "+4.1 pts",
      "tone": "good"
    },
    {
      "label": "SLA health",
      "value": "94%",
      "change": "On target",
      "tone": "neutral"
    }
  ],
  "actions": [
    {
      "label": "Create new",
      "href": "#",
      "variant": "primary"
    },
    {
      "label": "Export report",
      "href": "#",
      "variant": "secondary"
    }
  ],
  "panels": [
    {
      "title": "Priority workflow",
      "description": "Guide operators through the most common security compliance access decisions.",
      "items": [
        "Review flagged changes",
        "Approve safe updates",
        "Escalate policy exceptions"
      ],
      "cta": "Open workflow"
    },
    {
      "title": "Automation controls",
      "description": "Tune rules, notifications, and default routing without leaving the page.",
      "items": [
        "Rule confidence thresholds",
        "Webhook and email events",
        "Fallback ownership"
      ],
      "cta": "Manage automation"
    },
    {
      "title": "Insights",
      "description": "Summarize trends for stakeholders and operations teams.",
      "items": [
        "Usage and conversion signals",
        "Risk and incident indicators",
        "Capacity planning notes"
      ],
      "cta": "View insights"
    }
  ],
  "table": {
    "title": "Recent Security Compliance Access activity",
    "rows": [
      {
        "name": "Security Compliance Access batch A",
        "status": "Healthy",
        "detail": "Processed and synchronized",
        "value": "Now"
      },
      {
        "name": "Manual review queue",
        "status": "Review",
        "detail": "Awaiting operator decision",
        "value": "24 items"
      },
      {
        "name": "Policy check",
        "status": "Passed",
        "detail": "No blocking issues detected",
        "value": "99.9%"
      },
      {
        "name": "Scheduled job",
        "status": "Queued",
        "detail": "Next run prepared",
        "value": "15 min"
      }
    ]
  }
};

export default function Page() {
  return <TemplatePage config={config} />;
}
