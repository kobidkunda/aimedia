# Invoices & Payments

- Route: `/admin/invoices-payments`
- Code: `page.tsx`
- Visual specification: `reference.png`
- Shared shell/components: `src/components/template-page.tsx`

## Purpose
Manage invoices, payment attempts, refunds, tax and payouts.

## Main modules
- Invoice Register: Customer, plan, dates, method, amount and status
- Invoice Detail: Billing address, tax, attempts and actions
- Tax by Region: Collected tax distribution
- Gateway Health: Availability and payment success
- Payout Timeline: Completed and pending settlements
