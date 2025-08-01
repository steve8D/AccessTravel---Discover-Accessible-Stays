import React from "react";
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
import { useDispatch } from "react-redux";
import { updateFilters } from "../slices/searchAccommodationSlice";
import { useAppSelector } from "../ReduxHooks";
import { showNotification } from "../slices/notificationSlice.ts";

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

  // Redux state
  const { filters } = useAppSelector((state) => state.search);
  const { profile, enabled } = useAppSelector(
    (state) => state.accessibilityProfile,
  );

  // Modal keeps local state for "pending" changes, so user can cancel
  const [localManual, setLocalManual] = React.useState<string[]>(
    filters.accessibilityFeatures || [],
  );

  // Whenever modal opens, reset local selection from Redux
  React.useEffect(() => {
    if (isOpen) setLocalManual(filters.accessibilityFeatures || []);
  }, [isOpen, filters.accessibilityFeatures]);

  // These features will visually show as checked (merged for display only)
  const checkedKeys = enabled
    ? Array.from(new Set([...localManual, ...profile]))
    : localManual;

  // Checkbox handler - only updates local state
  const handleCheckboxChange = (key: string, checked: boolean) => {
    if (enabled && profile.includes(key)) {
      dispatch(
        showNotification({
          message:
            "Accessibility filter is tied to your account settings. To proceed, please disable the accessibility preferences toggle.",
          severity: "warning",
        }),
      );
      return;
    }

    if (checked) {
      setLocalManual((prev) => (prev.includes(key) ? prev : [...prev, key]));
    } else {
      setLocalManual((prev) => prev.filter((f) => f !== key));
    }
  };

  // Apply = update Redux, close modal
  const handleApply = () => {
    dispatch(updateFilters({ accessibilityFeatures: localManual }));
    onClose();
  };

  // Clear = just clear local manual
  const clearAllFilters = () => setLocalManual([]);

  const categoryEmojis = {
    bathroom: "🚽",
    room: "🛏️",
    hotel: "🏨",
  };
  const allFeatures = [
    ...topAccessibilityFilters,
    ...additionalAccessibilityFilters,
  ];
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

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      aria-labelledby="accessibility-features-modal-title"
      aria-describedby="accessibility-features-modal-description"
    >
      <Box
        component="form"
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
          sx={{ p: 2, overflow: "auto", flexGrow: 1 }}
        >
          <Paper variant="outlined" sx={{ p: 2 }}>
            {Object.entries(groupedFeatures).map(
              ([category, { emoji, features }]) => (
                <Box
                  key={category}
                  sx={{ mb: 2 }}
                  data-testid={`category-${category}`}
                >
                  <Typography variant="h6" component="h3" sx={{ mb: 1 }}>
                    {emoji}{" "}
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </Typography>
                  <FormControl component="fieldset" fullWidth>
                    <legend
                      style={{
                        position: "absolute",
                        width: 1,
                        height: 1,
                        padding: 0,
                        overflow: "hidden",
                        clip: "rect(0 0 0 0)",
                        whiteSpace: "nowrap",
                        border: 0,
                      }}
                    >
                      {emoji}{" "}
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </legend>
                    <FormGroup>
                      {features.map(({ key, label }) => (
                        <FormControlLabel
                          key={key}
                          control={
                            <Checkbox
                              checked={checkedKeys.includes(key)}
                              onChange={(e) =>
                                handleCheckboxChange(key, e.target.checked)
                              }
                              name={key}
                              data-testid={`checkbox-${key}`}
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
            disabled={localManual.length === 0}
          >
            Clear All
          </Button>
          <Button variant="contained" type="button" onClick={handleApply}>
            Apply Filters
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default SearchFilterCollapse;
