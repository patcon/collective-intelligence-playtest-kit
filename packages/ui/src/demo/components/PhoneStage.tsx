import { ArrowsLeftRightIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import type { TransitionEvent } from 'react';
import { useElementSize } from '../hooks/useElementSize.ts';
import { useMediaQuery } from '../hooks/useMediaQuery.ts';
import { cn } from '../lib/cn.ts';
import { PHONE_BEZEL, PHONE_VIEWPORT, phoneScale } from '../lib/phoneScale.ts';
import { Button } from '../shadcn/button.tsx';
import type { RouteSrc } from '../types.ts';
import { RouteFrame } from './RouteFrame.tsx';

export interface PhoneSide {
  label: string;
  src: RouteSrc;
}

/** Room left under the phone for the switch button, which hangs over its bottom edge. */
const BUTTON_ROOM = 24;

/**
 * A phone showing one of two pages at a real phone's size (`PHONE_VIEWPORT`), shrunk to fit the
 * space it's given. A button over it slides the phone away and back as the other page. Both pages
 * stay loaded; the hidden one is only invisible.
 */
export function PhoneStage({ sides }: { sides: readonly [PhoneSide, PhoneSide] }) {
  const [ref, available] = useElementSize();
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [showing, setShowing] = useState<0 | 1>(0);
  const [away, setAway] = useState(false);
  const scale = phoneScale({ height: available.height - BUTTON_ROOM, width: available.width });
  const width = PHONE_VIEWPORT.width + 2 * PHONE_BEZEL;
  const height = PHONE_VIEWPORT.height + 2 * PHONE_BEZEL;
  const next = showing === 0 ? 1 : 0;

  const swap = () => {
    if (reduceMotion) {
      setShowing(next);
    } else {
      setAway(true);
    }
  };
  /** Once the phone is out of sight (the first of its transitions to end), change what's on it and bring it back. */
  const onTransitionEnd = (event: TransitionEvent) => {
    if (away && event.target === event.currentTarget) {
      setShowing(next);
      setAway(false);
    }
  };

  return (
    <div className="flex size-full min-h-0 items-start justify-center overflow-hidden" ref={ref}>
      <div className="relative" style={{ height: height * scale + BUTTON_ROOM, width: width * scale }}>
        <div
          className={cn('transition-[translate,opacity] duration-300 ease-in-out', away && 'translate-y-[110%] opacity-0')}
          onTransitionEnd={onTransitionEnd}
          style={{ height: height * scale, width: width * scale }}
        >
          <figure
            aria-label={`${sides[showing].label}'s phone`}
            className="origin-top-left rounded-[3.5rem] bg-neutral-900 shadow-xl ring-1 ring-black/20"
            style={{ height, padding: PHONE_BEZEL, transform: `scale(${scale})`, width }}
          >
            <div className="relative size-full overflow-hidden rounded-[2.75rem] bg-background">
              {sides.map((side, index) => (
                <RouteFrame
                  className={cn('absolute inset-0', index !== showing && 'invisible')}
                  key={side.src}
                  src={side.src}
                  title={`${side.label} view`}
                />
              ))}
            </div>
          </figure>
        </div>
        <Button className="absolute bottom-0 left-1/2 -translate-x-1/2 shadow-md" disabled={away} onClick={swap} variant="secondary">
          <ArrowsLeftRightIcon />
          {`Switch to ${sides[next].label.toLowerCase()}`}
        </Button>
      </div>
    </div>
  );
}
