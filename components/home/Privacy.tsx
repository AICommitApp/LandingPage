import { useState, type CSSProperties } from 'react';
import { Heading } from './Heading';
import styles from './home.module.css';

const VIEWS = [
  { id: 'ide', label: 'Your IDE' },
  { id: 'provider', label: 'Your provider' },
  { id: 'aicommit', label: 'AICommit' },
  { id: 'off', label: 'AICommit, telemetry off' },
] as const;

type View = (typeof VIEWS)[number]['id'];

const FIELDS: readonly { name: string; value: string; code?: boolean; seenBy: readonly View[] }[] = [
  { name: 'Staged diff', value: 'return Eof.Recoverable(buffer)', code: true, seenBy: ['ide', 'provider'] },
  { name: 'Prompt', value: 'Conventional Commit (English)', seenBy: ['ide', 'provider'] },
  { name: 'Commit message', value: 'fix(provider): handle truncated SSE streams', code: true, seenBy: ['ide', 'provider'] },
  { name: 'API key', value: 'The one you added', seenBy: ['ide', 'provider'] },
  { name: 'Endpoint', value: 'api.openai.com', code: true, seenBy: ['ide', 'provider'] },
  { name: 'IDE and plugin version', value: 'IntelliJ IDEA, AICommit 3.10.0', seenBy: ['ide', 'aicommit'] },
  { name: 'Provider name', value: 'OpenAI', seenBy: ['ide', 'provider', 'aicommit'] },
  { name: 'Result or error category', value: 'Generated', seenBy: ['ide', 'aicommit'] },
];

export const Privacy = () => {
  const [view, setView] = useState<View>('aicommit');

  return (
    <section id="privacy" className={`${styles.section} ${styles.dark}`}>
      <div className={styles.container}>
        <Heading large>What leaves your IDE, and where it goes</Heading>

        <div className={styles.privacy}>
          <fieldset className={styles.views}>
            <legend>What each side can see</legend>
            <div className={styles.viewOptions}>
              {VIEWS.map((option) => (
                <label key={option.id} className={styles.view}>
                  <input
                    type="radio"
                    name="privacy-view"
                    value={option.id}
                    checked={view === option.id}
                    onChange={() => setView(option.id)}
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <dl>
            {FIELDS.map((field, index) => {
              const seen = field.seenBy.includes(view);
              return (
                <div key={field.name} className={styles.field} style={{ '--i': index } as CSSProperties}>
                  <dt>{field.name}</dt>
                  <dd data-hidden={!seen || undefined}>
                    <span className={field.code ? styles.mono : undefined} aria-hidden={!seen || undefined}>
                      {field.value}
                    </span>
                    {!seen && <span className="sr-only">Not visible</span>}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>

        <div className={styles.privacyNotes}>
          <div>
            <h3>To your provider</h3>
            <p>
              When you generate a message, the staged changes and your prompt instructions go to the endpoint
              you configured.
            </p>
          </div>
          <div>
            <h3>To us, unless you turn it off</h3>
            <p>
              Anonymous reliability data: basic IDE and plugin information, the provider, whether generation
              worked, and the error category. The switch is in Settings, under AI Commit, About.
            </p>
          </div>
          <div>
            <h3>Never to us</h3>
            <p>Your code, diffs, commit messages, prompts, API keys and provider endpoints.</p>
          </div>
        </div>
        <p className={styles.privacyLocal}>
          With Ollama on localhost, the diff stays on your machine. If you point Ollama at a remote host, the
          diff goes to that host.
        </p>
      </div>
    </section>
  );
};
