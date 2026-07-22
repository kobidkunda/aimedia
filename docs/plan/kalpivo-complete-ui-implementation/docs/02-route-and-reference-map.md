# 2. Route and UI Reference Map

## Frontend website

| Design | Reference image | Target application route | Implementation status |
|---|---|---|---|
| Homepage | `design/reference-ui/frontend/01-homepage.png` | `/` | Existing route; replace presentation after preview approval |
| Features | `02-features.png` | `/features` | Existing generic renderer; create dedicated Kalpivo layout |
| Product ads | `03-product-ads.png` | `/product-ads` | New public route; link to `/app/create/product-ad` |
| Models | `04-models.png` | `/models` | New public catalog route; do not expose admin configuration |
| Templates | `05-templates.png` | `/templates` | New public marketplace; customer version already exists at `/app/templates` |
| Tools | `06-tools.png` | `/tools` | New public tool directory; customer tool hub already exists |
| Pricing | `07-pricing.png` | `/pricing` | Existing route; bind plan data from billing configuration |
| Ecommerce | `08-ecommerce-solution.png` | `/solutions/ecommerce` | New solution route or expand current `/solutions` renderer |
| Customers | `09-customers-case-studies.png` | `/customers` | Existing route; use verified case studies only |
| Enterprise | `10-enterprise.png` | `/enterprise` | New route; bind only implemented security/compliance capabilities |

## User workspace

| Design | Reference image | Existing route |
|---|---|---|
| Workspace home | `user-dashboard/01-home.png` | `/app` |
| Create hub | `02-create-hub.png` | `/app/create` |
| Projects | `03-projects.png` | `/app/projects` |
| Assets | `04-assets.png` | `/app/assets` |
| Image Studio | `05-image-studio.png` | `/app/create/image` |
| Video Studio | `06-video-studio.png` | `/app/create/video` |
| Product Ad Builder | `07-product-ad-builder.png` | `/app/create/product-ad` |
| Templates | `08-templates.png` | `/app/templates` |
| Analytics | `09-analytics.png` | `/app/analytics` |
| Billing | `10-billing.png` | `/app/billing` |

## Admin workspace

| Design | Reference image | Existing route(s) |
|---|---|---|
| Admin overview | `admin-dashboard/01-overview.png` | `/admin` |
| Users | `02-users.png` | `/admin/users` |
| Workspaces | `03-workspaces.png` | `/admin/workspaces` |
| Providers | `04-providers.png` | `/admin/providers` |
| Models | `05-models.png` | `/admin/models` |
| Routing | `06-routing.png` | `/admin/routing` |
| Jobs and queues | `07-jobs-queues.png` | `/admin/jobs`, `/admin/queues`, `/admin/workers` |
| Billing and revenue | `08-billing-revenue.png` | `/admin/plans`, `/admin/subscriptions`, `/admin/payments`, `/admin/invoices`, `/admin/reconciliation` |
| Trust, moderation and support | `09-trust-moderation-support.png` | `/admin/moderation`, `/admin/appeals`, `/admin/support`, `/admin/abuse` |
| Infrastructure, security and audit | `10-infrastructure-security-audit.png` | `/admin/infrastructure`, `/admin/security`, `/admin/backups`, `/admin/audit-log`, `/admin/incidents` |

## Preview URLs included in the overlay

- `/design-preview/frontend/home`
- `/design-preview/frontend/features`
- `/design-preview/frontend/product-ads`
- `/design-preview/frontend/models`
- `/design-preview/frontend/templates`
- `/design-preview/frontend/tools`
- `/design-preview/frontend/pricing`
- `/design-preview/frontend/ecommerce`
- `/design-preview/frontend/customers`
- `/design-preview/frontend/enterprise`
- `/design-preview/user/home` through the corresponding 10 user keys
- `/design-preview/admin/overview` through the corresponding 10 admin keys

The preview routes intentionally use isolated demo data. They are a visual staging area, not a replacement for the production pages.
