'use client';

import '@iss/ui/styles';
import './styles.css';

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en" data-theme="dark">
      <body>
        <main className="system-state" role="alert">
          <h1>Kalpivo could not start this view</h1>
          <p>Refresh the app shell. Internal details are kept out of the browser and recorded in structured logs.</p>
          <button className="button primary" type="button" onClick={reset}>Reload view</button>
        </main>
      </body>
    </html>
  );
}
