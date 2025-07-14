import { styled } from "@mui/material/styles";
import {
  Box,
  Button,
  CircularProgress,
  Container,
  Grid,
  TextField,
  Typography,
} from "@mui/material";
import * as Yup from "yup";
import { useEffect, useState } from "react";
import { useFormik } from "formik";
import { useAppDispatch, useAppSelector } from "./ReduxHooks.ts";
import { useNavigate } from "react-router";
import { createUser } from "./slices/userSlice.ts";
import { showNotification } from "./slices/notificationSlice.ts";
import { FirebaseError } from "@firebase/util";
import { AuthErrorCodes } from "firebase/auth";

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
  email: Yup.string()
    .email("Invalid email format")
    .required("Please enter email"),
  password: Yup.string()
    .nullable()
    .required("Please enter password")
    .max(256, "Password too long")
    .min(8, "Password too short"),
});

const CreateUser = () => {
  const [loading, setLoading] = useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const loggedIn = useAppSelector((state) => state.user.loggedIn);

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
      phone: "",
      firstName: "",
      lastName: "",
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      setLoading(true);
      try {
        await dispatch(
          createUser({
            email: values.email,
            password: values.password,
            phone: values.phone,
            firstName: values.firstName,
            lastName: values.lastName,
          }),
        ).unwrap();
        setLoading(false);
        navigate("/");
        dispatch(
          showNotification({
            message: "Welcome to AccessTravel!",
            severity: "success",
          }),
        );
      } catch (error) {
        setLoading(false);
        console.log(error);
        if (
          (error as Error).name === "FirebaseError" &&
          (error as FirebaseError).code === AuthErrorCodes.EMAIL_EXISTS
        ) {
          values.email = "";
          dispatch(
            showNotification({
              message:
                "Account already associated with this email. Please log in with your existing account.",
              severity: "warning",
            }),
          );
        } else {
          dispatch(
            showNotification({
              message:
                "Unexpected error occurred during account creation: " +
                (error as Error).message,
              severity: "error",
            }),
          );
        }
      }
    },
  });

  useEffect(() => {
    if (loggedIn) {
      navigate("/");
    }
  });

  return (
    <FormContainer maxWidth="md">
      <Typography variant="h5" component="h1" gutterBottom>
        Create Account
      </Typography>
      <form onSubmit={formik.handleSubmit}>
        <Section>
          <Typography variant="h6" component="h2" gutterBottom>
            Account Information
          </Typography>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                id="email"
                name="email"
                label="Email"
                placeholder="example@website.com"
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
          </Grid>
        </Section>
        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
          <Button
            color="primary"
            variant="contained"
            type="submit"
            disabled={loading || !formik.isValid || !formik.dirty}
            startIcon={loading ? <CircularProgress size={24} /> : <div></div>}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </Button>
        </Box>
      </form>
    </FormContainer>
  );
};

export default CreateUser;
