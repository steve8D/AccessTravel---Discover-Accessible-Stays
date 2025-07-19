import React, { useState, type ChangeEvent } from "react";
import {
  Container,
  Typography,
  Grid,
  TextField,
  Button,
  Snackbar,
  Alert,
  CircularProgress,
  Box,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { Save } from "@mui/icons-material";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useAppSelector } from "./ReduxHooks.ts";

const FormContainer = styled(Container)(({ theme }) => ({
  marginTop: theme.spacing(5),
  marginBottom: theme.spacing(5),
  padding: theme.spacing(3),
  backgroundColor: theme.palette.background.paper,
  borderRadius: theme.shape.borderRadius,
  boxShadow: theme.shadows[3],
}));

const Section = styled("div")(({ theme }) => ({
  marginBottom: theme.spacing(4),
}));

const validationSchema = Yup.object({
  firstName: Yup.string().required("First name is required"),
  lastName: Yup.string().required("Last name is required"),
  phone: Yup.string()
    .matches(/^\d{10}$/, "Phone number must be 10 digits")
    .required("Phone number is required"),
  currentPassword: Yup.string().when("newPassword", (newPassword, schema) => {
    return newPassword[0]
      ? schema.required("Current password is required to set a new one")
      : schema;
  }),
  newPassword: Yup.string()
    // TODO: Add same password validation requirements as signup form
    .nullable(),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("newPassword")], "Passwords must match")
    .nullable(),
});

const ManageAccount = () => {
  const [loading, setLoading] = useState(false);
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const user = useAppSelector((state) => state.user.user);
  const { loggedIn } = useAppSelector((state) => state.user);

  const formik = useFormik({
    initialValues: {
      firstName: user.firstName ? user.firstName : "",
      lastName: user.lastName ? user.lastName : "",
      phone: user.phone ? user.phone.toString() : "",
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      setLoading(true);
      // TODO: Replace with actual API call to update user details
      await new Promise((resolve) => setTimeout(resolve, 1500));
      console.log("Updated values:", {
        firstName: values.firstName,
        lastName: values.lastName,
        phone: values.phone,
      });

      setLoading(false);
      setOpenSnackbar(true);
      formik.setFieldValue("currentPassword", "");
      formik.setFieldValue("newPassword", "");
      formik.setFieldValue("confirmPassword", "");
    },
  });

  if (!loggedIn) return null;

  const handleSnackbarClose = (
    _event?: React.SyntheticEvent | Event,
    reason?: string,
  ) => {
    if (reason === "clickaway") {
      return;
    }
    setOpenSnackbar(false);
  };

  const handlePhoneNumberChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const newInputValue = e.target.value;
    const newRawDigits = newInputValue.replace(/\D/g, "");
    const limitedDigits = newRawDigits.slice(0, 10);
    formik.setFieldValue("phone", limitedDigits);
  };

  const formatPhoneNumberForDisplay = (digits: string): string => {
    if (!digits) return "";
    const areaCode = digits.slice(0, 3);
    const middle = digits.slice(3, 6);
    const last = digits.slice(6, 10);

    if (digits.length > 6) {
      return `(${areaCode}) ${middle}-${last}`;
    } else if (digits.length > 3) {
      return `(${areaCode}) ${middle}`;
    } else {
      return digits;
    }
  };

  return (
    <FormContainer maxWidth="md">
      <Snackbar
        open={openSnackbar}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity="success"
          sx={{ width: "100%" }}
        >
          Account details saved successfully!
        </Alert>
      </Snackbar>
      <Typography variant="h5" component="h1" gutterBottom>
        Manage Account
      </Typography>

      <form onSubmit={formik.handleSubmit}>
        <Section>
          <Typography variant="h6" component="h2" gutterBottom>
            Personal Information
          </Typography>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                id="firstName"
                name="firstName"
                label="First Name"
                value={formik.values.firstName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.firstName && Boolean(formik.errors.firstName)
                }
                helperText={formik.touched.firstName && formik.errors.firstName}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                id="lastName"
                name="lastName"
                label="Last Name"
                value={formik.values.lastName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.lastName && Boolean(formik.errors.lastName)
                }
                helperText={formik.touched.lastName && formik.errors.lastName}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                id="phone"
                name="phone"
                label="Phone Number"
                placeholder="(123) 456-7890"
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
          <Typography variant="h6" component="h2" gutterBottom>
            Change Password
          </Typography>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                id="currentPassword"
                name="currentPassword"
                label="Current Password"
                type="password"
                value={formik.values.currentPassword}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.currentPassword &&
                  Boolean(formik.errors.currentPassword)
                }
                helperText={
                  formik.touched.currentPassword &&
                  formik.errors.currentPassword
                }
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                id="newPassword"
                name="newPassword"
                label="New Password"
                type="password"
                value={formik.values.newPassword}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.newPassword &&
                  Boolean(formik.errors.newPassword)
                }
                helperText={
                  formik.touched.newPassword && formik.errors.newPassword
                }
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                id="confirmPassword"
                name="confirmPassword"
                label="Confirm New Password"
                type="password"
                value={formik.values.confirmPassword}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.confirmPassword &&
                  Boolean(formik.errors.confirmPassword)
                }
                helperText={
                  formik.touched.confirmPassword &&
                  formik.errors.confirmPassword
                }
              />
            </Grid>
          </Grid>
        </Section>
        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
          <Button
            color="primary"
            variant="contained"
            type="submit"
            disabled={loading || !formik.isValid || !formik.dirty}
            startIcon={loading ? <CircularProgress size={24} /> : <Save />}
          >
            {loading ? "Saving..." : "Save Changes"}
          </Button>
        </Box>
      </form>
    </FormContainer>
  );
};

export default ManageAccount;
