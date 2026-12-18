import { useId, useState, type ComponentProps, type ReactNode } from 'react';
import {
  envChip,
  envChipLabel,
  environmentOrder,
  environments,
  envStripe,
  envSummary,
  envSwitcher,
  type EnvChipSize,
  type Environment,
  type Status,
} from '@frankframework/ui-styles';
import { StatusBadge } from '../status/StatusBadge.js';

export type { EnvChipSize, Environment };
/** The environments (`dev`, `test`, `acc`, `prod`) with their short and full names, and their DTAP order. */
export { environmentOrder, environments };

export interface EnvChipProps {
  environment: Environment;
  /** Default: `sm`. */
  size?: EnvChipSize;
  className?: string;
}

/**
 * Which environment something is about. Spec: design-system/components/env-chip.md
 * Screen readers hear the full name ("Acceptance"); the short label and the dot are for the eye.
 *
 * ```tsx
 * <EnvChip environment="acc" />
 * ```
 */
export function EnvChip({ environment, size, className }: EnvChipProps) {
  const styles = envChip({ environment, size });
  return (
    <span className={styles.root({ class: className })}>
      <span className={styles.dot()} aria-hidden="true" />
      <span className={styles.label()} aria-hidden="true">
        {envChipLabel(environment)}
      </span>
      <span className="sr-only">{environments[environment].name}</span>
    </span>
  );
}

export interface EnvStripeProps {
  environment: Environment;
  className?: string;
}

/**
 * The bar along the top of the app, in the colour of the environment; for Production a solid black
 * bar. Decoration: show the environment's name elsewhere too. Spec: design-system/components/env-stripe.md
 */
export function EnvStripe({ environment, className }: EnvStripeProps) {
  return <span className={envStripe({ environment, class: className })} aria-hidden="true" />;
}

export interface EnvSwitcherProps {
  /** The selected environment (controlled). */
  value?: Environment;
  defaultValue?: Environment;
  onChange?: (environment: Environment) => void;
  /** The environments to choose from. Default: all four, in DTAP order. */
  environments?: Environment[];
  /** Name of the group. Default: "Environment". */
  label?: string;
  className?: string;
}

/**
 * Switch between environments. A radio group: arrow keys move the selection.
 * Spec: design-system/components/env-switcher.md
 *
 * ```tsx
 * <EnvSwitcher value={environment} onChange={setEnvironment} />
 * ```
 */
export function EnvSwitcher({
  value,
  defaultValue,
  onChange,
  environments: shown = environmentOrder,
  label = 'Environment',
  className,
}: EnvSwitcherProps) {
  const name = useId();
  const [ownValue, setOwnValue] = useState(defaultValue);
  const current = value ?? ownValue;
  return (
    <div role="radiogroup" aria-label={label} className={envSwitcher().root({ class: className })}>
      {shown.map((environment) => {
        const styles = envSwitcher({ environment });
        return (
          <label key={environment} className={styles.segment()}>
            <input
              type="radio"
              className={styles.input()}
              name={name}
              value={environment}
              checked={environment === current}
              onChange={() => {
                setOwnValue(environment);
                onChange?.(environment);
              }}
            />
            <span className={styles.dot()} aria-hidden="true" />
            {environments[environment].short}
          </label>
        );
      })}
    </div>
  );
}

export interface EnvSummaryProps extends ComponentProps<'a'> {
  environment: Environment;
  status: Status;
  /** EnvVersion elements. */
  children?: ReactNode;
}

/**
 * An environment at a glance: its name, status and versions. With `href` it is a link to it.
 * Spec: design-system/components/env-summary.md
 *
 * ```tsx
 * <EnvSummary href="/test" environment="test" status="healthy">
 *   <EnvVersion label="Configuration">1.1.0</EnvVersion>
 *   <EnvVersion label="Framework">10.3</EnvVersion>
 * </EnvSummary>
 * ```
 */
export function EnvSummary({ environment, status, href, className, children, ...props }: EnvSummaryProps) {
  const styles = envSummary({ link: href !== undefined });
  const content = (
    <>
      <div className={styles.head()}>
        <h3 className={styles.name()}>{environments[environment].name}</h3>
        <StatusBadge status={status} />
      </div>
      <dl className={styles.versions()}>{children}</dl>
    </>
  );
  return href !== undefined ? (
    <a href={href} className={styles.root({ class: className })} {...props}>
      {content}
    </a>
  ) : (
    <div className={styles.root({ class: className })}>{content}</div>
  );
}

export interface EnvVersionProps {
  /** The key, like "Framework". */
  label: string;
  /** The version. */
  children?: ReactNode;
}

/** A version in an env summary. */
export function EnvVersion({ label, children }: EnvVersionProps) {
  const styles = envSummary();
  return (
    <div className={styles.version()}>
      <dt className={styles.key()}>{label}</dt>
      <dd className={styles.value()}>{children}</dd>
    </div>
  );
}
