import { useAppDispatch, useAppSelector } from "./ReduxHooks.ts";
import {
  Container,
  Typography,
  Grid,
  TextField,
  Button,
  MenuItem,
  CircularProgress,
  Chip,
  Box,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { ArrowForward } from "@mui/icons-material";
import { useFormik } from "formik";
import * as Yup from "yup";
import { createReservation } from "./slices/reservationSlice.ts";
import { type ChangeEvent, useEffect } from "react";
import { useNavigate } from "react-router";
import { showNotification } from "./slices/notificationSlice.ts";
import { openLoginModal } from "./slices/uiSlice.ts";
import {
  getDigitsFromPhoneInput,
  formatPhoneNumberForDisplay,
} from "./utilities.ts";

const FormContainer = styled(Container)(({ theme }) => ({
  marginTop: theme.spacing(5),
  marginBottom: theme.spacing(5),
  padding: theme.spacing(3),
  backgroundColor: theme.palette.background.paper,
  borderRadius: theme.shape.borderRadius,
  boxShadow: theme.shadows[3],
}));

const Section = styled("fieldset")(({ theme }) => ({
  marginBottom: theme.spacing(4),
  border: "none",
  padding: 0,
}));

function formatChipLabel(featureString: string): string {
  const camelCaseStr = featureString.substring(featureString.indexOf(".") + 1);
  const spacedStr = camelCaseStr.replace(/([A-Z])|([0-9]+)/g, " $1$2");
  return spacedStr.charAt(0).toUpperCase() + spacedStr.slice(1);
}

const COUNTRIES = [
  { id: "CA", label: "Canada" },
  { id: "US", label: "United States" },
];

const validationSchema = Yup.object({
  firstName: Yup.string().required("First name is required"),
  lastName: Yup.string().required("Last name is required"),
  email: Yup.string()
    .email("Enter a valid email")
    .required("Email is required"),
  phone: Yup.string()
    .matches(/^\d{10}$/, "Phone number must be 10 digits")
    .required("Phone number is required"),
  cardholderName: Yup.string().required("Cardholder name is required"),
  cardNumber: Yup.string()
    .matches(/^\d{16}$/, "Card number must be 16 digits")
    .required("Card number is required"),
  expiryDate: Yup.string()
    .matches(
      /^(0[1-9]|1[0-2])\/?([0-9]{2})$/,
      "Invalid expiry date format (MM/YY)",
    )
    .required("Expiry date is required"),
  cvv: Yup.string()
    .matches(/^\d{3,4}$/, "CVV must be 3 or 4 digits")
    .required("CVV is required"),
  country: Yup.string().required("Country is required"),
  postalCode: Yup.string().when(
    "country",
    (country: string[], schema: Yup.StringSchema) => {
      const countryCode = country[0];

      if (countryCode === "US") {
        return schema
          .required("ZIP code is required")
          .matches(/^\d{5}$/, "Please enter a valid ZIP code (e.g., 12345)");
      }
      if (countryCode === "CA") {
        return schema
          .required("Postal code is required")
          .matches(
            /^[A-Za-z]\d[A-Za-z] ?\d[A-Za-z]\d$/,
            "Please enter a valid postal code (e.g., A1A 1A1)",
          );
      }
      return schema.required("Postal code / ZIP is required");
    },
  ),

  specialRequests: Yup.string(),
});

const CheckoutForm = () => {
  const { checkoutData, loading } = useAppSelector((state) => state.checkout);
  const { loggedIn, user } = useAppSelector((state) => state.user);

  const { profile, enabled } = useAppSelector(
    (state) => state.accessibilityProfile,
  );

  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loggedIn) {
      dispatch(
        showNotification({
          message: "You must be logged in to check out.",
          severity: "warning",
        }),
      );
      dispatch(openLoginModal());
      return;
    }

    if (!checkoutData.hotelId || !checkoutData.roomId) {
      dispatch(
        showNotification({
          message: "Please select a room to book before checking out.",
          severity: "warning",
        }),
      );
      navigate("/");
    }
  }, [loggedIn, checkoutData, dispatch, navigate]);

  useEffect(() => {
    document.title = "Checkout | AccessTravel";
  }, []);

  const formik = useFormik({
    initialValues: {
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      email: user.email || "",
      phone: user.phone || "",
      cardholderName: "",
      cardNumber: "",
      expiryDate: "",
      cvv: "",
      country: "",
      postalCode: "",
      specialRequests: "",
    },
    enableReinitialize: true,
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      const allAccessibilityNeeds: string[] = enabled
        ? Array.from(
            new Set([...(checkoutData.accessibilityNeeds || []), ...profile]),
          )
        : checkoutData.accessibilityNeeds || [];

      const reservationData = {
        hotelId: checkoutData.hotelId,
        hotelName: checkoutData.hotelName,
        roomId: checkoutData.roomId,
        roomName: checkoutData.roomName,
        checkInDate: checkoutData.checkInDate,
        checkOutDate: checkoutData.checkOutDate,
        totalPrice: checkoutData.totalPrice,
        guests: checkoutData.guests,
        rooms: checkoutData.rooms,
        accessibilityNeeds: allAccessibilityNeeds,
        guestDetails: {
          primaryGuest: {
            firstName: values.firstName,
            lastName: values.lastName,
            email: values.email,
            phone: values.phone,
          },
        },
        specialRequests: values.specialRequests,
        creditCardLast4Digits: values.cardNumber.slice(-4),
      };

      try {
        const result = await dispatch(
          createReservation(reservationData),
        ).unwrap();
        dispatch(
          showNotification({
            message: `Booking created successfully! Your reservation ID is: ${result._id}`,
            severity: "success",
          }),
        );
        formik.resetForm();
        navigate(`/account/trips`);
      } catch (error) {
        console.error("Failed to create booking:", error);
        dispatch(
          showNotification({
            message:
              "There was an error creating your booking. Please try again.",
            severity: "error",
          }),
        );
      }
    },
  });

  const handlePhoneNumberChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const newDigits = getDigitsFromPhoneInput(
      e.target.value,
      formik.values.phone,
    );
    formik.setFieldValue("phone", newDigits);
  };

  const handleCardNumberChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const rawValue = e.target.value;
    const digitsOnly = rawValue.replace(/\D/g, "");
    const limitedDigits = digitsOnly.slice(0, 16);
    formik.setFieldValue("cardNumber", limitedDigits);
  };

  const formatCardNumberForDisplay = (digits: string): string => {
    if (!digits) return "";
    return digits.match(/.{1,4}/g)?.join(" ") || "";
  };

  const handleExpiryDateChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const currentRawValue = formik.values.expiryDate;
    const newInputValue = e.target.value;
    let newRawDigits = newInputValue.replace(/\D/g, "");

    if (
      newRawDigits === currentRawValue &&
      newInputValue.length < formatExpiryDateForDisplay(currentRawValue).length
    ) {
      newRawDigits = newRawDigits.slice(0, -1);
    }

    const limitedDigits = newRawDigits.slice(0, 4);
    formik.setFieldValue("expiryDate", limitedDigits);
  };

  const formatExpiryDateForDisplay = (digits: string): string => {
    if (!digits) return "";

    const month = digits.slice(0, 2);
    const year = digits.slice(2, 4);

    if (digits.length >= 2) {
      return `${month}/${year}`;
    }

    return digits;
  };
  const allAccessibilityNeeds: string[] = enabled
    ? Array.from(
        new Set([...(checkoutData.accessibilityNeeds || []), ...profile]),
      )
    : checkoutData.accessibilityNeeds || [];

  const groupedNeeds = allAccessibilityNeeds.reduce(
    (acc: Record<string, string[]>, feature: string) => {
      const [group] = feature.split(".");
      if (!group) return acc;
      if (!acc[group]) acc[group] = [];
      acc[group].push(feature);
      return acc;
    },
    {},
  );

  if (!checkoutData.hotelId || !checkoutData.roomId) {
    return null;
  }

  return (
    <FormContainer maxWidth="md" role="form">
      <Typography variant="h5" component="h1" gutterBottom>
        Checkout
      </Typography>
      <Section>
        <legend>
          <Typography variant="h6" component="h2" gutterBottom>
            Review Your Booking
          </Typography>
        </legend>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography
              variant="subtitle1"
              component="h3"
              color="text.secondary"
            >
              Hotel
            </Typography>
            <Typography variant="body1">
              {checkoutData.hotelName || "N/A"}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography
              variant="subtitle1"
              component="h3"
              color="text.secondary"
            >
              Room
            </Typography>
            <Typography variant="body1">
              {checkoutData.roomName || "N/A"}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography
              variant="subtitle1"
              component="h3"
              color="text.secondary"
            >
              Check-in / Check-out
            </Typography>
            <Typography variant="body1">{`${checkoutData.checkInDate || "N/A"} - ${checkoutData.checkOutDate || "N/A"}`}</Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography
              variant="subtitle1"
              component="h3"
              color="text.secondary"
            >
              Guests
            </Typography>
            <Typography variant="body1">{checkoutData.guests}</Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography
              variant="subtitle1"
              component="h3"
              color="text.secondary"
            >
              Rooms
            </Typography>
            <Typography variant="body1">{checkoutData.rooms}</Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography
              variant="subtitle1"
              component="h3"
              color="text.secondary"
            >
              Total Price
            </Typography>
            <Typography variant="body1">
              ${checkoutData.totalPrice.toFixed(2) || "0.00"}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography
              variant="subtitle1"
              component="h3"
              color="text.secondary"
            >
              Accessibility Needs
            </Typography>

            {Object.entries(groupedNeeds).map(([groupName, features]) => (
              <Box key={groupName} sx={{ marginBottom: 2 }}>
                <Typography
                  variant="body2"
                  component="h3"
                  sx={{ textTransform: "capitalize" }}
                >
                  {groupName}
                </Typography>

                <Box>
                  {features.map((feature) => (
                    <Chip
                      key={feature}
                      label={formatChipLabel(feature)}
                      variant="outlined"
                      sx={{ margin: "4px" }}
                    />
                  ))}
                </Box>
              </Box>
            ))}
          </Grid>
        </Grid>
      </Section>

      <form onSubmit={formik.handleSubmit}>
        <Section>
          <legend>
            <Typography variant="h6" component="h2" gutterBottom>
              Guest Details
            </Typography>
          </legend>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                id="firstName"
                name="firstName"
                label="First Name"
                required
                placeholder="Margaret"
                autoComplete="given-name"
                value={formik.values.firstName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.firstName && Boolean(formik.errors.firstName)
                }
                helperText={formik.touched.firstName && formik.errors.firstName}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                id="lastName"
                name="lastName"
                label="Last Name"
                required
                placeholder="Hamilton"
                autoComplete="family-name"
                value={formik.values.lastName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.lastName && Boolean(formik.errors.lastName)
                }
                helperText={formik.touched.lastName && formik.errors.lastName}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                id="email"
                name="email"
                label="Email"
                required
                placeholder="example@domain.com"
                autoComplete="email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.email && Boolean(formik.errors.email)}
                helperText={formik.touched.email && formik.errors.email}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                id="phone"
                name="phone"
                label="Phone Number"
                required
                placeholder="Enter your phone number"
                autoComplete="tel"
                value={formatPhoneNumberForDisplay(formik.values.phone)}
                onChange={handlePhoneNumberChange}
                onBlur={formik.handleBlur}
                error={formik.touched.phone && Boolean(formik.errors.phone)}
                helperText={formik.touched.phone && formik.errors.phone}
              />
            </Grid>
          </Grid>
        </Section>
        <Section>
          <legend>
            <Typography variant="h6" component="h2" gutterBottom>
              Payment Information
            </Typography>
          </legend>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                id="cardholderName"
                name="cardholderName"
                label="Cardholder Name"
                required
                placeholder="Margaret E. Hamilton"
                autoComplete="cc-name"
                value={formik.values.cardholderName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.cardholderName &&
                  Boolean(formik.errors.cardholderName)
                }
                helperText={
                  formik.touched.cardholderName && formik.errors.cardholderName
                }
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                id="cardNumber"
                name="cardNumber"
                label="Card Number"
                required
                placeholder="0000 0000 0000 0000"
                autoComplete="cc-number"
                value={formatCardNumberForDisplay(formik.values.cardNumber)}
                onChange={handleCardNumberChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.cardNumber && Boolean(formik.errors.cardNumber)
                }
                helperText={
                  formik.touched.cardNumber && formik.errors.cardNumber
                }
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                id="expiryDate"
                name="expiryDate"
                label="Expiry Date (MM/YY)"
                required
                placeholder="MM/YY"
                autoComplete="cc-exp"
                value={formatExpiryDateForDisplay(formik.values.expiryDate)}
                onChange={handleExpiryDateChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.expiryDate && Boolean(formik.errors.expiryDate)
                }
                helperText={
                  formik.touched.expiryDate && formik.errors.expiryDate
                }
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                id="cvv"
                name="cvv"
                label="CVV/CVC"
                required
                type="password"
                placeholder="123"
                autoComplete="cc-csc"
                value={formik.values.cvv}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.cvv && Boolean(formik.errors.cvv)}
                helperText={formik.touched.cvv && formik.errors.cvv}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                select
                id="country"
                name="country"
                label="Country/Region"
                required
                autoComplete="country"
                value={formik.values.country}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.country && Boolean(formik.errors.country)}
                helperText={formik.touched.country && formik.errors.country}
              >
                {COUNTRIES.map((option) => (
                  <MenuItem key={option.id} value={option.id}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                id="postalCode"
                name="postalCode"
                label={
                  formik.values.country === "US" ? "ZIP Code" : "Postal Code"
                }
                required
                placeholder={
                  formik.values.country === "US" ? "90210" : "V5K 0A1"
                }
                autoComplete="postal-code"
                value={formik.values.postalCode}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.postalCode && Boolean(formik.errors.postalCode)
                }
                helperText={
                  formik.touched.postalCode && formik.errors.postalCode
                }
              />
            </Grid>
          </Grid>
        </Section>
        <Section>
          <legend>
            <Typography variant="h6" component="h2" gutterBottom>
              Special Requests
            </Typography>
          </legend>
          <TextField
            fullWidth
            multiline
            rows={4}
            id="specialRequests"
            name="specialRequests"
            label="Special Requests"
            placeholder="Type your special requests here"
            value={formik.values.specialRequests}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          />
        </Section>
        <Button
          color="primary"
          variant="contained"
          type="submit"
          disabled={loading || !formik.isValid || !formik.dirty}
          startIcon={
            loading ? <CircularProgress size={24} /> : <ArrowForward />
          }
        >
          {loading ? "Placing Booking..." : "Place Booking"}
        </Button>
      </form>
    </FormContainer>
  );
};
export default CheckoutForm;
