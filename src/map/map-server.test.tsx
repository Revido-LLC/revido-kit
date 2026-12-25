// @vitest-environment node
import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";
import { MapMarker, MapPinPicker, MapProvider, MapRoute, MapSplit, MapView } from "./index";

/** A real server: unlike the other tests, no browser globals exist, not even while the modules load. */
it("renders every part on a server", () => {
  expect(typeof window).toBe("undefined");
  const at = { lat: 52, lng: 5 };
  const html = renderToString(
    <MapProvider apiKey="test-key" mapId="test">
      <MapSplit list="List" listLabel="Stops" mapLabel="Map" map={<MapView label="Route" defaultCenter={at} fitTo={[at]} showTraffic onPress={() => {}}><MapRoute path={[at]} /><MapMarker position={at} label="Stop" /></MapView>} />
      <MapPinPicker label="Entrance" value={at} defaultCenter={at} onChange={() => {}} />
    </MapProvider>,
  );
  expect(html.match(/data-status="loading"/g)).toHaveLength(2);
});
