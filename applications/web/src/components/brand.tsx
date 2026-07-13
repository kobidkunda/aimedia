export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="brand" aria-label="Lunexa">
      <span className="brandMark" aria-hidden="true"><i /><i /><i /></span>
      {!compact && <span className="brandWord">Lunexa</span>}
    </div>
  );
}
