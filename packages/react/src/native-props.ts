import type { ComponentProps, HTMLAttributes, JSX } from 'react';

/**
 * The native attributes a component passes on to its element, without the ones it gives a meaning of its own (`Own`).
 *
 * The rule for every component (CONTRIBUTING, "Native attributes"): what it does not use itself goes to its outer
 * element; a form control passes it to the control, so that `id`, `ref`, `name` and `onBlur` work as on an `<input>`.
 */
export type NativeProps<Tag extends keyof JSX.IntrinsicElements, Own extends string = never> = Omit<
  ComponentProps<Tag>,
  Own | 'children'
>;

/** The same for components on React Aria, which passes on fewer: these and every `data-*` attribute. */
export type AriaNativeProps<Target = HTMLDivElement> = Pick<
  HTMLAttributes<Target>,
  | 'id'
  | 'style'
  | 'dir'
  | 'lang'
  | 'hidden'
  | 'inert'
  | 'translate'
  | 'onClick'
  | 'onContextMenu'
  | 'onDoubleClick'
  | 'onMouseDown'
  | 'onMouseUp'
  | 'onMouseEnter'
  | 'onMouseLeave'
  | 'onPointerDown'
  | 'onPointerUp'
  | 'onPointerEnter'
  | 'onPointerLeave'
  | 'onWheel'
>;

/** The ids of elements that name or describe a control, for the components on React Aria: it does pass these on. */
export type AriaLabelling = Pick<HTMLAttributes<HTMLElement>, 'aria-labelledby' | 'aria-describedby'>;

/** For the form controls that are not an `<input>` themselves. */
export interface FormOwnerProps {
  /** The id of the form it belongs to, when it is not inside that form. */
  form?: string;
}
