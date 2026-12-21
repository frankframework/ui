/**
 * Controls shared by the Angular and the React Storybook, so a component has the same options in both.
 * The options come from the style recipes, the same place the components get them.
 */

/** A select control with the keys of a recipe variant, like `button.variants.variant`. */
export function choose(variant: object, description?: string) {
  return { control: 'select' as const, options: Object.keys(variant), description };
}

export const text = (description?: string) => ({ control: 'text' as const, description });
export const flag = (description?: string) => ({ control: 'boolean' as const, description });
