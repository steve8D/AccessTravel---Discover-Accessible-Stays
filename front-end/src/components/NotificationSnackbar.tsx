import { forwardRef, type SyntheticEvent } from "react";
import Snackbar, { type SnackbarCloseReason } from "@mui/material/Snackbar";
import MuiAlert from "@mui/material/Alert";
import type { AlertProps } from "@mui/material/Alert";
import { useAppSelector, useAppDispatch } from "../ReduxHooks";
import { hideNotification } from "../slices/notificationSlice";

const Alert = forwardRef<HTMLDivElement, AlertProps>(
  function Alert(props, ref) {
    return <MuiAlert elevation={6} ref={ref} variant="filled" {...props} />;
  },
);

const NotificationSnackbar = () => {
  const dispatch = useAppDispatch();
  const { open, message, severity, autoHideDuration } = useAppSelector(
    (state) => state.notification,
  );

  const handleClose = (
    _: Event | SyntheticEvent,
    reason?: SnackbarCloseReason,
  ) => {
    if (reason && reason === "clickaway") {
      return; // Prevent closing on clickaway
    }
    dispatch(hideNotification());
  };

  return (
    <Snackbar
      open={open}
      autoHideDuration={autoHideDuration}
      onClose={handleClose}
      anchorOrigin={{ vertical: "top", horizontal: "center" }} // Adjust position as needed
    >
      <Alert onClose={handleClose} severity={severity} sx={{ width: "100%" }}>
        {message}
      </Alert>
    </Snackbar>
  );
};

export default NotificationSnackbar;
