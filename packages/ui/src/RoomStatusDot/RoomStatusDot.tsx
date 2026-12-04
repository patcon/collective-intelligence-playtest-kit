import type { RoomStatus } from '@playtest-kit/common';

const STATUS_DOT: Record<RoomStatus, { label: string; className: string }> = {
  closed: { className: 'bg-kumo-danger', label: 'Reconnecting' },
  connecting: { className: 'animate-pulse bg-kumo-warning', label: 'Connecting' },
  open: { className: 'bg-kumo-success', label: 'Connected' },
};

/** Connected, but only looking on: the room can't see this device. */
const READ_ONLY_DOT = { className: 'bg-neutral-400 dark:bg-neutral-500', label: 'Connected, lurking: no one can see you' };

/**
 * Whether this device's socket to the room is open, as a small coloured dot (green, amber or red),
 * for a phone's header where `RoomStatusBadge` would take too much room. Named for screen readers
 * and on hover. `readOnly` (only looking on, as in an emcee's preview; "lurking", to people) turns
 * connected's green grey.
 */
export function RoomStatusDot({ status, readOnly = false }: { status: RoomStatus; readOnly?: boolean }) {
  const { label, className } = readOnly && status === 'open' ? READ_ONLY_DOT : STATUS_DOT[status];
  return <span aria-label={label} className={`inline-block size-2.5 shrink-0 rounded-full ${className}`} role="img" title={label} />;
}
