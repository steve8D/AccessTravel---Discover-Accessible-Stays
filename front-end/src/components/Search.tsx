import {
  useCallback,
  useEffect,
  useState,
  useMemo,
  type SyntheticEvent,
  type HTMLAttributes,
  type Key,
} from "react";
import { useNavigate, useLocation } from "react-router";
import {
  Grid,
  IconButton,
  FormControl,
  InputLabel,
  OutlinedInput,
  InputAdornment,
  Stack,
  Button,
  Chip,
  Autocomplete,
  TextField,
  Box,
  Switch,
  FormControlLabel,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Add as AddIcon,
  Remove as RemoveIcon,
  FilterList,
  Place as PlaceIcon,
  Hotel as HotelIcon,
} from "@mui/icons-material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import dayjs from "dayjs";
import { useFormik } from "formik";
import * as Yup from "yup";
import { debounce } from "lodash";
import {
  fetchHotels,
  updateFilters,
  fetchLocations,
} from "../slices/searchAccommodationSlice.ts";
import { useAppSelector, useAppDispatch } from "../ReduxHooks.ts";
import SearchFilterCollapse from "./SearchFilterCollapse.tsx";
import type { LocationSuggestion } from "../types/searchState.ts";
import {
  toggleProfileEnabled,
  fetchAccessProfile,
} from "../slices/a11yProfileSlice";

