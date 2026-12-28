'use client';

import { Children, Fragment, isValidElement, useId, type ComponentProps, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Check, ChevronRight, X } from 'lucide-react';
import {
  checkMark,
  checkMarkValue,
  nextSortDirection,
  table,
  type SortDirection,
  type TableCellKind,
} from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import type { NativeProps } from '../native-props.js';
import { useControlled } from '../use-controlled.js';

export type { SortDirection, TableCellKind };

export interface TableProps extends ComponentProps<'table'> {
  /** Lower rows, for long lists. */
  dense?: boolean;
}

/**
 * A table built from native elements. Spec: design-system/components/table-row.md and table-cell.md
 *
 * ```tsx
 * <Table>
 *   <thead>
 *     <TableHeaderRow expandable>
 *       <TableHeaderCell sort={nameSort} onSortChange={setNameSort}>Name</TableHeaderCell>
 *       <TableHeaderCell>Test</TableHeaderCell>
 *     </TableHeaderRow>
 *   </thead>
 *   <tbody>
 *     {secrets.map((secret) => (
 *       <TableRow key={secret.name} details={<Values secret={secret} />} expandLabel={`Values of ${secret.name}`}>
 *         <TableCell kind="strong">{secret.name}</TableCell>
 *         <TableCell><CheckMark value={secret.test} /></TableCell>
 *       </TableRow>
 *     ))}
 *   </tbody>
 * </Table>
 * ```
 */
export function Table({ dense, className, ...props }: TableProps) {
  return <table {...props} className={table({ dense }).root({ class: className })} />;
}

/** A rounded frame around a table that is not in a card; scrolls sideways when the table is wide. */
export function TableContainer({ className, ...props }: ComponentProps<'div'>) {
  return <div {...props} className={table().container({ class: className })} />;
}

export interface TableHeaderRowProps extends ComponentProps<'tr'> {
  /** The rows have details: keeps the column for their button. */
  expandable?: boolean;
}

/** The header row. */
export function TableHeaderRow({ expandable, className, children, ...props }: TableHeaderRowProps) {
  const styles = table();
  return (
    <tr {...props} className={styles.headerRow({ class: className })}>
      {expandable && <td className={styles.expandCell()} />}
      {children}
    </tr>
  );
}

export interface TableHeaderCellProps extends ComponentProps<'th'> {
  /** Makes the column sortable. `none`: sortable, not sorted. */
  sort?: SortDirection;
  /** Called with the new direction: ascending first, then back and forth. The app sorts the rows. */
  onSortChange?: (sort: SortDirection) => void;
}

/** A column header; a button when sortable. */
export function TableHeaderCell({
  sort,
  onSortChange,
  scope = 'col',
  className,
  children,
  ...props
}: TableHeaderCellProps) {
  const sorted = sort === 'ascending' || sort === 'descending';
  const styles = table({ sorted });
  const Icon = sort === 'ascending' ? ArrowUp : sort === 'descending' ? ArrowDown : ArrowUpDown;
  return (
    <th
      {...props}
      scope={scope}
      aria-sort={sorted ? sort : undefined}
      className={styles.headerCell({ class: className })}
    >
      {sort ? (
        <button type="button" className={styles.sortButton()} onClick={() => onSortChange?.(nextSortDirection(sort))}>
          {children}
          <Icon className={styles.sortIcon()} aria-hidden />
        </button>
      ) : (
        children
      )}
    </th>
  );
}

export interface TableRowProps extends ComponentProps<'tr'> {
  /** Shown in a row below this one when expanded. */
  details?: ReactNode;
  /** Keeps the column for the details button, without details. */
  expandable?: boolean;
  /** Controlled. */
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** Name of the details button, like "Values of db-password". Default: "Details". */
  expandLabel?: string;
}

/** The cells of a row, also those in fragments; a component of your own counts as one cell. */
function countCells(children: ReactNode): number {
  return Children.toArray(children).reduce<number>(
    (count, child) =>
      count +
      (isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
        ? countCells(child.props.children)
        : 1),
    0,
  );
}

/** A body row, optionally with details in a row below it. */
export function TableRow({
  details,
  expandable,
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  expandLabel,
  className,
  children,
  ...props
}: TableRowProps) {
  const messages = useMessages();
  const detailsId = useId();
  const [isExpanded, setExpanded] = useControlled(expanded, defaultExpanded, onExpandedChange);
  const hasColumn = details != null || expandable;
  const styles = table({ expanded: isExpanded });

  return (
    <>
      <tr {...props} className={styles.row({ class: className })}>
        {hasColumn && (
          <td className={styles.expandCell()}>
            {details != null && (
              <button
                type="button"
                className={styles.expandButton()}
                aria-label={expandLabel ?? messages.details}
                aria-expanded={isExpanded}
                aria-controls={isExpanded ? detailsId : undefined}
                onClick={() => setExpanded(!isExpanded)}
              >
                <ChevronRight className={styles.expandIcon()} aria-hidden />
              </button>
            )}
          </td>
        )}
        {children}
      </tr>
      {isExpanded && details != null && (
        <tr id={detailsId} className={styles.detailsRow()}>
          <td colSpan={countCells(children) + 1} className={styles.details()}>
            {details}
          </td>
        </tr>
      )}
    </>
  );
}

export interface TableCellProps extends ComponentProps<'td'> {
  /** Default: `text`. `actions` right-aligns buttons. */
  kind?: TableCellKind;
}

/** A body cell. */
export function TableCell({ kind, className, ...props }: TableCellProps) {
  return <td {...props} className={table({ kind }).cell({ class: className })} />;
}

export interface CheckMarkProps extends NativeProps<'span'> {
  /** `true` yes, `false` no, `null` or `undefined` not set. */
  value?: boolean | null;
  /** What screen readers hear. Default: "Yes", "No" or "Not set". */
  label?: string;
}

/**
 * Yes, no or not set: a green check, a red cross or a dash. Screen readers hear the word.
 *
 * ```tsx
 * <CheckMark value={secret.test} />
 * ```
 */
export function CheckMark({ value, label, className, ...props }: CheckMarkProps) {
  const messages = useMessages();
  const mark = checkMarkValue(value);
  return (
    <span {...props} className={checkMark({ value: mark, class: className })}>
      {mark === 'yes' ? <Check aria-hidden /> : mark === 'no' ? <X aria-hidden /> : <span aria-hidden="true">—</span>}
      <span className="sr-only">{label ?? messages.checkMarks[mark]}</span>
    </span>
  );
}
