import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { LINE_SOURCES, SAMPLE_CHANGES, DIFF_STRIPS, TEMPLATES } from './data';
import { Heading } from './Heading';
import styles from './home.module.css';

const MESSAGES = SAMPLE_CHANGES[0].messages.map((message) => message.split('\n').filter(Boolean));

export const Formats = () => {
  const [active, setActive] = useState(0);
  /** Which message line is pointed at, to light up the changes it describes. */
  const [line, setLine] = useState<number | null>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const sources = line === null ? null : LINE_SOURCES[active][line];

  const select = (index: number) => {
    setActive(index);
    setLine(null);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const last = TEMPLATES.length - 1;
    const next = {
      ArrowDown: active === last ? 0 : active + 1,
      ArrowRight: active === last ? 0 : active + 1,
      ArrowUp: active === 0 ? last : active - 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
    tabs.current[next]?.focus();
  };

  return (
    // Inner pages link to /#features.
    <section id="features" className={styles.section}>
      <div className={styles.container}>
        <div className={styles.split}>
          <Heading>One diff, three formats</Heading>
          <p>
            These are the built-in prompt templates, applied to the Kotlin change above. Use one as it is,
            or write a prompt with your team&apos;s own rules.
          </p>
        </div>

        <div className={styles.formats}>
          <div role="tablist" aria-label="Prompt templates" aria-orientation="vertical" className={styles.formatTabs}>
            {TEMPLATES.map((template, index) => (
              <button
                key={template.name}
                ref={(el) => {
                  tabs.current[index] = el;
                }}
                type="button"
                role="tab"
                id={`format-tab-${index}`}
                aria-controls={`format-panel-${index}`}
                aria-selected={index === active}
                tabIndex={index === active ? 0 : -1}
                className={styles.formatTab}
                onClick={() => select(index)}
                onKeyDown={onKeyDown}
              >
                <span className={styles.formatName}>{template.name}</span>
                <span className={styles.formatSummary}>{template.summary}</span>
              </button>
            ))}
          </div>

          <div className={styles.formatStage}>
            <ul className={styles.formatStrips} aria-label="The change">
              {DIFF_STRIPS.map((strip) => (
                <li
                  key={strip.text}
                  className={styles.formatStrip}
                  data-kind={strip.kind}
                  data-off={(sources && !sources.includes(strip.bullet)) || undefined}
                >
                  <span>{strip.kind === 'add' ? '+' : '−'}</span>
                  {strip.text}
                </li>
              ))}
            </ul>
            <div className={styles.formatPanels} onPointerLeave={() => setLine(null)}>
              {MESSAGES.map((message, index) => (
                <div
                  key={TEMPLATES[index].name}
                  role="tabpanel"
                  id={`format-panel-${index}`}
                  aria-labelledby={`format-tab-${index}`}
                  lang={TEMPLATES[index].lang}
                  className={styles.formatPanel}
                  data-active={index === active || undefined}
                >
                  {message.map((text, i) => (
                    <p
                      key={text}
                      className={styles.formatLine}
                      data-on={(index === active && line === i) || undefined}
                      style={{ '--i': i } as CSSProperties}
                      onPointerEnter={() => setLine(i)}
                    >
                      {text}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
