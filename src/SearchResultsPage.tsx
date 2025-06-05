import React from "react";
import { Card, StyledBody, StyledAction } from "baseui/card";
import { Button } from "baseui/button";
import { Block } from "baseui/block";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { mockHotels } from "./data/hoteldata.ts";
import { type Hotel } from "./types/hotel";

const customMarker = new L.Icon({
  iconUrl: "/map_marker.svg",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

const SearchResultsPage = () => {
  const mapCenter: [number, number] = [49.28, -123.12];
  const zoomLevel = 12;

  return (
    <Block>
      <Block
        style={{
          margin: "16px auto",
          padding: "8px 16px",
          maxWidth: "800px",
          border: "1px dashed #999",
          borderRadius: "4px",
          textAlign: "center",
          color: "#666",
        }}
      >
        SearchBar Placeholder
      </Block>

      <Block
        display="flex"
        style={{
          gap: "16px",
          padding: "0 16px",
          flexWrap: "wrap",
        }}
      >
        <Block
          style={{
            flex: "1 1 300px",
            maxWidth: "400px",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          {mockHotels.map((hotel: Hotel) => (
            <Card
              key={hotel.id}
              overrides={{
                Root: {
                  style: {
                    width: "100%",
                  },
                },
              }}
            >
              <StyledBody>
                <img
                  src={hotel.image}
                  alt={`Photo of ${hotel.name}`}
                  style={{
                    width: "100%",
                    height: "auto",
                    borderRadius: "4px",
                    marginBottom: "8px",
                  }}
                />
                <h3
                  style={{
                    margin: "4px 0",
                    fontSize: "1.125rem",
                    lineHeight: "1.3",
                  }}
                >
                  {hotel.name}
                </h3>
                <p style={{ margin: "4px 0", color: "#555" }}>
                  Price: <strong>${hotel.pricePerNight}</strong> / night
                </p>
              </StyledBody>

              <StyledAction>
                <Button
                  kind="primary"
                  size="compact"
                  style={{ marginTop: "8px" }}
                  onClick={() =>
                    window.open(hotel.link, "_blank", "noopener,noreferrer")
                  }
                >
                  View Details
                </Button>
              </StyledAction>
            </Card>
          ))}
        </Block>

        <Block
          style={{
            flex: "2 1 400px",
            height: "600px",
            borderRadius: "4px",
            overflow: "hidden",
          }}
        >
          <MapContainer
            center={mapCenter}
            zoom={zoomLevel}
            style={{ width: "100%", height: "100%" }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {mockHotels.map((hotel: Hotel) => (
              <Marker
                key={hotel.id}
                position={[hotel.latitude, hotel.longitude]}
                icon={customMarker}
              >
                <Popup>
                  <div style={{ minWidth: "150px" }}>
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
