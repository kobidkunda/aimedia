import TemplatePage from "@/components/template-page";
import type { PageConfig } from "@/lib/types";

const config: PageConfig = {
  "role": "User",
  "eyebrow": "User console / Account Settings Security",
  "title": "Account Settings Security",
  "icon": "\ud83d\udd10",
  "accent": "#2563eb",
  "description": "A responsive account settings security workspace for monitoring activity, triaging exceptions, and completing high priority media platform workflows.",
  "nav": [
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
  ],
  "metrics": [
    {
      "label": "Active records",
      "value": "1240",
      "change": "+12.4% this week",
      "tone": "good"
    },
    {
      "label": "Pending review",
      "value": "18",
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
      "value": "96%",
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
      "description": "Guide operators through the most common account settings security decisions.",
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
    "title": "Recent Account Settings Security activity",
    "rows": [
      {
        "name": "Account Settings Security batch A",
        "status": "Healthy",
        "detail": "Processed and synchronized",
        "value": "Now"
      },
      {
        "name": "Manual review queue",
        "status": "Review",
        "detail": "Awaiting operator decision",
        "value": "12 items"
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
