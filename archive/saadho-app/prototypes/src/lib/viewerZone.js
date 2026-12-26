import { createContext, useContext } from 'react';

/*
  The viewer's own time zone (an IANA name, 'America/New_York'), for showing a time where they
  are. Their device says it; a page may set one over it for everything inside it with
  <ViewerZoneContext.Provider value="…"> (the program study does, from ?tz=, to preview a
  viewer elsewhere).
*/

export const ViewerZoneContext = createContext(null);

/** The zone the device is set to. */
export const deviceZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

/** Whether `zone` is a time zone Intl knows. */
export function isZone(zone) {
  if (!zone) return false;
  try {
    new Intl.DateTimeFormat('en', { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

/** The viewer's zone: the one set over the device's, or the device's own. */
export function useViewerZone() {
  return useContext(ViewerZoneContext) ?? deviceZone();
}
