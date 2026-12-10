(() => {
  "use strict";
  const channel = typeof BroadcastChannel === "function" ? new BroadcastChannel("forma-dental-demo:updates") : null;

  function watch(path, { topic, headers, onChange, onDenied, onUnavailable }) {
    let revision;
    let request;
    let stopped = false;
    let retry = 500;
    const listeners = new AbortController();

    function wake() {
      request?.abort("wake");
    }

    function stop() {
      stopped = true;
      listeners.abort();
      wake();
    }

    channel?.addEventListener("message", ({ data }) => {
      if (data === topic) wake();
    }, { signal: listeners.signal });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) wake();
    }, { signal: listeners.signal });

    async function listen() {
      while (!stopped) {
        const url = new URL(path, window.formaApiBase);
        if (revision !== undefined) url.searchParams.set("after", revision);
        request = new AbortController();
        const timer = setTimeout(() => request.abort(), 20000);
        try {
          const response = await fetch(url, {
            headers: headers?.(),
            credentials: "omit",
            cache: "no-store",
            signal: request.signal,
          });
          if (response.status === 401 && onDenied) {
            stop();
            onDenied();
            return;
          }
          if (!response.ok) throw new Error("Сервер обновлений недоступен.");
          if (response.status !== 204) {
            const change = await response.json();
            if (stopped) return;
            await onChange(change);
            revision = change.revision;
          }
          retry = 500;
        } catch {
          if (stopped || request.signal.reason === "wake") continue;
          onUnavailable?.();
          await new Promise((resolve) => setTimeout(resolve, retry));
          retry = Math.min(8000, retry * 2);
        } finally {
          clearTimeout(timer);
          request = null;
        }
      }
    }

    listen();
    return stop;
  }

  window.formaLive = { watch, notify: (topic) => channel?.postMessage(topic) };
})();
