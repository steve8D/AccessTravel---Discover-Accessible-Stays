import { useState, type ChangeEvent } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import {
  Box,
  Typography,
  TextField,
  Button,
  Grid,
  Paper,
  Chip,
  Collapse,
  IconButton,
  FormControl,
  InputLabel,
  OutlinedInput,
  InputAdornment,
  Stack,
} from "@mui/material";
import {
  Add as AddIcon,
  Remove as RemoveIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
} from "@mui/icons-material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import dayjs from "dayjs";
import { useFormik } from "formik";
import * as Yup from "yup";
import { updateFilters } from "../slices/searchAccommodationSlice.ts";
import {
  additionalAccessibilityFilters,
  topAccessibilityFilters,
} from "../data/accessibilityFeatures.ts";
import { useAppSelector } from "../ReduxHooks.ts";
import type { AccessibilityFeatures } from "../types/accessibilityFeatures.ts";

function Search() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { filters, isLoading } = useAppSelector((state) => state.search);
  const [showMore, setShowMore] = useState(false);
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
      location: filters.location || "Vancouver, Canada",
      checkIn: filters.checkIn || "",
      checkOut: filters.checkOut || "",
      guests: filters.guests || 1,
      rooms: filters.rooms || 1,
      accessibilityFeatures: filters.accessibilityFeatures || [],
    },
    validationSchema,
    onSubmit: (values) => {
      dispatch(updateFilters(values));
      navigate("/search");
    },
  });

  const handleInputChange = (field: string, value: string | number) => {
    formik.setFieldValue(field, value);
    dispatch(updateFilters({ [field]: value }));
  };

  const handleLocationChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    formik.setFieldValue("location", value);
    dispatch(updateFilters({ location: value }));
  };

  const handleCheckboxChange = (feature: string, checked: boolean) => {
    const [category, featureName] = feature.split(".") as [
      keyof AccessibilityFeatures,
      string,
    ];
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

    formik.setFieldValue("accessibilityFeatures", updatedFeatures);
    dispatch(updateFilters({ accessibilityFeatures: updatedFeatures }));
  };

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

  const isFeatureSelected = (key: string) => {
    return filters.accessibilityFeatures?.some(
      (f: { [x: string]: { [x: string]: boolean } }) =>
        f[key.split(".")[0]]?.[key.split(".")[1]],
    );
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <form onSubmit={formik.handleSubmit}>
        <Grid
          sx={{
            marginLeft: "auto",
            marginRight: "auto",
            p: 2,
          }}
        >
          <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
            <Grid
              alignItems="center"
              justifyContent="center"
              container
              spacing={3}
            >
              {/* Location */}
              <Grid size={{ xs: 12, md: 3 }}>
                <TextField
                  fullWidth
                  label="Location"
                  name="location"
                  value={formik.values.location || ""}
                  onChange={handleLocationChange}
                  onBlur={formik.handleBlur}
                  placeholder="Enter destination"
                  variant="outlined"
                  error={
                    formik.touched.location && Boolean(formik.errors.location)
                  }
                  helperText={formik.touched.location && formik.errors.location}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <Stack direction="row" spacing={2}>
                  <DatePicker
                    label="Check-in Date"
                    data-testid="checkin-date-picker"
                    value={filters.checkIn ? dayjs(filters.checkIn) : null}
                    onChange={(date) =>
                      handleInputChange(
                        "checkIn",
                        date ? date.toISOString() : "",
                      )
                    }
                    slotProps={{
                      textField: {
                        fullWidth: true,
                      },
                    }}
                  />
                  <DatePicker
                    label="Check-out Date"
                    data-testid="checkout-date-picker"
                    value={filters.checkOut ? dayjs(filters.checkOut) : null}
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

              {/* Guests and Rooms */}
              <Grid size={{ xs: 12, md: 4 }}>
                <Stack direction="row" spacing={2}>
                  {/* Guests Counter */}
                  <FormControl variant="outlined" fullWidth>
                    <InputLabel htmlFor="guests-input">Guests</InputLabel>
                    <OutlinedInput
                      id="guests-input"
                      data-testid="guests-input"
                      value={filters.guests || 1}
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

                  {/* Rooms Counter */}
                  <FormControl variant="outlined" fullWidth>
                    <InputLabel htmlFor="rooms-input">Rooms</InputLabel>
                    <OutlinedInput
                      id="rooms-input"
                      data-testid="rooms-input"
                      value={filters.rooms || 1}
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
          </Paper>

          {/* Accessibility Features */}
          <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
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
                onClick={() => formik.handleSubmit()}
                sx={{ minWidth: 120 }}
              >
                {isLoading ? "Searching..." : "Search"}
              </Button>
            </Box>
          </Paper>
        </Grid>
      </form>
    </LocalizationProvider>
  );
}

export default Search;
