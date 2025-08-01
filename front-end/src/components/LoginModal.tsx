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
import { useState } from "react";
import { useFormik } from "formik";
import { useAppDispatch } from "../ReduxHooks.ts";
import { loginUser } from "../slices/userSlice.ts";
import { FirebaseError } from "@firebase/util";
import { AuthErrorCodes } from "firebase/auth";
import { showNotification } from "../slices/notificationSlice.ts";
import CloseIcon from "@mui/icons-material/Close";

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: {
    xs: "90%",
    sm: 500,
    md: 500,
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
  email: Yup.string()
    .email("Invalid email format")
    .required("Please enter email"),
  password: Yup.string()
    .nullable()
    .required("Please enter password")
    .min(8, "Password too short"),
});

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  onSwitchToSignup: () => void;
}

const LoginModal = ({ open, onClose, onSwitchToSignup }: LoginModalProps) => {
  const [loading, setLoading] = useState(false);
  const dispatch = useAppDispatch();

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema: validationSchema,
    onSubmit: async (values, { resetForm }) => {
      setLoading(true);
      try {
        await dispatch(
          loginUser({ email: values.email, password: values.password }),
        ).unwrap();

        onClose();
        dispatch(
          showNotification({
            message: "Welcome back!",
            severity: "success",
          }),
        );
        resetForm();
      } catch (error) {
        if (
          (error as Error).name === "FirebaseError" &&
          (error as FirebaseError).code ===
            AuthErrorCodes.INVALID_LOGIN_CREDENTIALS
        ) {
          dispatch(
            showNotification({
              message: "Wrong email or password.",
              severity: "warning",
            }),
          );
        } else {
          console.log(error);
          dispatch(
            showNotification({
              message: "An unexpected error occurred during login.",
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

  return (
    <Modal
      open={open}
      onClose={handleClose}
      aria-labelledby="login-modal-title"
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
        <Typography id="login-modal-title" variant="h6" component="h1">
          Login
        </Typography>
        <Typography variant="body2" sx={{ mr: "auto" }}>
          No account?{" "}
          <Link component="button" variant="body2" onClick={onSwitchToSignup}>
            Sign Up
          </Link>
        </Typography>
        <form onSubmit={formik.handleSubmit}>
          <div role="group" aria-labelledby="login-modal-title">
            <Grid container spacing={2} sx={{ mt: 2 }}>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  id="email"
                  name="email"
                  label="Email"
                  required
                  autoComplete="email"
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
                  required
                  type="password"
                  autoComplete="current-password"
                  value={formik.values.password}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.password && Boolean(formik.errors.password)
                  }
                  helperText={formik.touched.password && formik.errors.password}
                />
              </Grid>
            </Grid>
          </div>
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
              {loading ? <CircularProgress size={24} /> : "Log In"}
            </Button>
          </Box>
        </form>
      </Box>
    </Modal>
  );
};

export default LoginModal;
