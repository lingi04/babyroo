import { useEffect, useState } from 'react';
import { getEventFromBabyrooApi } from '../api/babyrooApi';
import type { BabyrooEvent } from './events';

// Refresh the selected list snapshot when the detail screen opens.
export function useFreshEvent(event: BabyrooEvent) {
  const identity = JSON.stringify([
    event.id,
    event.crowdingArea?.id,
    event.crowdingArea?.revision,
  ]);
  const [fresh, setFresh] = useState<{
    identity: string;
    event?: BabyrooEvent;
  }>();
  useEffect(() => {
    let live = true;
    getEventFromBabyrooApi(event.id)
      .then(current => {
        if (live && current.id === event.id) {
          setFresh({ identity, event: current });
        }
      })
      .catch(error => {
        // Existing content remains usable offline; a removed venue must not
        // keep advertising crowding availability from its stale list entry.
        if (live && error?.statusCode === 404) {
          setFresh({ identity, event: undefined });
        }
      });
    return () => {
      live = false;
    };
  }, [event.id, identity]);
  if (fresh?.identity !== identity) return event;
  return fresh.event ?? { ...event, crowdingArea: undefined };
}
