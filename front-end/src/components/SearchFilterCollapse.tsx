import React, { useState } from "react";
import {
  Modal,
  Box,
  Typography,
  IconButton,
  Button,
  useTheme,
  useMediaQuery,
  Paper,
  FormControl,
  FormGroup,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import {
  topAccessibilityFilters,
  additionalAccessibilityFilters,
} from "../data/accessibilityFeatures";
import type { AccessibilityFeatures } from "../types/accessibilityFeatures";
import { useDispatch } from "react-redux";
import { updateFilters } from "../slices/searchAccommodationSlice";
import { useAppSelector } from "../ReduxHooks";

interface SearchFilterCollapseProps {
  isOpen: boolean;
  onClose: () => void;
}

const SearchFilterCollapse: React.FC<SearchFilterCollapseProps> = ({
  isOpen,
  onClose,
}) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  // Get current filters from Redux
  const { filters } = useAppSelector((state) => state.search);

  // Combine all filters for complete display
  const categoryEmojis = {
    bathroom: "🚽",
    room: "🛏️",
    hotel: "🏨",
  };

  const allFeatures = [
    ...topAccessibilityFilters,
    ...additionalAccessibilityFilters,
  ];

  // Group features by category
  const groupedFeatures = allFeatures.reduce(
    (acc, [key, label]) => {
      const [category] = key.split(".");
      if (!acc[category]) {
        acc[category] = {
          emoji: categoryEmojis[category as keyof typeof categoryEmojis] || "",
          features: [],
        };
      }

      acc[category].features.push({ key, label });
      return acc;
    },
    {} as Record<
      string,
      { emoji: string; features: { key: string; label: string }[] }
    >,
  );

  const isFeatureSelected = (key: string) => {
    return updatedFeatures.some(
      (f: { [x: string]: { [x: string]: boolean } }) =>
        f[key.split(".")[0]]?.[key.split(".")[1]],
    );
  };

  const [updatedFeatures, setUpdatedFeatures] = useState(
    filters.accessibilityFeatures || [],
  );

  const handleCheckboxChange = (feature: string, checked: boolean) => {
    const [category, featureName] = feature.split(".") as [
      keyof AccessibilityFeatures,
      string,
    ];
    let newFeatures = [...updatedFeatures];

    if (checked) {
      const newFeature = {
        bathroom: {},
        room: {},
        hotel: {},
        [category]: { [featureName]: true },
      };
      newFeatures = [...newFeatures, newFeature];
    } else {
      newFeatures = newFeatures.filter((f) => !f[category]?.[featureName]);
    }
    setUpdatedFeatures(newFeatures);
  };

  const clearAllFilters = () => {
    setUpdatedFeatures([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(updateFilters({ accessibilityFeatures: updatedFeatures }));
    onClose();
  };

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      aria-labelledby="accessibility-features-modal-title"
      aria-describedby="accessibility-features-modal-description"
    >
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: isMobile ? "90%" : "600px",
          maxHeight: "80vh",
          bgcolor: "background.paper",
          borderRadius: 2,
          boxShadow: 24,
          p: 0,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            p: 2,
            borderBottom: "1px solid",
            borderColor: "divider",
          }}
        >
          <Typography
            id="accessibility-features-modal-title"
            variant="h6"
            component="h2"
          >
            Accessibility Filters
          </Typography>
          <IconButton aria-label="close" onClick={onClose} size="large">
            <CloseIcon />
          </IconButton>
        </Box>

        <Box
          id="accessibility-features-modal-description"
          sx={{
            p: 2,
            overflow: "auto",
            flexGrow: 1,
          }}
        >
          <Box sx={{ mb: 3 }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 1,
              }}
            ></Box>
            <Paper variant="outlined" sx={{ p: 2 }}>
              {Object.entries(groupedFeatures).map(
                ([category, { emoji, features }]) => (
                  <Box key={category} sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" sx={{ mb: 1 }}>
                      {emoji}{" "}
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </Typography>
                    <FormControl component="fieldset" fullWidth>
                      <FormGroup>
                        {features.map(({ key, label }) => (
                          <FormControlLabel
                            key={key}
                            control={
                              <Checkbox
                                checked={isFeatureSelected(key)}
                                onChange={(e) =>
                                  handleCheckboxChange(key, e.target.checked)
                                }
                                name={key}
                              />
                            }
                            label={label}
                          />
                        ))}
                      </FormGroup>
                    </FormControl>
                  </Box>
                ),
              )}
            </Paper>
          </Box>
        </Box>

        <Box
          sx={{
            p: 2,
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid",
            borderColor: "divider",
            backgroundColor: "background.default",
          }}
        >
          <Button
            variant="outlined"
            onClick={clearAllFilters}
            disabled={!updatedFeatures.length}
          >
            Clear All
          </Button>
          <Button variant="contained" type="submit">
            Apply Filters
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default SearchFilterCollapse;
