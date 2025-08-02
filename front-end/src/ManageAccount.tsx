import { useEffect, useState, type ChangeEvent } from "react";
import {
  Container,
  Typography,
  Grid,
  TextField,
  Button,
  CircularProgress,
  Box,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { Save } from "@mui/icons-material";
import { useFormik, type FormikValues } from "formik";
import * as Yup from "yup";
import { useAppSelector, useAppDispatch } from "./ReduxHooks.ts";
import { showNotification } from "./slices/notificationSlice.ts";
import { updateUserPassword, updateUserProfile } from "./slices/userSlice.ts";
import {
  getDigitsFromPhoneInput,
  formatPhoneNumberForDisplay,
} from "./utilities.ts";
import AccountLinksBlock from "./components/AccountLinksBlock.tsx";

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
    .min(8, "Password must be at least 8 characters")
    .nullable(),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("newPassword")], "Passwords must match")
    .when("newPassword", (newPassword, schema) => {
      return newPassword[0]
        ? schema.required("Please confirm your new password")
        : schema;
    }),
});

const ManageAccount = () => {
  const [loading, setLoading] = useState(false);
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.user.user);
  const { loggedIn } = useAppSelector((state) => state.user);

  useEffect(() => {
    document.title = "Manage Account | AccessTravel";
  }, []);

  const dispatchUserProfile = async ({
    firstName,
    lastName,
    phone,
  }: FormikValues) =>
    await dispatch(
      updateUserProfile({
        uid: user.uid,
        firstName,
        lastName,
        phone,
      }),
    ).unwrap();

  const dispatchUserPassword = async ({
    currentPassword,
    newPassword,
  }: FormikValues) =>
    await dispatch(
      updateUserPassword({
        currentPassword,
        newPassword,
      }),
    ).unwrap();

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

      try {
        let passwordUpdated = false;
        if (values.newPassword) {
          await dispatchUserPassword({
            currentPassword: values.currentPassword,
            newPassword: values.newPassword,
          });
          passwordUpdated = true;
        }

        if (!loggedIn) return null;

        await dispatchUserProfile(values);

        const profileMessage = "Account details saved successfully!";
        const passwordMessage = "Your password has been updated.";
        const finalMessage = passwordUpdated
          ? `${profileMessage} ${passwordMessage}`
          : profileMessage;

        dispatch(
          showNotification({
            message: finalMessage,
            severity: "success",
          }),
        );
        formik.resetForm({
          values: {
            ...values,
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
          },
        });
      } catch (error) {
        let errorMessage = "An unexpected error occurred.";
        if (typeof error === "string") {
          errorMessage = error;
        }

        dispatch(
          showNotification({
            message: errorMessage,
            severity: "error",
          }),
        );
      } finally {
        setLoading(false);
      }
    },
  });
  const isPasswordBeingEdited = Boolean(formik.values.newPassword);

  if (!loggedIn) return null;

  const handlePhoneNumberChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const newDigits = getDigitsFromPhoneInput(
      e.target.value,
      formik.values.phone,
    );
    formik.setFieldValue("phone", newDigits);
  };

  return (
    <>
      <FormContainer maxWidth="md" role="form">
        <Typography variant="h5" component="h1" gutterBottom>
          Manage Account
        </Typography>

        <form onSubmit={formik.handleSubmit}>
          <Section>
            <legend>
              <Typography variant="h6" component="h2" gutterBottom>
                Personal Information
              </Typography>
            </legend>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  fullWidth
                  id="firstName"
                  name="firstName"
                  label="First Name"
                  required
                  autoComplete="given-name"
                  value={formik.values.firstName}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.firstName && Boolean(formik.errors.firstName)
                  }
                  helperText={
                    formik.touched.firstName && formik.errors.firstName
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  fullWidth
                  id="lastName"
                  name="lastName"
                  label="Last Name"
                  required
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
                  required
                  placeholder="(123) 456-7890"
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
                Change Password
              </Typography>
            </legend>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  fullWidth
                  id="currentPassword"
                  name="currentPassword"
                  label="Current Password"
                  type="password"
                  required={isPasswordBeingEdited}
                  autoComplete="current-password"
                  value={formik.values.currentPassword}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    (formik.touched.currentPassword ||
                      formik.touched.newPassword) &&
                    Boolean(formik.errors.currentPassword)
                  }
                  helperText={
                    (formik.touched.currentPassword ||
                      formik.touched.newPassword) &&
                    formik.errors.currentPassword
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  fullWidth
                  id="newPassword"
                  data-testid="new-password"
                  name="newPassword"
                  label="New Password"
                  type="password"
                  required={isPasswordBeingEdited}
                  autoComplete="new-password"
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
                  datatype="confirm-password"
                  name="confirmPassword"
                  label="Confirm New Password"
                  type="password"
                  required={isPasswordBeingEdited}
                  autoComplete="new-password"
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
      <AccountLinksBlock current="account" />
    </>
  );
};

export default ManageAccount;
