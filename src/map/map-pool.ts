import type { ColorScheme } from "./theme";

/**
 * Google never frees a map and charges for each one created, so a closed map is kept and used again by the next one
 * with the same settings. Settings that Google fixes at creation are part of the key.
 */
export interface PooledMap { map: google.maps.Map; element: HTMLDivElement; key: string }

const idle: PooledMap[] = [];

export function takeMap(mapId: string, scheme: ColorScheme, options: google.maps.MapOptions): PooledMap {
  const key = `${mapId}:${scheme}`;
  const index = idle.findIndex((entry) => entry.key === key);
  const reused = index >= 0 ? idle.splice(index, 1)[0] : undefined;
  if (reused) {
    reused.map.setOptions(options);
    return reused;
  }
  const element = document.createElement("div");
  element.style.height = "100%";
  const map = new google.maps.Map(element, {
    ...options,
    mapId,
    colorScheme: scheme === "dark" ? "DARK" : "LIGHT",
    // Image tiles look the same on every device. Vector tiles need WebGL, which weak phones lack or run out of.
    renderingType: "RASTER" as google.maps.RenderingType,
  });
  return { key, element, map };
}

export function releaseMap(entry: PooledMap): void {
  entry.element.remove();
  idle.push(entry);
}

/** Tests only. */
export function resetMapPool(): void {
  idle.length = 0;
}
