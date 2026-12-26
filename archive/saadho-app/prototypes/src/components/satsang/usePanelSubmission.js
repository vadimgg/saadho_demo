import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

/** One request at a time. Closing an unfinished submission keeps the draft available. */
export function usePanelSubmission(send, sheetRef) {
  const request = useRef(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => () => request.current?.abort(), []);

  async function submit(answers, complete) {
    if (request.current) return;
    const pending = new AbortController();
    request.current = pending;
    setBusy(true);
    if (failed) sheetRef.current.change(() => flushSync(() => setFailed(false)));
    try {
      const result = await send(answers, { signal: pending.signal });
      if (!pending.signal.aborted) await complete(result);
    } catch {
      if (!pending.signal.aborted) sheetRef.current.change(() => flushSync(() => setFailed(true)));
    } finally {
      if (request.current === pending && !pending.signal.aborted) {
        request.current = null;
        setBusy(false);
      }
    }
  }

  function reset() {
    request.current?.abort();
    request.current = null;
    setBusy(false);
    setFailed(false);
  }

  return { busy, failed, submit, reset };
}
