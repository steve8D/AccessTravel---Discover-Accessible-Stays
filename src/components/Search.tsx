import { useState } from "react";
import { updateFilters } from "../slices/searchAccommodationSlice.ts";
import { Stepper } from "baseui/stepper";
import { Input } from "baseui/input";
import { Button } from "baseui/button";
import { FormControl } from "baseui/form-control";
import { Block } from "baseui/block";
import { FlexGrid, FlexGridItem } from "baseui/flex-grid";
import { Datepicker } from "baseui/datepicker";
import { useStyletron } from "baseui";
import { useSelector, useDispatch } from "react-redux";
import { Heading } from "baseui/heading";
import { LabelMedium } from "baseui/typography";
import {
  additionalAccessibilityFilters,
  topAccessibilityFilters,
} from "../data/accessibilityFeatures.ts";
import { useNavigate } from "react-router-dom";
import type { SearchFilters } from "../types/searchFilters.ts";

function Search() {
  const [css] = useStyletron();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { filters, isLoading } = useSelector((state) => state.search);
  const [showMore, setShowMore] = useState(false);

  const handleInputChange = <K extends keyof SearchFilters>(
    field: K,
    value: SearchFilters[K],
  ) => {
    dispatch(updateFilters({ [field]: value }));
  };

  const handleCheckboxChange = (feature: string, checked: boolean) => {
    const [category, featureName] = feature.split(".");
    const updatedFeatures = [...(filters.accessibilityFeatures || [])];

    if (checked) {
      const newFeature = {
        bathroom: {},
        room: {},
        hotel: {},
        [category]: { [featureName]: true },
      };
      updatedFeatures.push(newFeature);
    } else {
      const index = updatedFeatures.findIndex(
        (f) => f[category]?.[featureName],
      );
      if (index !== -1) {
        updatedFeatures.splice(index, 1);
      }
    }

    dispatch(updateFilters({ accessibilityFeatures: updatedFeatures }));
  };

  return (
    <Block
      className={css({
        marginLeft: "auto",
        marginRight: "auto",
        maxWidth: "1280px",
      })}
    >
      <Heading styleLevel={6}>Search Accommodations</Heading>

      <Block marginBottom="scale800">
        <FlexGrid
          flexGridColumnCount={[1, 1, 1, 3]}
          flexGridColumnGap="scale400"
          flexGridRowGap="scale400"
        >
          <FlexGridItem>
            <FormControl
              label="Location"
              overrides={{
                Label: { style: { fontSize: "16px", marginTop: "-4px" } },
              }}
            >
              <Input
                aria-label="Enter destination"
                value={filters.location}
                onChange={(e) =>
                  handleInputChange("location", e.currentTarget.value)
                }
                placeholder="Enter destination"
              />
            </FormControl>
          </FlexGridItem>

          <FlexGridItem>
            <Datepicker
              className={css({ marginTop: "20px" })}
              aria-label="Select a date"
              range
              separateRangeInputs
              value={[
                filters.checkIn ? new Date(filters.checkIn) : null,
                filters.checkOut ? new Date(filters.checkOut) : null,
              ]}
              onChange={({ date }) => {
                if (Array.isArray(date)) {
                  handleInputChange("checkIn", date[0]?.toISOString() || "");
                  handleInputChange("checkOut", date[1]?.toISOString() || "");
                }
              }}
              overrides={{
                Popover: {
                  props: {
                    overrides: {
                      Body: {
                        style: {
                          zIndex: 10000,
                        },
                      },
                    },
                  },
                },
              }}
            />
          </FlexGridItem>

          <Block display="flex" flexDirection="row">
            <FlexGridItem>
              <FormControl
                label="Guests"
                overrides={{
                  Label: { style: { fontSize: "16px", marginTop: "-4px" } },
                }}
              >
                <Stepper
                  value={filters.guests}
                  setValue={(guests) => handleInputChange("guests", guests)}
                />
              </FormControl>
            </FlexGridItem>
            <FlexGridItem>
              <FormControl
                label="Rooms"
                overrides={{
                  Label: { style: { fontSize: "16px", marginTop: "-4px" } },
                }}
              >
                <Stepper
                  value={filters.rooms}
                  setValue={(rooms) => handleInputChange("rooms", rooms)}
                />
              </FormControl>
            </FlexGridItem>
          </Block>
        </FlexGrid>

        <Block>
          <Block marginBottom="scale800">
            <Heading styleLevel={6}>Accessibility Features</Heading>
            <Block
              className={css({
                display: "flex",
                flexDirection: "row",
                flexWrap: "wrap",
                columnGap: "10px",
                marginTop: "10px",
                marginBottom: "10px",
              })}
            >
              <LabelMedium className={css({ alignSelf: "center" })}>
                Top Filters
              </LabelMedium>
              {topAccessibilityFilters.map(([key, label]) => (
                <Button
                  key={key}
                  kind={
                    filters.accessibilityFeatures?.some(
                      (f) => f[key.split(".")[0]]?.[key.split(".")[1]],
                    )
                      ? "primary"
                      : "secondary"
                  }
                  onClick={() =>
                    handleCheckboxChange(
                      key,
                      !filters.accessibilityFeatures?.some(
                        (f) => f[key.split(".")[0]]?.[key.split(".")[1]],
                      ),
                    )
                  }
                  size="compact"
                >
                  {label}
                </Button>
              ))}

              {showMore && (
                <Block
                  className={css({
                    display: "flex",
                    flexDirection: "row",
                    flexWrap: "wrap",
                    columnGap: "10px",
                    rowGap: "10px",
                    marginTop: "10px",
                    marginBottom: "10px",
                  })}
                >
                  {additionalAccessibilityFilters.map(([key, label]) => (
                    <Button
                      key={key}
                      kind={
                        filters.accessibilityFeatures?.some(
                          (f) => f[key.split(".")[0]]?.[key.split(".")[1]],
                        )
                          ? "primary"
                          : "secondary"
                      }
                      onClick={() =>
                        handleCheckboxChange(
                          key,
                          !filters.accessibilityFeatures?.some(
                            (f) => f[key.split(".")[0]]?.[key.split(".")[1]],
                          ),
                        )
                      }
                      size="compact"
                    >
                      {label}
                    </Button>
                  ))}
                </Block>
              )}
            </Block>
            <Button
              onClick={() => setShowMore(!showMore)}
              kind="secondary"
              size="compact"
              className={css({ marginTop: "10px" })}
            >
              {showMore ? "Show Less" : "Show More Features"}
            </Button>
          </Block>

          <Block display="flex" alignItems="center">
            <Button isLoading={isLoading} onClick={() => navigate("/search")}>
              {isLoading ? "Searching..." : "Search"}
            </Button>
          </Block>
        </Block>
      </Block>
    </Block>
  );
}

export default Search;
