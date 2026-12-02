/** How long to keep following after the drawer is let go of or starts a slide, past which it has settled. */
const SETTLE_MS = 700;

/**
 * For a ref callback: keeps the bottom of `element`, inside a drawer, at the bottom of the screen
 * while the drawer is partly below it, by moving it up by however much of the drawer is out of sight,
 * though no higher than the top of its parent: so as the drawer comes up, it rises into sight with
 * the drawer's top edge first, then holds at the bottom of the screen until the drawer's all up.
 * Put on what sits at the drawer's bottom (its tabs), that shows first as the drawer comes up, during
 * a drag included, held over whatever is above it (so give it a background), and clipped by a parent
 * with `overflow: hidden` below the drawer's header.
 *
 * It follows the drawer's real position each frame, but only while the drawer can be moving: from a
 * press on it until a while after the press ends, and through any slide. Base UI moves the drawer by
 * its own CSS variables and inline styles, so following those instead would miss its release, when it
 * changes both at once.
 */
export function pinToScreenBottom(element: HTMLElement | null): (() => void) | undefined {
  const drawer = element?.closest<HTMLElement>('[data-slot=drawer-popup]');
  if (!element || !drawer) {
    return undefined;
  }
  let until = 0;
  let frame = 0;
  let shift = 0;

  const place = () => {
    const hidden = Math.max(0, drawer.getBoundingClientRect().bottom - window.innerHeight);
    // No higher than the top of its parent: until the drawer's up enough to show all of it, it rides there, rising with the drawer.
    const top = element.getBoundingClientRect().top + shift;
    const room = Math.max(0, top - (element.parentElement?.getBoundingClientRect().top ?? top));
    shift = Math.min(hidden, room);
    element.style.transform = shift > 0 ? `translateY(${-shift}px)` : '';
  };
  const tick = () => {
    place();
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

  place();
  drawer.addEventListener('pointerdown', pressed);
  drawer.addEventListener('touchstart', pressed, { passive: true });
  window.addEventListener('pointerup', released);
  window.addEventListener('pointercancel', released);
  window.addEventListener('touchend', released);
  window.addEventListener('touchcancel', released);
  drawer.addEventListener('transitionrun', sliding);
  window.addEventListener('resize', place);
  return () => {
    cancelAnimationFrame(frame);
    drawer.removeEventListener('pointerdown', pressed);
    drawer.removeEventListener('touchstart', pressed);
    window.removeEventListener('pointerup', released);
    window.removeEventListener('pointercancel', released);
    window.removeEventListener('touchend', released);
    window.removeEventListener('touchcancel', released);
    drawer.removeEventListener('transitionrun', sliding);
    window.removeEventListener('resize', place);
  };
}
