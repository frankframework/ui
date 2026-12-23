'use client';

import { X } from 'lucide-react';
import {
  Button as AriaButton,
  Label,
  Tag as AriaTag,
  TagGroup as AriaTagGroup,
  TagList as AriaTagList,
  type Selection,
} from 'react-aria-components';
import { tagGroup } from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import type { AriaNativeProps } from '../native-props.js';

export interface TagItem {
  id: string;
  label: string;
  disabled?: boolean;
}

export interface TagGroupProps extends AriaNativeProps {
  /** Shown above the tags, and their name for screen readers. */
  label: string;
  items: readonly TagItem[];
  /** `single` or `multiple` makes the tags selectable, as filters. Default: `none`. */
  selectionMode?: 'none' | 'single' | 'multiple';
  /** Ids of the selected tags (controlled). */
  selected?: string[];
  defaultSelected?: string[];
  onSelectedChange?: (selected: string[]) => void;
  /** Makes the tags removable: a cross on each, and Delete or Backspace. Called with the ids to remove. */
  onRemove?: (ids: string[]) => void;
  /** Shown when there are no tags. */
  emptyText?: string;
  className?: string;
}

/**
 * Tags that can be selected, as filters, or removed, as labels on an item. Behaviour from React Aria: one Tab
 * stop; the arrow keys move between the tags, Home and End go to the first and last; Space or Enter selects;
 * Delete or Backspace removes (all selected tags, if the focused one is selected). The cross is not in the Tab
 * order. Shared with Angular (ADR 0003).
 *
 * ```tsx
 * <TagGroup label="Labels" items={labels} onRemove={(ids) => setLabels(labels.filter((l) => !ids.includes(l.id)))} />
 * ```
 */
export function TagGroup({
  label,
  items,
  selectionMode = 'none',
  selected,
  defaultSelected,
  onSelectedChange,
  onRemove,
  emptyText,
  className,
  ...props
}: TagGroupProps) {
  const messages = useMessages();
  const styles = tagGroup({ selectable: selectionMode !== 'none' });
  return (
    <AriaTagGroup
      {...props}
      className={styles.root({ class: className })}
      selectionMode={selectionMode}
      selectedKeys={selected}
      defaultSelectedKeys={defaultSelected}
      onSelectionChange={(keys: Selection) =>
        onSelectedChange?.(keys === 'all' ? items.map((item) => item.id) : [...keys].map(String))
      }
      onRemove={onRemove && ((keys) => onRemove([...keys].map(String)))}
      disabledKeys={items.filter((item) => item.disabled).map((item) => item.id)}
    >
      <Label className={styles.label()}>{label}</Label>
      <AriaTagList
        items={items}
        className={styles.list()}
        renderEmptyState={emptyText ? () => <span className={styles.empty()}>{emptyText}</span> : undefined}
      >
        {(item) => (
          <AriaTag
            id={item.id}
            textValue={item.label}
            className={({ isSelected }) =>
              tagGroup({ selectable: selectionMode !== 'none', selected: isSelected }).tag()
            }
          >
            {({ allowsRemoving }) => (
              <>
                {item.label}
                {allowsRemoving && (
                  // Not in the Tab order: Delete removes with the keyboard (ADR 0003), as in Angular.
                  <AriaButton
                    slot="remove"
                    aria-label={messages.removeTag}
                    excludeFromTabOrder
                    className={styles.remove()}
                  >
                    <X aria-hidden="true" />
                  </AriaButton>
                )}
              </>
            )}
          </AriaTag>
        )}
      </AriaTagList>
    </AriaTagGroup>
  );
}
