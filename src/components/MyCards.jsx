import {
  Card,
  Box,
  Typography,
  IconButton,
  Stack,
  Divider,
  Button,
} from "@mui/material";
import MoreHorizRoundedIcon from "@mui/icons-material/MoreHorizRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import ArrowUpwardRoundedIcon from "@mui/icons-material/ArrowUpwardRounded";
import ArrowDownwardRoundedIcon from "@mui/icons-material/ArrowDownwardRounded";
import { card } from "../data/mockData";

function CreditCardVisual() {
  return (
    <Box
      sx={{
        position: "relative",
        borderRadius: 1,
        p: 2.5,
        color: "#fff",
        overflow: "hidden",
        background:
          "linear-gradient(120deg, #3A4CC4 0%, #3156E8 55%, #2C3FB8 100%)",
        boxShadow: "0px 14px 30px rgba(49,86,232,0.4)",
        minHeight: 190,
      }}
    >
      {/* decorative waves */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          opacity: 0.25,
          background:
            "radial-gradient(120px 120px at 90% 10%, rgba(255,255,255,0.35), transparent 60%), radial-gradient(160px 160px at 110% 120%, rgba(255,255,255,0.25), transparent 60%)",
        }}
      />
      <Box sx={{ position: "relative" }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          {/* EMV chip */}
          <Box
            sx={{
              width: 42,
              height: 32,
              borderRadius: 1.2,
              background: "linear-gradient(135deg, #F6D365 0%, #C9A227 100%)",
            }}
          />
          <Typography
            sx={{ fontStyle: "italic", fontWeight: 700, fontSize: 18 }}
          >
            {card.bank}
          </Typography>
        </Stack>

        <Typography
          sx={{ mt: 4, letterSpacing: 2, fontSize: 18, fontWeight: 600 }}
        >
          {card.number}
        </Typography>

        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="flex-end"
          sx={{ mt: 1.5 }}
        >
          <Typography sx={{ fontSize: 14, opacity: 0.9 }}>
            {card.expires}
          </Typography>
          <Typography
            sx={{ fontStyle: "italic", fontWeight: 700, fontSize: 20 }}
          >
            {card.brand}
          </Typography>
        </Stack>
      </Box>
    </Box>
  );
}

export default function MyCards() {
  return (
    <Card sx={{ p: 3 }}>
      <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
        <Typography variant="h6" sx={{ mr: "auto" }}>
          My Cards
        </Typography>
        <IconButton size="small" sx={{ color: "text.secondary" }}>
          <MoreHorizRoundedIcon fontSize="small" />
        </IconButton>
      </Box>

      <CreditCardVisual />

      <Box
        sx={{
          mt: 2.5,
          p: 2,
          borderRadius: 3,
          border: "1px solid #F0F1F6",
        }}
      >
        <Typography sx={{ fontSize: 13, color: "text.secondary", mb: 0.5 }}>
          Your Balance
        </Typography>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Typography sx={{ fontWeight: 700, fontSize: 24 }}>
            {card.balance}
          </Typography>
          <Stack direction="row" alignItems="center" spacing={0.25}>
            <ArrowUpwardRoundedIcon
              sx={{ fontSize: 16, color: "success.main" }}
            />
            <Typography
              sx={{ fontSize: 13, color: "success.main", fontWeight: 600 }}
            >
              {card.up}
            </Typography>
          </Stack>
          <Stack direction="row" alignItems="center" spacing={0.25}>
            <ArrowDownwardRoundedIcon
              sx={{ fontSize: 16, color: "error.main" }}
            />
            <Typography
              sx={{ fontSize: 13, color: "error.main", fontWeight: 600 }}
            >
              {card.down}
            </Typography>
          </Stack>
        </Stack>

        <Divider sx={{ my: 2 }} />

        <Stack direction="row" justifyContent="space-between">
          <Box>
            <Typography sx={{ fontSize: 13, color: "text.secondary", mb: 0.5 }}>
              Currency
            </Typography>
            <Typography sx={{ fontWeight: 600, fontSize: 14 }}>
              {card.currency}
            </Typography>
          </Box>
          <Box>
            <Typography sx={{ fontSize: 13, color: "text.secondary", mb: 0.5 }}>
              Status
            </Typography>
            <Typography sx={{ fontWeight: 600, fontSize: 14 }}>
              {card.status}
            </Typography>
          </Box>
        </Stack>
      </Box>

      <Button
        fullWidth
        startIcon={<AddRoundedIcon />}
        sx={{
          mt: 2,
          py: 1.4,
          color: "primary.main",
          bgcolor: "rgba(49,86,232,0.08)",
          "&:hover": { bgcolor: "rgba(49,86,232,0.14)" },
        }}
      >
        Add New Card
      </Button>
    </Card>
  );
}
