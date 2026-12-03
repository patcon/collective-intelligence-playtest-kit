/** How long to keep following after the drawer is let go of or starts a slide, past which it has settled. */
const SETTLE_MS = 700;

/** Given how much of the drawer is below the bottom of the screen and how much is on it, in px, lays `element` out for them. */
type Place = (element: HTMLElement, hidden: number, shown: number) => void;

/**
 * Makes a ref callback for an element inside a drawer that calls `place` with how much of the drawer
 * is below the screen, following the drawer's real position each frame, but only while it can be
 * moving: from a press on it until a while after the press ends, and through any slide. Base UI moves
 * the drawer by its own CSS variables and inline styles, so following those instead would miss its
 * release, when it changes both at once.
 */
function followDrawer(place: Place) {
  return (element: HTMLElement | null): (() => void) | undefined => {
    const drawer = element?.closest<HTMLElement>('[data-slot=drawer-popup]');
    if (!element || !drawer) {
      return undefined;
    }
    let until = 0;
    let frame = 0;

    const update = () => {
      const { bottom, top } = drawer.getBoundingClientRect();
      place(element, Math.max(0, bottom - window.innerHeight), Math.max(0, window.innerHeight - top));
    };
    const tick = () => {
      update();
      frame = performance.now() < until ? requestAnimationFrame(tick) : 0;
    };
    const follow = (ms: number) => {
      until = Math.max(until, performance.now() + ms);
      if (!frame) {
        frame = requestAnimationFrame(tick);
      }
    };
    const pressed = () => follow(Number.POSITIVE_INFINITY);
    const released = () => {
      until = performance.now() + SETTLE_MS;
      follow(SETTLE_MS);
    };
    const sliding = () => follow(SETTLE_MS);

    update();
    drawer.addEventListener('pointerdown', pressed);
    drawer.addEventListener('touchstart', pressed, { passive: true });
    window.addEventListener('pointerup', released);
    window.addEventListener('pointercancel', released);
    window.addEventListener('touchend', released);
    window.addEventListener('touchcancel', released);
    drawer.addEventListener('transitionrun', sliding);
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      drawer.removeEventListener('pointerdown', pressed);
      drawer.removeEventListener('touchstart', pressed);
      window.removeEventListener('pointerup', released);
      window.removeEventListener('pointercancel', released);
      window.removeEventListener('touchend', released);
      window.removeEventListener('touchcancel', released);
      drawer.removeEventListener('transitionrun', sliding);
      window.removeEventListener('resize', update);
    };
  };
}

const shifts = new WeakMap<HTMLElement, number>();

/**
 * For a ref callback: keeps the bottom of an element at the drawer's bottom (its tabs) at the bottom
 * of the screen while the drawer is partly below it, moving it up by however much of the drawer is out
 * of sight, though no higher than the top of its parent: so as the drawer comes up, it rises into sight
 * just under the drawer's top row, then holds at the bottom of the screen until the drawer's all up.
 * It's held over whatever is above it (so give it a background), and should be clipped by a parent with
 * `overflow: hidden` below the drawer's top row.
 */
export const pinToScreenBottom = followDrawer((element, hidden) => {
  const previous = shifts.get(element) ?? 0;
  const top = element.getBoundingClientRect().top + previous;
  const room = Math.max(0, top - (element.parentElement?.getBoundingClientRect().top ?? top));
  const shift = Math.min(hidden, room);
  shifts.set(element, shift);
  element.style.transform = shift > 0 ? `translateY(${-shift}px)` : '';
});

/**
 * For a ref callback, with `pinToScreenBottom` too: a band at the drawer's bottom that fills what
 * shows of the drawer under its top row (`header` px) tucked away (`height` px of it), and folds away
 * as the drawer comes up by that much again, during a drag included. So it's there only near tucked
 * away, never under what's above it once that's come up, however the drawer is moved.
 */
export function foldAway(height: number, header: number) {
  return followDrawer((element, _hidden, shown) => {
    const below = shown - header;
    element.style.height = `${Math.min(height, Math.max(0, 2 * height - below))}px`;
  });
}
