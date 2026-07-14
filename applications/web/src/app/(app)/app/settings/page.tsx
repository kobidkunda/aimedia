import { Field, Input, Select } from '@iss/ui';
import { requirePageUser } from '@/lib/page-auth';

export const dynamic = 'force-dynamic';

const SECTIONS = [
  { id: 'profile', label: 'Profile' },
  { id: 'account', label: 'Account' },
  { id: 'brand', label: 'Brand preferences' },
  { id: 'security', label: 'Security' },
  { id: 'sessions', label: 'Sessions' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'connected', label: 'Connected apps' },
  { id: 'api', label: 'API' },
  { id: 'privacy', label: 'Privacy & data' },
] as const;

export default async function SettingsPage() {
  const user = await requirePageUser('/app');
  return (
    <div className="libraryPage" data-analytics-id="page-settings">
      <header className="libraryPage__head">
        <div>
          <span className="ui-eyebrow">Settings</span>
          <h1 className="ui-display-md">Account settings</h1>
          <p className="ui-muted">Profile, security, brand defaults, API keys, and data export.</p>
        </div>
      </header>

      <nav aria-label="Settings sections" className="settingsNav">
        {SECTIONS.map((s) => (
          <a key={s.id} href={`#${s.id}`} className="settingsNav__item">
            {s.label}
          </a>
        ))}
      </nav>

      <section id="profile" className="ui-card">
        <h2 className="ui-title">Profile</h2>
        <p className="ui-muted">Your name, photo, and contact information.</p>
        <div className="authForm">
          <Field id="name" label="Display name">
            <Input id="name" name="name" defaultValue={user.name ?? ''} />
          </Field>
          <Field id="email" label="Email address">
            <Input id="email" name="email" type="email" defaultValue={user.email} />
          </Field>
          <button type="button" className="ui-btn ui-btn--primary ui-btn--md">Save profile</button>
        </div>
      </section>

      <section id="brand" className="ui-card">
        <h2 className="ui-title">Brand preferences</h2>
        <p className="ui-muted">Defaults used when you do not pick a brand kit.</p>
        <div className="authForm">
          <Field id="voice" label="Default voice">
            <Select id="voice" defaultValue="calm">
              <option value="calm">Calm, premium, operator-grade</option>
              <option value="playful">Playful, energetic, social-first</option>
              <option value="editorial">Editorial, considered, long-form</option>
            </Select>
          </Field>
          <Field id="aspect" label="Default aspect ratio">
            <Select id="aspect" defaultValue="16:9">
              <option value="16:9">16:9 Widescreen</option>
              <option value="9:16">9:16 Vertical</option>
              <option value="1:1">1:1 Square</option>
            </Select>
          </Field>
        </div>
      </section>

      <section id="security" className="ui-card">
        <h2 className="ui-title">Security</h2>
        <p className="ui-muted">Password, two-factor, recovery codes, and trusted devices.</p>
        <div className="authForm">
          <button type="button" className="ui-btn ui-btn--secondary ui-btn--md">Change password</button>
          <button type="button" className="ui-btn ui-btn--secondary ui-btn--md">Set up two-factor</button>
          <button type="button" className="ui-btn ui-btn--secondary ui-btn--md">Download recovery codes</button>
        </div>
      </section>

      <section id="api" className="ui-card">
        <h2 className="ui-title">API</h2>
        <p className="ui-muted">Scoped API keys for programmatic access. Rotate at any time.</p>
        <button type="button" className="ui-btn ui-btn--primary ui-btn--md">Create API key</button>
      </section>
    </div>
  );
}
