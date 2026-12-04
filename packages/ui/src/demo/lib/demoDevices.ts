import type { DemoDevices, DemoShellBaseProps } from '../types.ts';

/** The shell's pages, and the addresses they stand in for. */
type DevicePages = Pick<DemoShellBaseProps, 'emcee' | 'participant' | 'presentation' | 'addresses'>;

/** The emcee's phone's bezel, so it reads as a different phone from a participant's. */
const EMCEE_BEZEL = 'bg-[#5c1f1f]';
const PARTICIPANT_BEZEL = 'bg-neutral-900';

/** The shell's pages as devices: the emcee's phone, and a participant's and the projection screen if there are pages for them. */
export function demoDevices({ emcee, participant, presentation, addresses = {} }: DevicePages): DemoDevices {
  return {
    emcee: { address: addresses.emcee, bezelClassName: EMCEE_BEZEL, label: 'Emcee', src: emcee },
    participant: participant ? { address: addresses.participant, bezelClassName: PARTICIPANT_BEZEL, label: 'Participant', src: participant } : undefined,
    presentation: presentation ? { address: addresses.presentation, kind: 'projector', label: 'Presentation', src: presentation } : undefined,
  };
}
