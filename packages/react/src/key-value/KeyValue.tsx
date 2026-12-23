import type { ComponentProps, ReactNode } from 'react';
import { keyValueList } from '@frankframework/ui-styles/internal';
import type { NativeProps } from '../native-props.js';

/**
 * Facts about one thing, one per row. Spec: design-system/components/key-value-list.md
 *
 * ```tsx
 * <KeyValueList>
 *   <KeyValue label="Framework">10.3 <Tag tone="success">Latest</Tag></KeyValue>
 *   <KeyValue label="Serial number" mono>5E6D546932FB5EB3D3D8</KeyValue>
 * </KeyValueList>
 * ```
 */
export function KeyValueList({ className, ...props }: ComponentProps<'dl'>) {
  return <dl className={keyValueList().root({ class: className })} {...props} />;
}

export interface KeyValueProps extends NativeProps<'div'> {
  /** The key. */
  label: string;
  /** For codes, serial numbers and hashes. */
  mono?: boolean;
  /** The value. */
  children?: ReactNode;
}

/** One row of a key-value list. */
export function KeyValue({ label, mono, className, children, ...props }: KeyValueProps) {
  const styles = keyValueList({ mono });
  return (
    <div className={styles.row({ class: className })} {...props}>
      <dt className={styles.key()}>{label}</dt>
      <dd className={styles.value()}>{children}</dd>
    </div>
  );
}