function Search() {
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [locationInputValue, setLocationInputValue] = useState("");

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const {
    filters,
    isFetchingHotels: isLoading,
    locationSuggestions,
    isFetchingSuggestions,
  } = useAppSelector((state) => state.search);
  const { loggedIn, user } = useAppSelector((state) => state.user);
  const { profile, enabled } = useAppSelector(
    (state) => state.accessibilityProfile,
  );

  const today = dayjs();

  useEffect(() => {
    if (loggedIn && user?.uid) dispatch(fetchAccessProfile(user.uid));
  }, [loggedIn, user, dispatch]);

  const manualFeatures: string[] = filters.accessibilityFeatures || [];
  const mergedFeatures: string[] = enabled
    ? Array.from(new Set([...manualFeatures, ...profile]))
    : manualFeatures;

  const toggleDisabled = !loggedIn || isLoading || profile.length === 0;

  const validationSchema = Yup.object({
    location: Yup.string().required("Please select a destination"),
    checkIn: Yup.string(),
    checkOut: Yup.string(),
    guests: Yup.number().min(1),
    rooms: Yup.number().min(1),
    accessibilityFeatures: Yup.array(),
  });

  const formik = useFormik({
    initialValues: {
      location: filters.location,
      checkIn: filters.checkIn,
      checkOut: filters.checkOut,
      guests: filters.guests,
      rooms: filters.rooms,
      accessibilityFeatures: enabled
        ? profile.filter((feature) => !manualFeatures.includes(feature))
        : manualFeatures,
    },
    enableReinitialize: true,
    validationSchema,
    onSubmit: (values) => {
      dispatch(
        updateFilters({
          ...values,
          accessibilityFeatures: manualFeatures,
        }),
      );
      navigate("/search");
    },
  });

  const handleInputChange = useCallback(
    (field: string, value: string | number) => {
      formik.setFieldValue(field, value);
      dispatch(updateFilters({ [field]: value }));
    },
    [dispatch, formik],
  );

  const handleGuestsChange = (increment: number) => {
    const newValue = Math.max(1, filters.guests + increment);
    formik.setFieldValue("guests", newValue);
    handleInputChange("guests", newValue);
  };

  const handleRoomsChange = (increment: number) => {
    const newValue = Math.max(1, filters.rooms + increment);
    formik.setFieldValue("rooms", newValue);
    handleInputChange("rooms", newValue);
  };

  useEffect(() => {
    if (filters.checkIn && filters.checkIn >= filters.checkOut) {
      const nextDay = dayjs(filters.checkIn).add(1, "day").toISOString();
      handleInputChange("checkOut", nextDay);
    }
  }, [filters.checkIn, filters.checkOut, handleInputChange]);

  useEffect(() => {
    if (location.pathname !== "/search") return;
    dispatch(fetchHotels(filters));
  }, [filters, location.pathname, dispatch]);

  useEffect(() => {
    dispatch(fetchLocations(""));
  }, [dispatch]);

  const handleLocationChange = (
    _event: SyntheticEvent,
    value: LocationSuggestion | null,
  ) => {
    formik.setFieldValue("location", value);
    dispatch(updateFilters({ location: value }));
  };

  const debouncedFetchLocation = useMemo(
    () =>
      debounce((value: string) => {
        dispatch(fetchLocations(value));
      }, 300),
    [dispatch],
  );

  const handleLocationInputChange = (_event: SyntheticEvent, value: string) => {
    setLocationInputValue(value);
    debouncedFetchLocation(value);
  };

  useEffect(() => {
    return () => {
      debouncedFetchLocation.cancel();
    };
  }, [debouncedFetchLocation]);

  const getOptionLabel = (option: LocationSuggestion) => {
    // Handles case when loading suggestions, to avoid undefined errors
    if (typeof option === "string") {
      return option;
    }
    if (option && option.name) {
      return option.name;
    }
    return "";
  };

  const renderLocationOption = (
    props: HTMLAttributes<HTMLLIElement> & { key: Key },
    option: LocationSuggestion,
  ) => {
    const { key, ...otherProps } = props;

    return (
      <Box component="li" key={key} {...otherProps}>
        {option.type === "city" ? (
          <PlaceIcon sx={{ mr: 1 }} />
        ) : (
          <HotelIcon sx={{ mr: 1 }} />
        )}
        {option.name}
      </Box>
    );
  };

  const handleToggleProfile = () => {
    if (user?.uid) {
      dispatch(toggleProfileEnabled({ uid: user.uid, enabled: !enabled }));
    }
  };
  const tooltipMessage = !loggedIn
    ? "Log in to use your profile"
    : profile.length === 0
      ? "Set your accessibility preferences in Account > Accessibility Profile"
      : "";

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <form onSubmit={formik.handleSubmit}>
        <Grid
          sx={{
            marginLeft: "auto",
            marginRight: "auto",
            p: { xs: 1, sm: 2 },
          }}
        >
          <Grid
            alignItems="center"
            justifyContent="center"
            container
            spacing={2}
          >
            <Grid size={{ xs: 12, md: 4 }}>
              <FormControl fullWidth>
                <Autocomplete
                  id="location-autocomplete"
                  aria-label="Location"
                  value={formik.values.location}
                  onChange={handleLocationChange}
                  inputValue={locationInputValue}
                  onInputChange={handleLocationInputChange}
                  options={locationSuggestions}
                  getOptionLabel={getOptionLabel}
                  isOptionEqualToValue={(option, value) =>
                    option.name === value.name && option.type === value.type
                  }
                  filterOptions={(x) => x}
                  renderInput={(params) => (
                    <TextField {...params} label="Where to?" />
                  )}
                  renderOption={renderLocationOption}
                  loading={isFetchingSuggestions}
                  loadingText="Loading locations..."
                />
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <DatePicker
                  label="Check-in Date"
                  data-testid="checkin-date-picker"
                  value={filters.checkIn ? dayjs(filters.checkIn) : today}
                  minDate={today}
                  onChange={(date) =>
                    handleInputChange("checkIn", date ? date.toISOString() : "")
                  }
                  slotProps={{ textField: { fullWidth: true } }}
                />
                <DatePicker
                  label="Check-out Date"
                  data-testid="checkout-date-picker"
                  value={filters.checkOut ? dayjs(filters.checkOut) : null}
                  minDate={
                    filters.checkIn
                      ? dayjs(filters.checkIn).add(1, "day")
                      : today
                  }
                  onChange={(date) =>
                    handleInputChange(
                      "checkOut",
                      date ? date.toISOString() : "",
                    )
                  }
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Stack direction="row" spacing={2}>
                <FormControl variant="outlined" fullWidth>
                  <InputLabel htmlFor="guests-input">Guests</InputLabel>
                  <OutlinedInput
                    id="guests-input"
                    data-testid="guests-input"
                    value={filters.guests}
                    label="Guests"
                    readOnly
                    endAdornment={
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => handleGuestsChange(-1)}
                          edge="end"
                          size="small"
                          aria-label="decrement guests"
                          data-testid="guests-decrement"
                        >
                          <RemoveIcon />
                        </IconButton>
                        <IconButton
                          onClick={() => handleGuestsChange(1)}
                          edge="end"
                          size="small"
                          aria-label="increment guests"
                          data-testid="guests-increment"
                        >
                          <AddIcon />
                        </IconButton>
                      </InputAdornment>
                    }
                  />
                </FormControl>

                <FormControl variant="outlined" fullWidth>
                  <InputLabel htmlFor="rooms-input">Rooms</InputLabel>
                  <OutlinedInput
                    id="rooms-input"
                    data-testid="rooms-input"
                    value={filters.rooms}
                    label="Rooms"
                    readOnly
                    endAdornment={
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => handleRoomsChange(-1)}
                          edge="end"
                          size="small"
                          aria-label="decrement"
                        >
                          <RemoveIcon />
                        </IconButton>
                        <IconButton
                          onClick={() => handleRoomsChange(1)}
                          edge="end"
                          size="small"
                          aria-label="increment"
                        >
                          <AddIcon />
                        </IconButton>
                      </InputAdornment>
                    }
                  />
                </FormControl>
              </Stack>
            </Grid>
          </Grid>

          {location.pathname === "/search" && (
            <>
              <Grid container justifyContent="left" sx={{ mt: 2, gap: 2 }}>
                <Button variant="contained" type="submit" disabled={isLoading}>
                  Search
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<FilterList />}
                  onClick={() => setIsFilterModalOpen(true)}
                >
                  Accessibility Filters
                  {mergedFeatures.length > 0 && (
                    <Chip
                      size="small"
                      label={mergedFeatures.length}
                      color="primary"
                      sx={{ ml: 1 }}
                    />
                  )}
                </Button>
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}
                >
                  <FormControlLabel
                    control={
                      <Switch
                        checked={enabled}
                        onChange={handleToggleProfile}
                        disabled={toggleDisabled}
                        inputProps={{
                          "aria-describedby":
                            !loggedIn || profile.length === 0
                              ? "a11y-toggle-info"
                              : undefined,
                        }}
                      />
                    }
                    label="Apply my accessibility preferences"
                  />

                  {/* Only render icon and tooltip if a message exists */}
                  {tooltipMessage && (
                    <>
                      <Tooltip title={tooltipMessage}>
                        <span>
                          <IconButton
                            aria-label="More info about applying accessibility preferences"
                            size="small"
                            tabIndex={0}
                            aria-describedby="a11y-toggle-info"
                          >
                            <Typography
                              sx={{ fontSize: "1.1rem", fontWeight: "bold" }}
                              component="span"
                            >
                              i
                            </Typography>
                          </IconButton>
                        </span>
                      </Tooltip>

                      {/* Hidden span for screen readers */}
                      <span
                        id="a11y-toggle-info"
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
              </Grid>
              <SearchFilterCollapse
                isOpen={isFilterModalOpen}
                onClose={() => setIsFilterModalOpen(false)}
              />
            </>
          )}
        </Grid>
      </form>
    </LocalizationProvider>
  );
}

export default Search;
