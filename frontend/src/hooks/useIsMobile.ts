import { useSyncExternalStore } from "react";

// Keep in sync with the `mobile` mixin in styles/_mixins.scss.
const MOBILE_QUERY = "(width < 768px)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(MOBILE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function useIsMobile(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(MOBILE_QUERY).matches,
  );
}
