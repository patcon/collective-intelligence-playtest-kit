import { useSyncExternalStore } from 'react';
import { OBSERVE_HASH } from '../room/protocol.ts';
import { ParticipantView } from './ParticipantView.tsx';

function subscribeToHash(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

/** `#observe`: only looking on. Live, so the hash can switch it in place. */
function useReadOnly(): boolean {
  return useSyncExternalStore(subscribeToHash, () => window.location.hash === OBSERVE_HASH);
}

/** `/participate`: a participant's phone (`ParticipantView`), or with `#observe`, a viewer's. */
export function Participate() {
  return (
    <main className="h-dvh">
      <ParticipantView readOnly={useReadOnly()} />
    </main>
  );
}
