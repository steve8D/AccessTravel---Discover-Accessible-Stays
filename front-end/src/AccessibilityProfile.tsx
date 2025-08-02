import {
  Box,
  Paper,
  Typography,
  FormControlLabel,
  FormGroup,
  Checkbox,
  Button,
  Divider,
} from "@mui/material";
import { useAppDispatch, useAppSelector } from "./ReduxHooks.ts";
import {
  fetchAccessProfile,
  saveAccessProfile,
  setProfile,
} from "./slices/a11yProfileSlice";
import {
  topAccessibilityFilters,
  additionalAccessibilityFilters,
} from "./data/accessibilityFeatures";
import { useEffect } from "react";
import { useNavigate } from "react-router";
import { showNotification } from "./slices/notificationSlice.ts";
import AccountLinksBlock from "./components/AccountLinksBlock.tsx";

const AccessProfilePage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { profile, isLoading, error } = useAppSelector(
    (state) => state.accessibilityProfile,
  );
  const user = useAppSelector((state) => state.user.user);
  useEffect(() => {
    if (user?.uid) {
      dispatch(fetchAccessProfile(user.uid));
    }
  }, [user?.uid, dispatch]);

  useEffect(() => {
    document.title = "Accessibility Profile | AccessTravel";
  }, []);

  const categoryEmojis = { bathroom: "🚽", room: "🛏️", hotel: "🏨" } as const;
  const all = [...topAccessibilityFilters, ...additionalAccessibilityFilters];
  const grouped = all.reduce<
    Record<string, { emoji: string; feats: [string, string][] }>
  >((acc, pair) => {
    const [key] = pair;
    const [cat] = key.split(".");
    acc[cat] ??= {
      emoji: categoryEmojis[cat as keyof typeof categoryEmojis],
      feats: [],
    };
    acc[cat].feats.push(pair);
    return acc;
  }, {});

  const handleToggle = (key: string, checked: boolean) => {
    const next = checked
      ? [...profile, key]
      : profile.filter((k: string) => k !== key);
    dispatch(setProfile(next));
  };

  const handleSave = async () => {
    if (user?.uid) {
      try {
        await dispatch(saveAccessProfile({ uid: user.uid, profile })).unwrap();
        dispatch(
          showNotification({
            message: "Accessibility profile saved!",
            severity: "success",
          }),
        );
        await dispatch(fetchAccessProfile(user.uid));
      } catch {
        dispatch(
          showNotification({
            message: "Failed to save accessibility profile.",
            severity: "error",
          }),
        );
      }
    }
  };

  return (
    <>
      <Box sx={{ maxWidth: 600, mx: "auto", my: 4, px: 2 }} role="form">
        <Typography variant="h4" component={"h1"} gutterBottom>
          Create a custom Accessibility Profile
        </Typography>
        <Typography variant="body1" sx={{ mb: 3 }}>
          Select any accessibility features you wish to look for in hotels. This
          step is <strong>optional</strong> and you can turn it on/off during
          search anytime.
        </Typography>

        <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
          {Object.entries(grouped).map(([cat, { emoji, feats }]) => (
            <Box
              key={cat}
              component="fieldset"
              sx={{ mb: 3, border: "none", p: 0 }}
            >
              <Typography component="h2" variant="h6" sx={{ mb: 1 }}>
                {emoji} {cat[0].toUpperCase() + cat.slice(1)}
              </Typography>
              <FormGroup>
                {feats.map(([key, label]) => (
                  <FormControlLabel
                    key={key}
                    control={
                      <Checkbox
                        checked={profile.includes(key)}
                        onChange={(e) => handleToggle(key, e.target.checked)}
                      />
                    }
                    label={label}
                  />
                ))}
              </FormGroup>
            </Box>
          ))}
        </Paper>

        <Divider sx={{ mb: 2 }} />
        <Box sx={{ display: "flex", gap: 2 }}>
          <Button variant="outlined" onClick={() => navigate(-1)}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleSave} disabled={isLoading}>
            Save
          </Button>
        </Box>

        {error && (
          <Typography color="error" variant="body2" sx={{ mt: 2 }}>
            {error}
          </Typography>
        )}
      </Box>
      <AccountLinksBlock current="access" />
    </>
  );
};

export default AccessProfilePage;
