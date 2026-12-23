/// <reference types="google.maps" />

/** Google's code loads once per page, so its state lives here and every provider on the page shares it. */
export type LoadState = "idle" | "loading" | "ready" | "failed" | "refused-key";

const CALLBACK = "__revidoKitMapsReady";
/** A connection that accepts the request but never answers would otherwise show "loading" forever. */
const TIMEOUT = 20_000;

type MapsWindow = Window & { [CALLBACK]?: () => void; gm_authFailure?: () => void };

let state: LoadState = "idle";
let loadedKey: string | undefined;
const listeners = new Set<() => void>();

function setState(next: LoadState) {
  if (state === next) return;
  state = next;
  for (const listener of [...listeners]) listener();
}

export const getLoadState = (): LoadState => state;

export function subscribeLoadState(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function addScript(apiKey: string, language: string): Promise<void> {
  const host = window as MapsWindow;
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    const timer = setTimeout(() => finish(new Error("Google Maps did not answer in time")), TIMEOUT);
    const finish = (error?: Error) => {
      clearTimeout(timer);
      script.onerror = null;
      if (!error) return resolve();
      script.remove();
      reject(error);
    };
    host[CALLBACK] = () => finish();
    script.onerror = () => finish(new Error("Google Maps could not be loaded"));
    script.src = `https://maps.googleapis.com/maps/api/js?${new URLSearchParams({ key: apiKey, v: "quarterly", language, loading: "async", callback: CALLBACK })}`;
    script.async = true;
    // Lets a page with a nonce-based Content-Security-Policy load it.
    script.nonce = document.querySelector<HTMLScriptElement>("script[nonce]")?.nonce ?? "";
    document.head.append(script);
  });
}

/** Fails when `work` takes too long. The libraries behind the script are requests of their own and can hang too. */
function inTime(work: Promise<unknown>): Promise<unknown> {
  let timer: ReturnType<typeof setTimeout>;
  const late = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("Google Maps did not answer in time")), TIMEOUT); });
  return Promise.race([work, late]).finally(() => clearTimeout(timer));
}

async function load(apiKey: string, language: string): Promise<void> {
  // An app may already load Google Maps itself, and a slow first try may have arrived after it was given up on.
  if (!window.google?.maps?.importLibrary) await addScript(apiKey, language);
  await inTime(Promise.all([google.maps.importLibrary("maps"), google.maps.importLibrary("marker")]));
}

/** Starts loading Google Maps, or tries again after a failure. Does nothing while it loads or once it has loaded. */
export function loadGoogleMaps(apiKey: string, language: string): void {
  if (state !== "idle" && state !== "failed") {
    if (loadedKey !== apiKey) console.warn("[kit] Google Maps can load only one API key per page; the first one stays in use.");
    return;
  }
  loadedKey = apiKey;
  setState("loading");
  const host = window as MapsWindow;
  const previous = host.gm_authFailure;
  // Google reports a refused key only by calling this global, after the script itself has loaded.
  host.gm_authFailure = () => {
    previous?.();
    setState("refused-key");
  };
  load(apiKey, language).then(
    () => { if (state === "loading") setState("ready"); },
    () => {
      host.gm_authFailure = previous;
      if (state === "loading") setState("failed");
    },
  );
}

/** Tests only: a real page can never unload Google Maps. */
export function resetGoogleMapsLoader(): void {
  state = "idle";
  loadedKey = undefined;
  delete (window as MapsWindow).gm_authFailure;
}
