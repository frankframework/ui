'use client';

import {
  cloneElement,
  useEffect,
  useId,
  useRef,
  useState,
  type SyntheticEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import {
  Dialog,
  DialogTrigger,
  Popover as AriaPopover,
  Pressable,
  Tooltip as AriaTooltip,
  TooltipTrigger,
} from 'react-aria-components';
import { popover, tooltip, tooltipHideDelay } from '@frankframework/ui-styles/internal';
import { mergeProps } from '../merge-props.js';
import type { AriaNativeProps } from '../native-props.js';
import { asDomElement } from './as-dom-element.js';

export interface PopoverProps extends AriaNativeProps {
  /** The element that opens it, usually a Button. */
  trigger: ReactElement;
  /** Accessible name of the panel. */
  'aria-label': string;
  /** Open (controlled). */
  open?: boolean;
  /** Default: false. */
  defaultOpen?: boolean;
  /** Called when it opens, and when it wants to close: Escape, a click outside or on the trigger. */
  onOpenChange?: (open: boolean) => void;
  /** Classes for the panel. */
  className?: string;
  children: ReactNode;
}

/**
 * A floating panel next to its trigger, for extra details or a small form. Escape or a click outside
 * closes it, and focus returns to the trigger. No design yet: styles are extrapolated.
 *
 * ```tsx
 * <Popover trigger={<Button variant="secondary">Details</Button>} aria-label="Deployment details">…</Popover>
 * ```
 */
export function Popover({ trigger, open, defaultOpen, onOpenChange, className, children, ...props }: PopoverProps) {
  return (
    <DialogTrigger isOpen={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <Pressable>{asDomElement(trigger)}</Pressable>
      <AriaPopover offset={4} placement="bottom start">
        <Dialog {...props} role="dialog" className={popover({ class: className })}>
          {children}
        </Dialog>
      </AriaPopover>
    </DialogTrigger>
  );
}

export interface TooltipProps {
  /** The hint. Keep it to a few words; it is not read on touch screens. */
  content: string;
  /** Default: `top`. */
  placement?: 'top' | 'bottom' | 'right';
  /** One focusable element, like an IconButton. */
  children: ReactElement;
}

/**
 * A short hint on hover (after half a second) or keyboard focus. It stays while the pointer is on it, and Escape
 * closes it. It describes the element
 * (aria-describedby); it never replaces its name. No design yet: styles are extrapolated.
 * Opens the same way as the Angular `ff-tooltip`; React Aria positions it.
 *
 * ```tsx
 * <Tooltip content="Settings"><IconButton label="Settings"><Settings /></IconButton></Tooltip>
 * ```
 */
export function Tooltip({ content, placement = 'top', children, ...given }: TooltipProps) {
  const id = useId();
  // A wrapper the size of the child: it hears hover and (bubbling) focus without touching the child's props.
  const wrapper = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [open, setOpen] = useState(false);

  function hide() {
    clearTimeout(timer.current);
    setOpen(false);
  }

  // A moment later: time to move the pointer onto the tooltip, to read it when magnified or to select its text.
  function hideSoon() {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), tooltipHideDelay);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  // Wherever the focus is: a tooltip that opened by hovering closes with Escape too.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && hide();
    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, [open]);

  // The focusable element inside is described by the tooltip while it shows.
  useEffect(() => {
    const target = wrapper.current?.firstElementChild;
    // Not when it repeats the element's name (an icon button's label): screen readers would say it twice.
    if (!open || !target || target.getAttribute('aria-label') === content) return;
    const before = target.getAttribute('aria-describedby');
    target.setAttribute('aria-describedby', [before, id].filter(Boolean).join(' '));
    return () => {
      if (before) target.setAttribute('aria-describedby', before);
      else target.removeAttribute('aria-describedby');
    };
  }, [open, id, content]);

  // React also sends events here from a dialog or menu that is rendered inside the child, but is elsewhere on the page.
  const isOurs = (event: SyntheticEvent) => !!wrapper.current?.contains(event.target as Node);

  // React Aria only positions and renders it: open state and events are ours, the same as in Angular.
  // The element is not inside TooltipTrigger: that would hand its own props (aria-describedby) to a
  // React Aria Link.
  return (
    <>
      <span
        ref={wrapper}
        className="inline-flex"
        onPointerEnter={(event) => {
          if (!isOurs(event)) return;
          clearTimeout(timer.current);
          timer.current = setTimeout(() => setOpen(true), 500);
        }}
        onPointerLeave={hideSoon}
        // Only for keyboard focus: a click does not show it.
        onFocus={(event) => {
          if (isOurs(event) && event.target.matches(':focus-visible')) setOpen(true);
        }}
        onBlur={hide}
      >
        {/* As the trigger of a DropdownMenu or Popover it is given props, which are for the element inside. */}
        {Object.keys(given).length
          ? cloneElement(children, mergeProps(given, children.props as Record<string, unknown>))
          : children}
      </span>
      <TooltipTrigger isOpen={open}>
        <AriaTooltip
          triggerRef={wrapper}
          isOpen={open}
          offset={6}
          placement={placement}
          className={tooltip()}
          onPointerEnter={() => clearTimeout(timer.current)}
          onPointerLeave={hideSoon}
        >
          <span id={id}>{content}</span>
        </AriaTooltip>
      </TooltipTrigger>
    </>
  );
}
