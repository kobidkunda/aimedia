import { Skeleton } from '@iss/ui';

export default function Loading() {
  return (
    <main className="system-state" aria-busy="true" aria-label="Loading page">
      <Skeleton width="160px" />
      <Skeleton width="60%" height="32px" />
      <Skeleton variant="rect" height="220px" />
    </main>
  );
}
