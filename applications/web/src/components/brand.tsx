export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="brand" aria-label="ISS">
      <span className="brandMark" aria-hidden="true"><i /><i /><i /></span>
      {!compact && <span className="brandWord">ISS</span>}
    </div>
  );
}
