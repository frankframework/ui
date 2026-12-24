'use client';

import { Check, X } from 'lucide-react';
import { stepper, stepStates, type Step, type StepperOrientation } from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import type { NativeProps } from '../native-props.js';

export type { Step, StepperOrientation };

export interface StepperProps extends NativeProps<'ol'> {
  /** What the steps are for: "Deploy a configuration". */
  'aria-label': string;
  steps: readonly Step[];
  /** The id of the step someone is in; null when all are done. */
  current: string | null;
  /** Steps next to each other or below each other. Default: `horizontal`. */
  orientation?: StepperOrientation;
  /** Makes the steps that are done, and the ones with an error, buttons to go back to them. */
  onStepSelect?: (id: string) => void;
}

/**
 * Where someone is in a task of several steps. It only shows it: the app has the content of the steps and the buttons to
 * the next one, and moves focus to the content when the step changes. For views that need no order, use Tabs.
 *
 * ```tsx
 * <Stepper aria-label="Deploy" steps={steps} current={step} onStepSelect={setStep} />
 * ```
 */
export function Stepper({ steps, current, orientation, onStepSelect, className, ...props }: StepperProps) {
  const messages = useMessages();
  const states = stepStates(steps, current);
  return (
    <ol {...props} className={stepper({ orientation }).root({ class: className })}>
      {steps.map((step, index) => {
        const state = states[index];
        const button = !!onStepSelect && step.id !== current && state !== 'upcoming';
        const styles = stepper({ orientation, state, button });
        const Element = button ? 'button' : 'div';
        return (
          <li key={step.id} aria-current={step.id === current ? 'step' : undefined} className={styles.item()}>
            <Element
              {...(button && { type: 'button', onClick: () => onStepSelect(step.id) })}
              className={styles.step()}
            >
              <span aria-hidden="true" className={styles.marker()}>
                {state === 'complete' ? <Check /> : state === 'error' ? <X /> : index + 1}
              </span>
              <span className={styles.texts()}>
                <span className={styles.label()}>
                  {step.label}
                  {(state === 'complete' || state === 'error') && (
                    <span className="sr-only">
                      , {state === 'complete' ? messages.stepComplete : messages.stepError}
                    </span>
                  )}
                </span>
                {step.description && <span className={styles.description()}>{step.description}</span>}
              </span>
            </Element>
            {index < steps.length - 1 && <span aria-hidden="true" className={styles.line()} />}
          </li>
        );
      })}
    </ol>
  );
}
