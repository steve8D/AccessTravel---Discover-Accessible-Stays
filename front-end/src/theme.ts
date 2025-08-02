import { createTheme } from "@mui/material/styles";

const sharedFocusStyles = () => ({
  "&:hover": {
    boxShadow: `
      0 0 0 3px #ffffff,
      0 0 0 7px #000000
    `,
  },
  "&:focus-visible": {
    boxShadow: `
      0 0 0 3px #ffffff,
      0 0 0 7px #000000
    `,
  },
});

const theme = createTheme({
  palette: {
    primary: {
      main: "#1A237E",
      light: "#534BAE",
      dark: "#000051",
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#FFAB00",
      light: "#FFD149",
      dark: "#C77C00",
      contrastText: "#000000",
    },
    error: {
      main: "#7e1a23",
    },
    warning: {
      main: "#1a557e",
    },
    info: {
      main: "#1a557e",
    },
    success: {
      main: "#237e1a",
    },
    background: {
      default: "#F7F9FC",
      paper: "#ffffff",
    },
    text: {
      primary: "#333333",
      secondary: "#5c6b7d",
    },
  },
  typography: {
    fontFamily: "'Montserrat', 'Helvetica', 'Arial', sans-serif",
    h1: {
      fontFamily: "'Lora', 'Georgia', serif",
      fontWeight: 700,
      fontSize: "3rem",
      lineHeight: 1.2,
    },
    h2: {
      fontFamily: "'Lora', 'Georgia', serif",
      fontWeight: 700,
      fontSize: "2.5rem",
      lineHeight: 1.3,
    },
    h3: {
      fontFamily: "'Lora', 'Georgia', serif",
      fontWeight: 500,
      fontSize: "2rem",
      lineHeight: 1.4,
    },
    h4: {
      fontFamily: "'Lora', 'Georgia', serif",
      fontWeight: 500,
      fontSize: "1.75rem",
      lineHeight: 1.5,
    },
    body1: {
      fontSize: "1rem",
      lineHeight: 1.6,
    },
    body2: {
      fontSize: "0.875rem",
      lineHeight: 1.5,
    },
    button: {
      textTransform: "none",
      fontWeight: 700,
      letterSpacing: "0.5px",
    },
  },

  shape: {
    borderRadius: 8,
  },

  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          boxShadow: "none",
          padding: "10px 24px",
          "&:hover": {
            boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
          },
          "&.Mui-disabled": {
            color: "#000000",
          },
        },
        containedPrimary: {
          ...sharedFocusStyles(),
        },
        containedSecondary: {
          ...sharedFocusStyles(),
        },
        containedError: {
          ...sharedFocusStyles(),
        },
        outlinedPrimary: {
          ...sharedFocusStyles(),
        },
        outlinedSecondary: {
          ...sharedFocusStyles(),
        },
        outlinedError: {
          ...sharedFocusStyles(),
        },
      },
    },

    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: "#ffffff",
          color: "#333333",
          boxShadow: "0 2px 4px -1px rgba(0,0,0,0.06)",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
          border: "1px solid #E0E0E0",
          transition: "transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out",
          "&:hover": {
            transform: "translateY(-4px)",
            boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
          },
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: "outlined",
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontFamily: "'Montserrat', sans-serif",
          fontWeight: 500,
          transition: "box-shadow 0.2s ease-in-out",
          boxShadow: "none",
          "&:hover": {
            boxShadow: "0 0 0 2px #000000",
          },
          "&:focus-visible": {
            outline: "none",
            boxShadow: "0 0 0 2px #000000",
          },
        },
        colorSecondary: {
          backgroundColor: "#FFF8E1",
          color: "#C77C00",
        },
      },
    },
    MuiCssBaseline: {
      styleOverrides: {
        fieldset: {
          border: "none",
          margin: 0,
          padding: 0,
        },
      },
    },
    MuiSwitch: {
      styleOverrides: {
        root: {
          "&.Mui-disabled": {
            opacity: 1,
          },
        },
        switchBase: {
          "&.Mui-disabled": {
            color: "#9e9e9e",
          },
        },
        track: {
          "&.Mui-disabled": {
            backgroundColor: "#cfd8dc",
          },
        },
      },
    },
    MuiFormControlLabel: {
      styleOverrides: {
        label: {
          "&.Mui-disabled": {
            color: "#666666",
          },
        },
      },
    },
    MuiTypography: {
      styleOverrides: {
        root: {
          "&.Mui-disabled": {
            color: "#666666",
          },
        },
      },
    },
    MuiRating: {
      styleOverrides: {
        iconFilled: {
          color: "#000051",
        },
      },
    },
  },
});

export default theme;
