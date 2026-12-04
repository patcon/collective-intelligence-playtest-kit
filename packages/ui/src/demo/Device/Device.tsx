import type { DeviceProps } from '../types.ts';
import { DevicePhone } from './DevicePhone.tsx';
import { DeviceProjector } from './DeviceProjector.tsx';
import { PhoneBody } from './PhoneBody.tsx';

/**
 * A device showing `device`'s page, as its `kind` says: a phone (`Device.Phone`) or a projection
 * screen (`Device.Projector`). `Device.PhoneBody` is the phone's look alone, for a view drawn straight on it.
 */
export function Device(props: DeviceProps) {
  return props.device.kind === 'projector' ? <DeviceProjector {...props} /> : <DevicePhone {...props} />;
}

Device.Phone = DevicePhone;
Device.Projector = DeviceProjector;
Device.PhoneBody = PhoneBody;
