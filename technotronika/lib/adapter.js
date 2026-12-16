// Адаптер не сохраняет и не передаёт содержимое полей.
export function createLocalAdapter({delay=650, timeout=4000, fail=false}={}) {
  return async function submit(_values) {
    if (globalThis.navigator?.onLine === false) throw new Error('offline');
    await new Promise(resolve => setTimeout(resolve, Math.min(delay,timeout)));
    if (delay >= timeout) throw new Error('timeout');
    if (fail) throw new Error('unavailable');
    return {confirmed:true};
  };
}
export const sendLead = createLocalAdapter();
