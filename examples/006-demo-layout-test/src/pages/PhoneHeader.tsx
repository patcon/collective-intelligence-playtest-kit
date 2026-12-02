import { PhoneHeader } from '@playtest-kit/ui';
import type { PhoneHeaderProps } from '@playtest-kit/ui';
import { tallyRoom } from '../room/client.ts';

/** The kit's `PhoneHeader`, its dot following this page's connection to the tally room. */
export function RoomPhoneHeader(props: Omit<PhoneHeaderProps, 'status'>) {
  return <PhoneHeader {...props} status={tallyRoom.useRoomStatus()} />;
}
