'use client';

import { useId, useState, type ReactNode } from 'react';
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
} from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import type { NativeProps } from '../native-props.js';
import { StatusBadge } from '../status/StatusBadge.js';

export type { EnvChipSize, Environment };
/** The environments (`dev`, `test`, `acc`, `prod`) with their short and full names, and their DTAP order. */
export { environmentOrder, environments };

export interface EnvChipProps extends NativeProps<'span'> {
  environment: Environment;
  /** Default: `sm`. */
  size?: EnvChipSize;
}

/**
 * Which environment something is about. Spec: design-system/components/env-chip.md
 * Screen readers hear the full name ("Acceptance"); the short label and the dot are for the eye.
 *
 * ```tsx
 * <EnvChip environment="acc" />
 * ```
 */
export function EnvChip({ environment, size, className, ...props }: EnvChipProps) {
  const messages = useMessages();
  const styles = envChip({ environment, size });
  return (
    <span className={styles.root({ class: className })} {...props}>
      <span className={styles.dot()} aria-hidden="true" />
      <span className={styles.label()} aria-hidden="true">
        {envChipLabel(environment, messages)}
      </span>
      <span className="sr-only">{messages.environments[environment]}</span>
    </span>
  );
}

export interface EnvStripeProps extends NativeProps<'span'> {
  environment: Environment;
}

/**
 * The bar along the top of the app, in the colour of the environment; for Production a solid black
 * bar. Decoration: show the environment's name elsewhere too. Spec: design-system/components/env-stripe.md
 */
export function EnvStripe({ environment, className, ...props }: EnvStripeProps) {
  return <span className={envStripe({ environment, class: className })} aria-hidden="true" {...props} />;
}

export interface EnvSwitcherProps extends NativeProps<'div', 'onChange' | 'defaultValue'> {
  /** The selected environment (controlled). */
  value?: Environment;
  defaultValue?: Environment;
  onChange?: (environment: Environment) => void;
  /** The environments to choose from. Default: all four, in DTAP order. */
  environments?: Environment[];
  /** Name of the group. Default: "Environment". */
  label?: string;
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
  label,
  className,
  ...props
}: EnvSwitcherProps) {
  const messages = useMessages();
  const name = useId();
  const [ownValue, setOwnValue] = useState(defaultValue);
  const current = value ?? ownValue;
  return (
    <div
      role="radiogroup"
      aria-label={label ?? messages.environment}
      className={envSwitcher().root({ class: className })}
      {...props}
    >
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
            {messages.environmentsShort[environment]}
          </label>
        );
      })}
    </div>
  );
}

export interface EnvSummaryProps extends NativeProps<'a'> {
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
export function EnvSummary({ environment, status, href, className, children, ref, ...props }: EnvSummaryProps) {
  const messages = useMessages();
  const styles = envSummary({ link: href !== undefined });
  const content = (
    <>
      <div className={styles.head()}>
        <h3 className={styles.name()}>{messages.environments[environment]}</h3>
        <StatusBadge status={status} />
      </div>
      <dl className={styles.versions()}>{children}</dl>
    </>
  );
  return href !== undefined ? (
    <a ref={ref} href={href} className={styles.root({ class: className })} {...props}>
      {content}
    </a>
  ) : (
    // Without a link the same attributes go to a div; both are plain HTML elements.
    <div className={styles.root({ class: className })} {...(props as NativeProps<'div'>)}>
      {content}
    </div>
  );
}

export interface EnvVersionProps extends NativeProps<'div'> {
  /** The key, like "Framework". */
  label: string;
  /** The version. */
  children?: ReactNode;
}

/** A version in an env summary. */
export function EnvVersion({ label, className, children, ...props }: EnvVersionProps) {
  const styles = envSummary();
  return (
    <div className={styles.version({ class: className })} {...props}>
      <dt className={styles.key()}>{label}</dt>
      <dd className={styles.value()}>{children}</dd>
    </div>
  );
}
