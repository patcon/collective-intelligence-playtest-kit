import type { RoomStatus } from '@playtest-kit/common';

const STATUS_DOT: Record<RoomStatus, { label: string; className: string }> = {
  closed: { className: 'bg-kumo-danger', label: 'Reconnecting' },
  connecting: { className: 'animate-pulse bg-kumo-warning', label: 'Connecting' },
  open: { className: 'bg-kumo-success', label: 'Connected' },
};

/**
 * Whether this device's socket to the room is open, as a small coloured dot (green, amber or red),
 * for a phone's header where `RoomStatusBadge` would take too much room. Named for screen readers
 * and on hover.
 */
export function RoomStatusDot({ status }: { status: RoomStatus }) {
  const { label, className } = STATUS_DOT[status];
  return <span aria-label={label} className={`inline-block size-2.5 shrink-0 rounded-full ${className}`} role="img" title={label} />;
}
