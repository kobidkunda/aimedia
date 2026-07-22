import { EmptyState } from '@iss/ui';

export default function MaintenancePage() {
  return (
    <main className="system-state" data-analytics-id="maintenance-page">
      <EmptyState
        title="Maintenance in progress"
        description="Generation and media workers may be paused while lightweight pages stay available."
        variant="permission"
      />
    </main>
  );
}
