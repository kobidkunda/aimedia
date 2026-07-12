# Moderation & Safety

- Route: `/admin/moderation-safety`
- Code: `page.tsx`
- Visual specification: `reference.png`
- Shared shell/components: `src/components/template-page.tsx`

## Purpose
Review flagged prompts, uploads, generated outputs and appeals.

## Main modules
- Moderation Queue: Media, categories, confidence and decision
- Review Workspace: Prompt, rule matches and enforcement actions
- Moderation Volume: Flagged requests and resolution rate
- Safety Policies: Rules, blocklists, allowlists and actions
- Case History: Evidence and decisions for selected case
