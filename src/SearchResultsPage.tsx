import { useSelector } from "react-redux";
import { Card, StyledBody, StyledAction } from "baseui/card";
import { Button } from "baseui/button";
import { Block } from "baseui/block";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { HeadingLevel } from "baseui/heading";
import { mockHotels } from "./data/hoteldata.ts";
import type { Hotel } from "./types";
import Search from "./components/Search";
import type { AccessibilityFeatures } from "./types/accessibilityFeatures.ts";

const customMarker = new L.Icon({
  iconUrl: "/map_marker.svg",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

const SearchResultsPage = () => {
  const { filters } = useSelector((state) => state.search);
  const selectedFeatures = filters.accessibilityFeatures;

  const matchesAllSelected = (hotel: Hotel) => {
    const hotelKeys = hotel.accessibilityFeatures.map(([key]) => key);
    return selectedFeatures.every((featureObj: AccessibilityFeatures) => {
      return Object.entries(featureObj).every(([category, features]) =>
        Object.entries(
          features as AccessibilityFeatures[keyof AccessibilityFeatures],
        )
          .filter(([, value]) => value) // Only check features marked true
          .every(([feature]) => hotelKeys.includes(`${category}.${feature}`)),
      );
    });
  };

  const filteredHotels = mockHotels.filter(matchesAllSelected);

  const mapCenter: [number, number] = [49.28, -123.12];
  const zoomLevel = 12;

  return (
    <Block style={{ overflow: "visible" }}>
      <HeadingLevel>
        <Search />
      </HeadingLevel>

      <Block display="flex" flexWrap="wrap" padding="scale600" gap="16px">
        <Block
          flex="1 1 300px"
          maxWidth="400px"
          display="flex"
          flexDirection="column"
          gap="16px"
        >
          {filteredHotels.length === 0 ? (
            <Block
              marginTop="scale800"
              color="#888"
              font="font400"
              textAlign="center"
            >
              No hotels match your filters☹️
            </Block>
          ) : (
            filteredHotels.map((hotel: Hotel) => (
              <Card
                key={hotel.id}
                overrides={{ Root: { style: { width: "100%" } } }}
              >
                <StyledBody>
                  <img
                    src={hotel.image}
                    alt={hotel.name}
                    style={{ width: "100%", borderRadius: "4px" }}
                  />
                  <h3>{hotel.name}</h3>
                  <p>
                    <strong>{hotel.pricePerNight}</strong>
                  </p>
                  <Block
                    display="flex"
                    flexWrap="wrap"
                    gap="8px"
                    marginTop="8px"
                  >
                    {hotel.accessibilityFeatures.map(
                      ([key, label]) =>
                        selectedFeatures.some((f) => {
                          const [cat, feat] = key.split(".");
                          return f[cat]?.[feat];
                        }) && (
                          <Button
                            key={key}
                            size="mini"
                            kind="secondary"
                            shape="pill"
                            overrides={{
                              BaseButton: {
                                style: {
                                  backgroundColor: "#3677ea59",
                                  color: "#00008b",
                                  cursor: "default",
                                  pointerEvents: "none",
                                },
                              },
                            }}
                          >
                            {label}
                          </Button>
                        ),
                    )}
                  </Block>
                </StyledBody>
                <StyledAction>
                  <Button
                    kind="primary"
                    size="compact"
                    onClick={() => window.open(hotel.link, "_blank")}
                  >
                    View Details
                  </Button>
                </StyledAction>
              </Card>
            ))
          )}
        </Block>

        <Block flex="2 1 400px" height="600px">
          <MapContainer
            center={mapCenter}
            zoom={zoomLevel}
            style={{ width: "100%", height: "100%" }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {filteredHotels.map((hotel) => (
              <Marker
                key={hotel.id}
                position={[hotel.latitude, hotel.longitude]}
                icon={customMarker}
              >
                <Popup>
                  <div>
                    <strong>{hotel.name}</strong>
                    <br />
                    <a href={hotel.link} target="_blank" rel="noreferrer">
                      View Details
                    </a>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </Block>
      </Block>
    </Block>
  );
};

export default SearchResultsPage;
