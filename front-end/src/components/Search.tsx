import { useCallback, useEffect, useState } from "react";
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
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Tooltip,
} from "@mui/material";
import {
  Add as AddIcon,
  Remove as RemoveIcon,
  FilterList,
} from "@mui/icons-material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import dayjs from "dayjs";
import { useFormik } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { updateFilters } from "../slices/searchAccommodationSlice.ts";
import { useAppSelector, useAppDispatch } from "../ReduxHooks.ts";
import SearchFilterCollapse from "./SearchFilterCollapse.tsx";
import {
  toggleProfileEnabled,
  fetchAccessProfile,
} from "../slices/a11yProfileSlice";

function Search() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { filters, isLoading } = useAppSelector((state) => state.search);
  const { profile, enabled } = useAppSelector(
    (state) => state.accessibilityProfile,
  );
  const { loggedIn, user } = useAppSelector((state) => state.user);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [availableCities, setAvailableCities] = useState<string[]>([]);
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
      accessibilityFeatures: manualFeatures,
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
    const API_BASE_URL = "http://localhost:8080/api";

    axios
      .get(`${API_BASE_URL}/hotels/cities`)
      .then((res) => {
        // console.log("Fetched cities:", res.data);
        const data = res.data;
        if (Array.isArray(data)) {
          setAvailableCities(data);
        } else if (Array.isArray(data.cities)) {
          setAvailableCities(data.cities); // Fallback for wrapped response
        } else {
          console.error("Unexpected cities response shape:", data);
          setAvailableCities([]); // fallback to avoid crash
        }
      })
      .catch((err) => console.error("Failed to fetch cities:", err));
  }, []);

  useEffect(() => {
    if (location.pathname !== "/search") return;

    const params = new URLSearchParams();
    if (filters.location) params.append("city", filters.location);
    if (filters.guests) params.append("occupancy", filters.guests.toString());
    if (mergedFeatures.length > 0) {
      for (const key of mergedFeatures) {
        params.append("features", key);
      }
    }
    axios.get(`/api/hotels/search?${params.toString()}`).catch(() => {});
  }, [filters, location.pathname, mergedFeatures]);

  const handleToggleProfile = () => {
    if (user?.uid) {
      dispatch(toggleProfileEnabled({ uid: user.uid, enabled: !enabled }));
    }
    // Manual features will be merged with profile in mergedFeatures next render
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <form onSubmit={formik.handleSubmit}>
        <Grid
          sx={{ marginLeft: "auto", marginRight: "auto", p: { xs: 1, sm: 2 } }}
        >
          <Grid
            alignItems="center"
            justifyContent="center"
            container
            spacing={2}
          >
            <Grid size={{ xs: 12, md: 4 }}>
              <FormControl fullWidth>
                <InputLabel id="location-label">Location</InputLabel>
                <Select
                  labelId="location-label"
                  name="location"
                  value={formik.values.location}
                  onChange={(e) => {
                    const value = e.target.value;
                    formik.setFieldValue("location", value);
                    dispatch(updateFilters({ location: value }));
                  }}
                  label="Location"
                >
                  {(Array.isArray(availableCities) ? availableCities : []).map(
                    (city) => (
                      <MenuItem key={city} value={city}>
                        {city}
                      </MenuItem>
                    ),
                  )}
                </Select>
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
                <Tooltip
                  title={
                    !loggedIn
                      ? "Log in to use your profile"
                      : profile.length === 0
                        ? "Set your accessibility preferences in Account > Accessibility Profile"
                        : ""
                  }
                >
                  <span>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={enabled}
                          onChange={handleToggleProfile}
                          disabled={toggleDisabled}
                        />
                      }
                      label="Apply my accessibility preferences"
                    />
                  </span>
                </Tooltip>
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
