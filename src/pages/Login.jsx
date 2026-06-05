import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import {
  Box,
  Card,
  Typography,
  TextField,
  Button,
  InputAdornment,
  IconButton,
  Stack,
  Checkbox,
  FormControlLabel,
  Alert,
  CircularProgress,
} from "@mui/material";
import BoltRoundedIcon from "@mui/icons-material/BoltRounded";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import { useAuth } from "../auth/AuthContext";

function BrandPanel() {
  return (
    <Box
      sx={{
        display: { xs: "none", md: "flex" },
        flexDirection: "column",
        position: "relative",
        overflow: "hidden",
        width: { md: "46%", lg: "50%" },
        p: { md: 5, lg: 7 },
        color: "#fff",
        background:
          "linear-gradient(150deg, #2C3FB8 0%, #3156E8 45%, #4263EB 100%)",
      }}
    >
      {/* decorative blurred orbs */}
      <Box
        sx={{
          position: "absolute",
          width: 360,
          height: 360,
          top: -120,
          right: -100,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,255,255,0.30), transparent 65%)",
        }}
      />
      <Box
        sx={{
          position: "absolute",
          width: 300,
          height: 300,
          bottom: -110,
          left: -80,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,255,255,0.18), transparent 65%)",
        }}
      />

      <Box sx={{ position: "relative", zIndex: 1 }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 3,
              display: "grid",
              placeItems: "center",
              bgcolor: "rgba(255,255,255,0.18)",
            }}
          >
            <BoltRoundedIcon />
          </Box>
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: 22,
              letterSpacing: "-0.3px",
            }}
          >
            Kadaiz CMS
          </Typography>
        </Stack>
      </Box>

      <Box sx={{ position: "relative", zIndex: 1, mt: "auto" }}>
        <Typography
          sx={{
            fontSize: { md: 34, lg: 42 },
            fontWeight: 700,
            lineHeight: 1.15,
            letterSpacing: "-1px",
            mb: 2,
          }}
        >
          Run your store,
          <br />
          effortlessly.
        </Typography>
        <Typography sx={{ fontSize: 16, opacity: 0.85, maxWidth: 420, mb: 4 }}>
          Manage products, orders and content for your ecommerce storefront from
          one powerful, premium dashboard.
        </Typography>

        <Stack spacing={2}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2.5,
                display: "grid",
                placeItems: "center",
                bgcolor: "rgba(255,255,255,0.16)",
              }}
            >
              <TrendingUpRoundedIcon fontSize="small" />
            </Box>
            <Typography sx={{ fontSize: 15, opacity: 0.92 }}>
              Real-time sales &amp; catalog insights
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2.5,
                display: "grid",
                placeItems: "center",
                bgcolor: "rgba(255,255,255,0.16)",
              }}
            >
              <ShieldOutlinedIcon fontSize="small" />
            </Box>
            <Typography sx={{ fontSize: 15, opacity: 0.92 }}>
              Secure role-based access for your team
            </Typography>
          </Stack>
        </Stack>
      </Box>
    </Box>
  );
}

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");

  const from = location.state?.from?.pathname || "/";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { username: "", password: "" },
  });

  const onSubmit = async (values) => {
    setServerError("");
    try {
      await login(values);
      navigate(from, { replace: true });
    } catch (err) {
      const status = err?.response?.status;
      if (status === 401 || status === 400) {
        setServerError("Invalid username or password. Please try again.");
      } else {
        setServerError(
          err?.response?.data?.message ||
            "Something went wrong. Please try again later.",
        );
      }
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        bgcolor: "background.default",
      }}
    >
      <BrandPanel />

      {/* Form side */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: { xs: 2.5, sm: 4 },
        }}
      >
        <Card
          sx={{
            width: "100%",
            maxWidth: 420,
            p: { xs: 3, sm: 5 },
            boxShadow: "0px 12px 40px rgba(0,0,0,0.06)",
          }}
        >
          {/* small logo for mobile where brand panel is hidden */}
          <Box
            sx={{
              display: { xs: "flex", md: "none" },
              alignItems: "center",
              gap: 1.5,
              mb: 3,
            }}
          >
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2.5,
                display: "grid",
                placeItems: "center",
                color: "#fff",
                background: "linear-gradient(135deg, #3156E8, #5B7BF0)",
              }}
            >
              <BoltRoundedIcon fontSize="small" />
            </Box>
            <Typography sx={{ fontWeight: 700, fontSize: 20 }}>
              Kadaiz CMS
            </Typography>
          </Box>

          <Typography variant="h5" sx={{ mb: 0.75 }}>
            Welcome back
          </Typography>
          <Typography sx={{ color: "text.secondary", mb: 3.5 }}>
            Sign in to your store admin panel.
          </Typography>

          {serverError && (
            <Alert severity="error" sx={{ mb: 2.5, borderRadius: 3 }}>
              {serverError}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Typography sx={{ fontSize: 14, fontWeight: 600, mb: 1 }}>
              Username
            </Typography>
            <TextField
              fullWidth
              placeholder="Enter your username"
              autoComplete="username"
              error={!!errors.username}
              helperText={errors.username?.message}
              sx={{ mb: 2.5 }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonOutlineRoundedIcon
                        sx={{ color: "text.secondary" }}
                      />
                    </InputAdornment>
                  ),
                },
              }}
              {...register("username", { required: "Username is required" })}
            />

            <Typography sx={{ fontSize: 14, fontWeight: 600, mb: 1 }}>
              Password
            </Typography>
            <TextField
              fullWidth
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              autoComplete="current-password"
              error={!!errors.password}
              helperText={errors.password?.message}
              sx={{ mb: 2.5 }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlinedIcon sx={{ color: "text.secondary" }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword((s) => !s)}
                        edge="end"
                        size="small"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                      >
                        {showPassword ? (
                          <VisibilityOffOutlinedIcon fontSize="small" />
                        ) : (
                          <VisibilityOutlinedIcon fontSize="small" />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
              {...register("password", { required: "Password is required" })}
            />

            <Box sx={{ mb: 3 }}>
              <FormControlLabel
                control={<Checkbox size="small" defaultChecked />}
                label={
                  <Typography sx={{ fontSize: 14, color: "text.secondary" }}>
                    Remember me
                  </Typography>
                }
              />
            </Box>

            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={isSubmitting}
              sx={{ py: 1.5, fontSize: 15 }}
            >
              {isSubmitting ? (
                <CircularProgress size={22} sx={{ color: "#fff" }} />
              ) : (
                "Sign In"
              )}
            </Button>
          </Box>
        </Card>
      </Box>
    </Box>
  );
}
