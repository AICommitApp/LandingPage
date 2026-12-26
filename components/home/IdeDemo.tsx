import { useEffect, useReducer, type CSSProperties } from 'react';
import { PROVIDERS, SAMPLE_CHANGES, TEMPLATES, splitMessage } from './data';
import styles from './home.module.css';

// OpenAI-compatible endpoints have no icon or default model to show here.
const DEMO_PROVIDERS = PROVIDERS.filter((provider) => provider.Icon);
const demoModel = (index: number) => {
  const provider = DEMO_PROVIDERS[index];
  if (provider.modelIsId) return provider.model;
  return provider.name === 'Ollama' ? 'your local model' : 'your deployment';
};

const PREPARE_MS = 650;
const WRITE_MS = 32;
const CHARS_PER_TICK = 4;

type Phase = 'idle' | 'preparing' | 'writing' | 'done';
type State = {
  change: number;
  provider: number;
  template: number;
  phase: Phase;
  shown: number;
  open: 'providers' | 'prompts' | null;
  inserted: string;
  /** Counts generations, so a restart also restarts the timers. */
  run: number;
};
type Choice = { change: number; provider: number; template: number };
type Action =
  | { type: 'generate'; pick?: Partial<Choice>; instant: boolean }
  | { type: 'write' }
  | { type: 'finish' }
  | { type: 'stop' }
  | { type: 'insert' }
  | { type: 'toggle'; menu: 'providers' | 'prompts' };

const messageOf = (state: Choice) => SAMPLE_CHANGES[state.change].messages[state.template];

const initial: State = {
  change: 0,
  provider: 0,
  template: 0,
  phase: 'done',
  shown: 0,
  open: null,
  inserted: '',
  run: 0,
};

const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case 'generate':
      return {
        ...state,
        ...action.pick,
        inserted: action.pick?.change === undefined ? state.inserted : '',
        phase: action.instant ? 'done' : 'preparing',
        shown: 0,
        open: null,
        run: state.run + 1,
      };
    case 'write': {
      const shown = state.shown + CHARS_PER_TICK;
      return shown >= messageOf(state).length
        ? { ...state, phase: 'done' }
        : { ...state, phase: 'writing', shown };
    }
    case 'finish':
      return { ...state, phase: 'done' };
    case 'stop':
      return { ...state, phase: 'idle', shown: 0 };
    case 'insert':
      return { ...state, inserted: messageOf(state), open: null };
    case 'toggle':
      return { ...state, open: state.open === action.menu ? null : action.menu };
  }
};

const STATUS: Record<Phase, [title: string, detail: string]> = {
  idle: ['Ready to generate', 'From staged changes.'],
  preparing: ['Preparing request', 'Assembling the prompt'],
  writing: ['Writing response', 'Streaming the message'],
  done: ['Generated', 'Review it, then insert.'],
};

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)');

