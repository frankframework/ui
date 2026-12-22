import {
  Fragment,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { X } from 'lucide-react';
import {
  documentTabAfterClose,
  documentTabKeyAction,
  documentTabOverflow,
  documentTabs,
} from '@frankframework/ui-styles';
import { Tooltip } from '../overlay/Popover.js';

export interface DocumentTab {
  /** Unique, and stable while the tab is open: a file path, an adapter name. */
  id: string;
  /** The text on the tab. */
  label: string;
  /** A small icon before the label, like `<FileCode />`. */
  icon?: ReactNode;
  /** More about it, as a tooltip: the full path. */
  description?: string;
}

export interface DocumentTabsProps {
  /** What the tabs are ("Open files"). */
  label: string;
  /** The open documents, in order. */
  tabs: readonly DocumentTab[];
  /** Id of the selected tab (controlled). */
  selected?: string;
  /** Default: the first tab. */
  defaultSelected?: string;
  onSelectedChange?: (id: string) => void;
  /** A tab asks to close (close button, middle click, Delete). Remove it from `tabs`; the next one is selected. */
  onTabClose?: (id: string) => void;
  /** The selected document. */
  children?: ReactNode;
  className?: string;
}

/**
 * The open documents of an editor, like a browser's tabs: closable, and the strip scrolls when they don't fit.
 * For views of one thing, use `Tabs`. No design yet: extrapolated (#35).
 *
 * The arrow keys move between tabs and open them, Home and End go to the ends, Delete closes; Tab goes to the
 * document. Closing the open tab opens its right neighbour (or the left one at the end). Our own code in both
 * frameworks, on the shared model in @frankframework/ui-styles (ADR 0003).
 *
 * ```tsx
 * <DocumentTabs label="Open files" tabs={files} selected={path} onSelectedChange={setPath} onTabClose={closeFile}>
 *   <Editor path={path} />
 * </DocumentTabs>
 * ```
 */
export function DocumentTabs({
  label,
  tabs,
  selected: selectedProp,
  defaultSelected,
  onSelectedChange,
  onTabClose,
  children,
  className,
}: DocumentTabsProps) {
  const id = useId();
  const [own, setOwn] = useState(defaultSelected);
  const wanted = selectedProp ?? own;
  // A selected tab that is no longer open falls back to the first one.
  const current = tabs.some((tab) => tab.id === wanted) ? wanted : tabs[0]?.id;
  const ids = tabs.map((tab) => tab.id);
  const list = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState({ before: false, after: false });
  const styles = documentTabs();

  const tabId = (tab: string) => `${id}-tab-${tab}`;
  const focusTab = (tab: string) => document.getElementById(tabId(tab))?.focus();

  const select = (tab: string) => {
    setOwn(tab);
    if (tab !== current) onSelectedChange?.(tab);
  };

  const close = (tab: string) => {
    const focusInside = list.current?.contains(document.activeElement) ?? false;
    const next = documentTabAfterClose(ids, tab, current);
    onTabClose?.(tab);
    if (next === undefined || next === current) return;
    select(next);
    if (focusInside) focusTab(next);
  };

  const onKeyDown = (event: KeyboardEvent, tab: string) => {
    const action = documentTabKeyAction(event.key, ids, tab);
    if (!action) return;
    event.preventDefault();
    if ('close' in action) {
      close(action.close);
    } else {
      select(action.select);
      focusTab(action.select);
    }
  };

  const measure = useCallback(() => {
    if (list.current) setOverflow(documentTabOverflow(list.current));
  }, []);

  // Fades follow the strip's size and the tabs in it; the mouse wheel scrolls it sideways.
  useEffect(() => {
    const element = list.current;
    if (!element) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    const onWheel = (event: WheelEvent) => {
      if (event.deltaX !== 0 || element.scrollWidth <= element.clientWidth) return;
      event.preventDefault();
      element.scrollLeft += event.deltaY;
    };
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      observer.disconnect();
      element.removeEventListener('wheel', onWheel);
    };
  }, [measure, tabs.length]);

  // The selected tab scrolls into view, also when it was opened from elsewhere.
  useEffect(() => {
    if (current) document.getElementById(tabId(current))?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    // tabId only depends on id, which never changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);

  return (
    <div className={styles.root({ class: className })}>
      <div className={styles.bar()}>
        <div aria-hidden="true" className={documentTabs({ edge: 'before', visible: overflow.before }).fade()} />
        <div ref={list} role="tablist" aria-label={label} className={styles.list()} onScroll={measure}>
          {tabs.map((tab) => {
            const isSelected = tab.id === current;
            const tabStyles = documentTabs({ selected: isSelected });
            const element = (
              <div
                id={tabId(tab.id)}
                role="tab"
                aria-selected={isSelected}
                aria-controls={isSelected ? `${id}-panel` : undefined}
                aria-keyshortcuts="Delete"
                tabIndex={isSelected ? 0 : -1}
                className={tabStyles.tab()}
                onClick={() => select(tab.id)}
                onKeyDown={(event) => onKeyDown(event, tab.id)}
                // Middle click closes, as in browsers; no autoscroll on press.
                onMouseDown={(event: MouseEvent) => event.button === 1 && event.preventDefault()}
                onAuxClick={(event: MouseEvent) => event.button === 1 && close(tab.id)}
              >
                {tab.icon}
                <span className={tabStyles.label()}>{tab.label}</span>
                <span
                  aria-hidden="true"
                  className={tabStyles.close()}
                  onClick={(event) => {
                    event.stopPropagation();
                    close(tab.id);
                  }}
                >
                  <X />
                </span>
              </div>
            );
            return tab.description ? (
              <Tooltip key={tab.id} content={tab.description} placement="bottom">
                {element}
              </Tooltip>
            ) : (
              <Fragment key={tab.id}>{element}</Fragment>
            );
          })}
        </div>
        <div aria-hidden="true" className={documentTabs({ edge: 'after', visible: overflow.after }).fade()} />
      </div>
      {current && (
        <div
          id={`${id}-panel`}
          role="tabpanel"
          tabIndex={0}
          aria-labelledby={tabId(current)}
          className={styles.panel()}
        >
          {children}
        </div>
      )}
    </div>
  );
}
