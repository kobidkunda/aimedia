export function KalpivoWordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className={compact ? 'kv2-wordmark kv2-wordmark--compact' : 'kv2-wordmark'} aria-label="Kalpivo">
      Kalpivo<span aria-hidden="true">✦</span>
    </span>
  );
}
