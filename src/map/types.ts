/** A point in decimal degrees (WGS 84), the format Google Maps, GPS and most geocoders use. */
export type LatLng = {
  /** Degrees north of the equator, from -90 to 90. */
  lat: number;
  /** Degrees east of Greenwich, from -180 to 180. */
  lng: number;
};

/**
 * Whether a map can be shown.
 * - `loading`: Google's code is on its way.
 * - `ready`: maps can be drawn.
 * - `missing-key`: no API key was given, so nothing was requested.
 * - `refused-key`: Google rejected the key for this address or project. Only a page reload can try again.
 * - `failed`: Google's code did not arrive. `retry` tries again.
 * - `offline`: the device has no connection. It tries again by itself when the connection returns.
 */
export type MapStatus = "loading" | "ready" | "missing-key" | "refused-key" | "failed" | "offline";
