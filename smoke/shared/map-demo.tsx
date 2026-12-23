/**
 * The optional map entry in both fixture apps, without a key: nothing may be requested from Google. No "use client"
 * here, so the Next.js app also proves that a server component can render it.
 */
import { ListRow, ListView } from "@revido/kit";
import { MapProvider, MapSplit, MapView } from "@revido/kit/map";

export function MapDemo() {
  return (
    <MapProvider apiKey={undefined} mapId="smoke">
      <div data-testid="map-frame" className="flex h-(--size-step-128)">
        <MapSplit
          listLabel="Stops"
          mapLabel="Map"
          list={
            <ListView aria-label="Stops in order">
              {Array.from({ length: 40 }, (_, index) => <ListRow key={index} id={`stop-${index + 1}`} title={`Stop ${index + 1}`} />)}
            </ListView>
          }
          map={<MapView label="Route" defaultCenter={{ lat: 52.09, lng: 5.12 }} />}
        />
      </div>
    </MapProvider>
  );
}
