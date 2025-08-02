/**
 * SearchFilterUncollapsed component provides an interface for selecting accessibility features
 * in accommodation search. It includes top filters, expandable additional filters, and integration
 * with user accessibility profiles. The component allows users to toggle between manual selection
 * and their saved accessibility preferences, displaying selected filters as interactive chips.
 */
import { useState } from "react";
import {
  Box,
  Typography,
  Button,
  Chip,
  Collapse,
  Switch,
  FormControlLabel,
  Tooltip,
  IconButton,
} from "@mui/material";
import {
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Check as CheckIcon,
} from "@mui/icons-material";
import {
  additionalAccessibilityFilters,
  topAccessibilityFilters,
} from "../data/accessibilityFeatures.ts";
import { useAppSelector, useAppDispatch } from "../ReduxHooks.ts";
import {
  updateFilters,
  setSearchRequested,
} from "../slices/searchAccommodationSlice.ts";
import { toggleProfileEnabled } from "../slices/a11yProfileSlice";
import { useNavigate } from "react-router";
import { showNotification } from "../slices/notificationSlice.ts";

function SearchFilterUncollapsed() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { filters, isFetchingHotels } = useAppSelector((state) => state.search);
  const { loggedIn, user } = useAppSelector((state) => state.user);
  const { profile, enabled } = useAppSelector(
    (state) => state.accessibilityProfile,
  );

  const [showMore, setShowMore] = useState(false);
  const toggleDisabled = !loggedIn || profile.length === 0;

  // Manual (Redux) + merged for display
  const manualFeatures = filters.accessibilityFeatures || [];
  const checkedKeys: string[] = enabled
    ? Array.from(new Set([...manualFeatures, ...profile]))
    : manualFeatures;

  const handleToggleProfile = () => {
    if (user?.uid) {
      dispatch(toggleProfileEnabled({ uid: user.uid, enabled: !enabled }));
    }
  };

  const handleChipClick = (key: string) => {
    if (enabled && profile.includes(key) && !manualFeatures.includes(key)) {
      dispatch(
        showNotification({
          message:
            "Accessibility filter is tied to your account settings. To proceed, please disable the accessibility preferences toggle.",
          severity: "warning",
        }),
      );
      return;
    }
    let updated: string[];
    if (manualFeatures.includes(key)) {
      updated = manualFeatures.filter((f) => f !== key);
    } else {
      updated = [...manualFeatures, key];
    }
    dispatch(updateFilters({ accessibilityFeatures: updated }));
  };

  const handleSearchClick = () => {
    dispatch(setSearchRequested());
    navigate("/search");
  };

  const tooltipMessage = !loggedIn
    ? "Log in to use your profile"
    : "Set your accessibility preferences in Account > Accessibility Profile";

  return (
    <>
      <Box sx={{ display: "flex", alignItems: "center", mb: 2, gap: 2 }}>
        <FormControlLabel
          control={
            <Switch
              checked={enabled}
              onChange={handleToggleProfile}
              disabled={toggleDisabled}
              inputProps={{
                "aria-describedby":
                  !loggedIn || profile.length === 0
                    ? "a11y-toggle-desc"
                    : undefined,
              }}
            />
          }
          label="Apply my accessibility preferences"
        />

        {(!loggedIn || profile.length === 0) && (
          <>
            <Tooltip title={tooltipMessage}>
              <IconButton
                aria-label="More info about applying accessibility preferences"
                size="small"
                tabIndex={0}
              >
                <Typography
                  sx={{ fontSize: "1.1rem", fontWeight: "bold" }}
                  component="span"
                >
                  i
                </Typography>
              </IconButton>
            </Tooltip>
            <span
              id="a11y-toggle-desc"
              style={{
                position: "absolute",
                left: "-10000px",
                top: "auto",
                width: "1px",
                height: "1px",
                overflow: "hidden",
              }}
            >
              {tooltipMessage}
            </span>
          </>
        )}
      </Box>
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
              label={
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                  {label}
                  {checkedKeys.includes(key) && <CheckIcon fontSize="small" />}
                </Box>
              }
              onClick={() => handleChipClick(key)}
              color={checkedKeys.includes(key) ? "primary" : "default"}
              variant={checkedKeys.includes(key) ? "filled" : "outlined"}
              clickable
              aria-pressed={checkedKeys.includes(key)}
            />
          ))}
        </Box>
      </Box>

      <Button
        onClick={() => setShowMore(!showMore)}
        variant="outlined"
        size="small"
        endIcon={showMore ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        aria-expanded={showMore}
        aria-controls="additional-filters"
        sx={{ mb: 2 }}
      >
        {showMore ? "Show Less" : "Show More Features"}
      </Button>

      <Collapse orientation={"vertical"} in={showMore} id="additional-filters">
        <Box sx={{ mb: 2, mt: 1 }}>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {additionalAccessibilityFilters.map(([key, label]) => (
              <Chip
                key={key}
                label={
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    {label}
                    {checkedKeys.includes(key) && (
                      <CheckIcon fontSize="small" />
                    )}
                  </Box>
                }
                onClick={() => handleChipClick(key)}
                color={checkedKeys.includes(key) ? "primary" : "default"}
                variant={checkedKeys.includes(key) ? "filled" : "outlined"}
                clickable
                aria-pressed={checkedKeys.includes(key)}
              />
            ))}
          </Box>
        </Box>
      </Collapse>
      <Box sx={{ display: "flex", justifyContent: "flex-start" }}>
        <Button
          variant="contained"
          size="large"
          disabled={isFetchingHotels}
          onClick={handleSearchClick}
          sx={{ minWidth: 120 }}
        >
          {isFetchingHotels ? "Searching..." : "Search"}
        </Button>
      </Box>
    </>
  );
}

export default SearchFilterUncollapsed;