const Chevron = ({ up = false }: { up?: boolean }) => (
  <svg viewBox="0 0 12 12" width="12" height="12" className={styles.chevron} data-up={up || undefined} aria-hidden="true">
    <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

/** A working copy of the plugin's tool window, with sample messages. */
export const IdeDemo = () => {
  const [state, dispatch] = useReducer(reducer, initial);
  const { phase, run } = state;
  const running = phase === 'preparing' || phase === 'writing';

  useEffect(() => {
    if (!running) return;
    const query = reducedMotion();
    const onChange = () => {
      if (query.matches) dispatch({ type: 'finish' });
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, [running]);

  useEffect(() => {
    if (phase !== 'preparing') return;
    const wait = setTimeout(() => dispatch({ type: 'write' }), PREPARE_MS);
    return () => clearTimeout(wait);
  }, [phase, run]);

  useEffect(() => {
    if (phase !== 'writing') return;
    const tick = setInterval(() => dispatch({ type: 'write' }), WRITE_MS);
    return () => clearInterval(tick);
  }, [phase, run]);

  const generate = (pick?: Partial<Choice>) =>
    dispatch({ type: 'generate', pick, instant: reducedMotion().matches });

  const change = SAMPLE_CHANGES[state.change];
  const provider = DEMO_PROVIDERS[state.provider];
  const full = messageOf(state);
  const done = phase === 'done';
  const { subject, body } = splitMessage(done ? full : full.slice(0, state.shown));
  const inserted = done && state.inserted === full;
  const [status, detail] = inserted ? ['Inserted', 'You can commit now.'] : STATUS[phase];
  const ProviderIcon = provider.Icon;

  return (
    <>
      <div className={styles.samples}>
        <span id="sample-label" className={styles.samplesLabel}>
          Try it on a change
        </span>
        <div role="group" aria-labelledby="sample-label" className={styles.sampleButtons}>
          {SAMPLE_CHANGES.map((item, index) => (
            <button
              key={item.label}
              type="button"
              className={styles.sample}
              aria-pressed={index === state.change}
              onClick={() => generate({ change: index })}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.ideWrap}>
        <div className={styles.ide}>
          <div className={styles.ideDiff}>
            <div className={styles.ideFiles}>
              <span className={styles.strong}>Staged</span>
              {change.files.map((file) => (
                <span key={file} className={styles.ideFile}>
                  {file}
                </span>
              ))}
            </div>
            <div className={styles.ideDiffScroll} tabIndex={0} role="region" aria-label="Staged diff">
              <div key={`${state.change}-${run}`} className={styles.ideLines} data-reading={phase === 'preparing' || undefined}>
                {change.diff.map((line, index) => (
                  <div
                    key={index}
                    className={styles.ideLine}
                    data-kind={line.kind}
                    style={{ '--i': index } as CSSProperties}
                  >
                    <span className={styles.ideSign}>
                      {line.kind === 'add' ? '+' : line.kind === 'remove' ? '−' : ' '}
                    </span>
                    <span>{line.text || ' '}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className={styles.ideCommit}>
            <div className={styles.ideCommitHead}>
              <span className={styles.strong}>Commit message</span>
              <span className={styles.dim} aria-live="polite">
                {state.inserted ? 'Inserted' : 'Empty'}
              </span>
            </div>
            <div className={styles.ideField} data-filled={Boolean(state.inserted) || undefined}>
              <span key={state.inserted} className={styles.ideFieldText}>
                {state.inserted || 'Insert the message to put it here.'}
              </span>
            </div>
          </div>

          <div className={styles.idePanel}>
            <div className={styles.ideBar}>
              <button
                type="button"
                className={styles.ideProvider}
                aria-expanded={state.open === 'providers'}
                onClick={() => dispatch({ type: 'toggle', menu: 'providers' })}
              >
                {ProviderIcon && <ProviderIcon size={18} aria-hidden="true" />}
                <span className={styles.strong}>{provider.name}</span>
                <span className={styles.ideModel}>{demoModel(state.provider)}</span>
                <Chevron up={state.open === 'providers'} />
              </button>
              <span className={styles.ideStatus}>
                <span className={styles.ideDot} aria-hidden="true" />
                {provider.name === 'Ollama' ? 'Local' : 'Key configured'}
              </span>
            </div>
            <div className={styles.ideProgress} data-on={running || undefined} aria-hidden="true" />

            {state.open === 'providers' && (
              <div className={styles.idePopup}>
                {DEMO_PROVIDERS.map((item, index) => (
                  <button
                    key={item.name}
                    type="button"
                    className={styles.ideOption}
                    aria-pressed={index === state.provider}
                    onClick={() => generate({ provider: index })}
                  >
                    {item.Icon && <item.Icon size={18} aria-hidden="true" />}
                    <span>{item.name}</span>
                    <span className={styles.ideOptionModel}>{demoModel(index)}</span>
                  </button>
                ))}
              </div>
            )}

            <div className={styles.ideResult}>
              {phase === 'idle' && (
                <div className={styles.ideEmpty}>
                  <p className={styles.strong}>Your commit message appears here</p>
                  <p>Generate it from the staged changes.</p>
                </div>
              )}
              {(done || phase === 'writing') && (
                <>
                  <div className={styles.ideSubject}>{subject}</div>
                  <div className={styles.ideBody}>
                    {body}
                    {phase === 'writing' && <span className={styles.caret} aria-hidden="true" />}
                  </div>
                  {done && <span className={styles.ideCount}>Subject {subject.length}/72</span>}
                </>
              )}
            </div>

            <div className={styles.ideDrawer}>
              <button
                type="button"
                className={styles.ideDrawerToggle}
                aria-expanded={state.open === 'prompts'}
                onClick={() => dispatch({ type: 'toggle', menu: 'prompts' })}
              >
                <Chevron up={state.open !== 'prompts'} />
                <span className={styles.strong}>Prompt</span>
                <span className={styles.ideDrawerName}>{TEMPLATES[state.template].menuName}</span>
              </button>
              {state.open === 'prompts' && (
                <div className={styles.ideDrawerList}>
                  {TEMPLATES.map((template, index) => (
                    <button
                      key={template.name}
                      type="button"
                      className={styles.ideOption}
                      aria-pressed={index === state.template}
                      onClick={() => generate({ template: index })}
                    >
                      {template.menuName}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className={styles.ideActions}>
              <div aria-live="polite" className={styles.ideState}>
                <div className={styles.strong}>{status}</div>
                <div className={styles.ideStateDetail}>{detail}</div>
              </div>
              <div className={styles.ideButtons}>
                {running && (
                  <button type="button" className={styles.ideSecondary} onClick={() => dispatch({ type: 'stop' })}>
                    Stop
                  </button>
                )}
                {phase === 'idle' && (
                  <button type="button" className={styles.idePrimary} onClick={() => generate()}>
                    Generate
                  </button>
                )}
                {done && (
                  <>
                    <button type="button" className={styles.ideSecondary} onClick={() => generate()}>
                      Regenerate
                    </button>
                    <button type="button" className={styles.idePrimary} onClick={() => dispatch({ type: 'insert' })}>
                      Insert message
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className={styles.ideNote}>
        A working copy of the 3.8 tool window with sample messages. In your IDE, the provider you choose
        writes them.
      </p>
    </>
  );
};
