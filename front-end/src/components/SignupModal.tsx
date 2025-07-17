import {
  Box,
  Button,
  CircularProgress,
  Grid,
  TextField,
  Typography,
  Modal,
  IconButton,
  Link,
} from "@mui/material";
import * as Yup from "yup";
import { useState, type ChangeEvent } from "react";
import { useFormik } from "formik";
import { useAppDispatch } from "../ReduxHooks.ts";
import { createUser } from "../slices/userSlice.ts";
import { showNotification } from "../slices/notificationSlice.ts";
import { FirebaseError } from "@firebase/util";
import { AuthErrorCodes } from "firebase/auth";
import CloseIcon from "@mui/icons-material/Close";

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: {
    xs: "90%",
    sm: 500,
    md: 600,
  },
  maxHeight: "90vh",
  overflowY: "auto",
  bgcolor: "background.paper",
  boxShadow: 24,
  p: {
    xs: 2,
    sm: 3,
    md: 4,
  },
  borderRadius: 2,
};

const validationSchema = Yup.object({
  firstName: Yup.string().required("First name is required"),
  lastName: Yup.string().required("Last name is required"),
  email: Yup.string()
    .email("Enter a valid email")
    .required("Email is required"),
  password: Yup.string()
    .required("Please enter password")
    .min(8, "Password must be at least 8 characters"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password"), undefined], "Passwords must match")
    .required("Please confirm your password"),
  phone: Yup.string()
    .matches(/^\d{10}$/, "Phone number must be 10 digits")
    .required("Phone number is required"),
});

interface SignupModalProps {
  open: boolean;
  onClose: () => void;
  onSwitchToLogin: () => void;
}

const SignupModal = ({ open, onClose, onSwitchToLogin }: SignupModalProps) => {
  const [loading, setLoading] = useState(false);
  const dispatch = useAppDispatch();

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
      confirmPassword: "",
      phone: "",
      firstName: "",
      lastName: "",
    },
    validationSchema: validationSchema,
    onSubmit: async (values, { resetForm }) => {
      setLoading(true);
      try {
        await dispatch(createUser(values)).unwrap();

        onClose();
        dispatch(
          showNotification({
            message: "Welcome to AccessTravel! Your account has been created.",
            severity: "success",
          }),
        );
        resetForm();
      } catch (error) {
        if (
          (error as Error).name === "FirebaseError" &&
          (error as FirebaseError).code === AuthErrorCodes.EMAIL_EXISTS
        ) {
          dispatch(
            showNotification({
              message: "An account with this email already exists.",
              severity: "warning",
            }),
          );
        } else {
          console.error("Account creation failed:", error);
          dispatch(
            showNotification({
              message: "An unexpected error occurred during account creation.",
              severity: "error",
            }),
          );
        }
      } finally {
        setLoading(false);
      }
    },
  });

  const handleClose = () => {
    onClose();
    formik.resetForm();
  };

  const handlePhoneNumberChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const curentRawValue = formik.values.phone;
    const newInputValue = e.target.value;
    let newRawDigits = newInputValue.replace(/\D/g, "");

    if (
      newRawDigits === curentRawValue &&
      newInputValue.length < formik.values.phone.length
    ) {
      newRawDigits = newRawDigits.slice(0, -1);
    }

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
    <Modal
      open={open}
      onClose={handleClose}
      aria-labelledby="signup-modal-title"
    >
      <Box sx={modalStyle}>
        <IconButton
          aria-label="close"
          onClick={handleClose}
          sx={{
            position: "absolute",
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon />
        </IconButton>
        <Typography id="signup-modal-title" variant="h6" component="h2">
          Create Account
        </Typography>
        <Typography variant="body2" sx={{ mr: "auto" }}>
          Already have an account?{" "}
          <Link component="button" variant="body2" onClick={onSwitchToLogin}>
            Log In
          </Link>
        </Typography>
        <form onSubmit={formik.handleSubmit}>
          <Grid container spacing={2} sx={{ mt: 2 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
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
            <Grid size={{ xs: 12, sm: 6 }}>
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

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                id="phone"
                name="phone"
                label="Phone (Optional)"
                type="tel"
                value={formatPhoneNumberForDisplay(formik.values.phone)}
                onChange={handlePhoneNumberChange}
                onBlur={formik.handleBlur}
                error={formik.touched.phone && Boolean(formik.errors.phone)}
                helperText={formik.touched.phone && formik.errors.phone}
              />
            </Grid>
            <Grid />
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                id="email"
                name="email"
                label="Email"
                type="email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.email && Boolean(formik.errors.email)}
                helperText={formik.touched.email && formik.errors.email}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                id="password"
                name="password"
                label="Password"
                type="password"
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.password && Boolean(formik.errors.password)
                }
                helperText={formik.touched.password && formik.errors.password}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                id="confirmPassword"
                name="confirmPassword"
                label="Confirm Password"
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
          <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 3 }}>
            <Button onClick={handleClose} sx={{ mr: 1 }}>
              Cancel
            </Button>
            <Button
              color="primary"
              variant="contained"
              type="submit"
              disabled={loading || !formik.isValid || !formik.dirty}
            >
              {loading ? <CircularProgress size={24} /> : "Sign Up"}
            </Button>
          </Box>
        </form>
      </Box>
    </Modal>
  );
};

export default SignupModal;
