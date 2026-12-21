import { Label, Slider as AriaSlider, SliderOutput, SliderThumb, SliderTrack } from 'react-aria-components';
import type { CSSProperties } from 'react';
import { slider } from '@frankframework/ui-styles';

export interface SliderProps<T extends number | number[]> {
  /** Shown above the track, with the value on the right. Without it, give `aria-label`. */
  label?: string;
  'aria-label'?: string;
  /** One number, or two for a range with two thumbs. */
  value?: T;
  defaultValue?: T;
  /** Called while dragging or stepping. */
  onChange?: (value: T) => void;
  /** Called once a drag or key press ends: for changes that cost something, like a request. */
  onChangeEnd?: (value: T) => void;
  /** Default: 0. */
  min?: number;
  /** Default: 100. */
  max?: number;
  /** Default: 1. */
  step?: number;
  /** How the value shows, as for `Intl.NumberFormat`: `{ style: 'percent' }`, `{ style: 'unit', unit: 'second' }`. */
  formatOptions?: Intl.NumberFormatOptions;
  /** Names of the two thumbs of a range. Default: "Minimum" and "Maximum". */
  thumbLabels?: [string, string];
  disabled?: boolean;
  id?: string;
  className?: string;
}

/**
 * A number, or a range, picked on a track. Behaviour from React Aria: each thumb is a slider (a native range
 * input underneath); Left and Down step down, Right and Up step up, Page Up and Page Down by a tenth, Home and End
 * to the ends; clicking the track moves the nearest thumb there, and the thumbs can be dragged. The two thumbs of
 * a range cannot pass each other. Shared with Angular (ADR 0003).
 *
 * ```tsx
 * <Slider label="Retention" defaultValue={30} max={90} formatOptions={{ style: 'unit', unit: 'day' }} />
 * ```
 */
export function Slider<T extends number | number[]>({
  label,
  value,
  defaultValue,
  onChange,
  onChangeEnd,
  min = 0,
  max = 100,
  step = 1,
  formatOptions,
  thumbLabels = ['Minimum', 'Maximum'],
  disabled,
  id,
  className,
  ...aria
}: SliderProps<T>) {
  const styles = slider({ disabled });
  return (
    <AriaSlider<T>
      {...aria}
      id={id}
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      onChangeEnd={onChangeEnd}
      minValue={min}
      maxValue={max}
      step={step}
      formatOptions={formatOptions}
      isDisabled={disabled}
      className={styles.root({ class: className })}
    >
      {label && (
        <div className={styles.header()}>
          <Label className={styles.label()}>{label}</Label>
          <SliderOutput className={styles.output()} />
        </div>
      )}
      <SliderTrack className={styles.track()}>
        {({ state }) => {
          const range = state.values.length > 1;
          const fill = {
            '--ff-slider-start': `${range ? state.getThumbPercent(0) * 100 : 0}%`,
            '--ff-slider-end': `${state.getThumbPercent(range ? 1 : 0) * 100}%`,
          } as CSSProperties;
          return (
            <>
              <div className={styles.rail()} />
              <div className={styles.fill()} style={fill} />
              {state.values.map((_, index) => (
                <SliderThumb
                  key={index}
                  index={index}
                  aria-label={range ? thumbLabels[index] : undefined}
                  className={styles.thumb()}
                  // Centred by the recipe (the same in Angular), not by React Aria's inline transform.
                  style={({ defaultStyle }) => ({ ...defaultStyle, transform: undefined })}
                />
              ))}
            </>
          );
        }}
      </SliderTrack>
    </AriaSlider>
  );
}
