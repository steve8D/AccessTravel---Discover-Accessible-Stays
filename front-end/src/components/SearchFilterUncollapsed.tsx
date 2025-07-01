import { useState } from "react";
import { useDispatch } from "react-redux";
import { Box, Typography, Button, Chip, Collapse } from "@mui/material";
import {
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
} from "@mui/icons-material";
import {
  additionalAccessibilityFilters,
  topAccessibilityFilters,
} from "../data/accessibilityFeatures.ts";
import { useAppSelector } from "../ReduxHooks.ts";
import type { AccessibilityFeatures } from "../types/accessibilityFeatures.ts";
import { updateFilters } from "../slices/searchAccommodationSlice.ts";
import { useNavigate } from "react-router";

function SearchFilterUncollapsed() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { filters, isLoading } = useAppSelector((state) => state.search);
  const [showMore, setShowMore] = useState(false);

  const [updatedFeatures, setUpdatedFeatures] = useState(
    filters.accessibilityFeatures || [],
  );

  const handleCheckboxChange = (feature: string, checked: boolean) => {
    const [category, featureName] = feature.split(".") as [
      keyof AccessibilityFeatures,
      string,
    ];
    const newFeatures = [...updatedFeatures];

    if (checked) {
      const newFeature = {
        bathroom: {},
        room: {},
        hotel: {},
        [category]: { [featureName]: true },
      };
      newFeatures.push(newFeature);
    } else {
      const index = newFeatures.findIndex((f) => f[category]?.[featureName]);
      if (index !== -1) {
        newFeatures.splice(index, 1);
      }
    }

    setUpdatedFeatures(newFeatures);
  };

  const isFeatureSelected = (key: string) => {
    return updatedFeatures.some(
      (f: { [x: string]: { [x: string]: boolean } }) =>
        f[key.split(".")[0]]?.[key.split(".")[1]],
    );
  };

  const handleSearchClick = () => {
    dispatch(updateFilters({ accessibilityFeatures: updatedFeatures }));
    navigate("/search");
  };

  return (
    <>
      <Typography variant="h6" component="h2" gutterBottom>
        Accessibility Features
      </Typography>

      <Box sx={{ mb: 2 }}>
        <Typography
          variant="subtitle2"
          component="div"
          sx={{ mb: 1, fontWeight: 600 }}
        >
          Top Filters
        </Typography>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
          {topAccessibilityFilters.map(([key, label]) => (
            <Chip
              key={key}
              label={label}
              onClick={() => handleCheckboxChange(key, !isFeatureSelected(key))}
              color={isFeatureSelected(key) ? "primary" : "default"}
              variant={isFeatureSelected(key) ? "filled" : "outlined"}
              clickable
            />
          ))}
        </Box>
      </Box>

      <Collapse in={showMore}>
        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {additionalAccessibilityFilters.map(([key, label]) => (
              <Chip
                key={key}
                label={label}
                onClick={() =>
                  handleCheckboxChange(key, !isFeatureSelected(key))
                }
                color={isFeatureSelected(key) ? "primary" : "default"}
                variant={isFeatureSelected(key) ? "filled" : "outlined"}
                clickable
              />
            ))}
          </Box>
        </Box>
      </Collapse>

      <Button
        onClick={() => setShowMore(!showMore)}
        variant="outlined"
        size="small"
        endIcon={showMore ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        sx={{ mb: 2 }}
      >
        {showMore ? "Show Less" : "Show More Features"}
      </Button>

      <Box sx={{ display: "flex", justifyContent: "flex-start" }}>
        <Button
          variant="contained"
          size="large"
          disabled={isLoading}
          onClick={handleSearchClick}
          sx={{ minWidth: 120 }}
        >
          {isLoading ? "Searching..." : "Search"}
        </Button>
      </Box>
    </>
  );
}

export default SearchFilterUncollapsed;
