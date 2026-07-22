// Next.js 15 supports Web Workers via `new Worker(new URL(...))`. The
// Vite-style `?worker` suffix is not parsed by webpack/turbopack and was
// only ever useful for the dev server. Keep this ambient declaration
// for any legacy `?worker` references but always prefer the URL form.
declare module '*?worker' {
  const WorkerConstructor: { new (): Worker };
  export default WorkerConstructor;
}
