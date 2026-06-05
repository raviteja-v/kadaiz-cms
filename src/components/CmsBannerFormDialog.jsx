import { useState, useEffect } from "react";
import { useForm, useFieldArray, useWatch, Controller } from "react-hook-form";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Stack,
  TextField,
  MenuItem,
  Switch,
  FormControlLabel,
  Typography,
  Button,
  IconButton,
  Divider,
  Chip,
  CircularProgress,
  Alert,
} from "@mui/material";
import { Tooltip } from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import ContentCopyRoundedIcon from "@mui/icons-material/ContentCopyRounded";
import {
  createBannerCmsConfig,
  updateBannerCmsConfig,
  getBannerCmsConfigs,
  normalizeCmsBanner,
} from "../api/banners";

const effects = [
  "",
  "snowfall",
  "snow_flake",
  "kites",
  "tricolor_balloons",
  "fireworks",
];

// Shared input styling: small radius (<10px) + compact text/placeholder.
const fieldSx = {
  "& .MuiOutlinedInput-root": { borderRadius: "8px" },
  "& .MuiInputBase-input": { fontSize: 14 },
  "& .MuiInputBase-input::placeholder": { fontSize: 14, opacity: 0.6 },
};

function dateToMs(d) {
  if (!d) return "";
  const ms = new Date(d).getTime();
  return Number.isFinite(ms) ? String(ms) : "";
}

// "250px" -> 250 ; "100%" / "" -> null
function parsePx(v) {
  const m = /^(\d+(?:\.\d+)?)px$/.exec(String(v || "").trim());
  return m ? Number(m[1]) : null;
}

// Local "today" as YYYY-MM-DD (for date inputs / min bounds).
function todayStr() {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

// epoch-ms -> YYYY-MM-DD (local), or "" when missing/invalid.
function msToDate(ms) {
  if (!ms) return "";
  const d = new Date(Number(ms));
  if (Number.isNaN(d.getTime())) return "";
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

const EMPTY_DEFAULTS = {
  title: "",
  sub_text: "",
  priority: 1,
  deviceType: "mobile",
  is_active: true,
  background_image: "",
  header_bg_image: "",
  bg_color: "",
  banner_effect_id: "",
  navigation_url: "",
  business_id: "",
  action_button: {
    btn_text: "",
    link: "",
    btn_bg_color: "#4CAF50",
    text_color: "#ffffff",
    font_size: "15px",
  },
  start_date: "",
  end_date: "",
  logos: [],
  left_images: [],
  right_images: [],
};

// Builds form defaults from an existing banner (edit) or a blank form (create).
function buildDefaults(banner, defaultPriority, today) {
  if (!banner) {
    return { ...EMPTY_DEFAULTS, priority: defaultPriority, start_date: today };
  }
  const ab = banner.actionButton || {};
  return {
    title: banner.title || "",
    sub_text: banner.subText || "",
    priority: banner.priority !== "" ? banner.priority : 0,
    deviceType: ["mobile", "web"].includes(banner.deviceType)
      ? banner.deviceType
      : "mobile",
    is_active: !!banner.isActive,
    background_image: banner.backgroundImage || "",
    header_bg_image: banner.headerBgImage || "",
    bg_color: banner.bgColor || "",
    banner_effect_id: banner.bannerEffectId || "",
    navigation_url: banner.navigationUrl || "",
    business_id: banner.businessId || "",
    action_button: {
      btn_text: ab.btn_text || "",
      link: ab.link || "",
      btn_bg_color: ab.btn_bg_color || "#4CAF50",
      text_color: ab.text_color || "#ffffff",
      font_size: ab.font_size || "15px",
    },
    start_date: msToDate(banner.startDate),
    end_date: msToDate(banner.endDate),
    logos: (banner.logos || []).map((l) => ({
      url: l.url || "",
      business_id: l.business_id || "",
      priority: l.priority ?? "",
    })),
    left_images: (banner.leftImages || []).map((i) => ({
      url: i.url || "",
      priority: i.priority ?? "",
    })),
    right_images: (banner.rightImages || []).map((i) => ({
      url: i.url || "",
      priority: i.priority ?? "",
    })),
  };
}

function SectionTitle({ children }) {
  return (
    <Typography
      sx={{
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: "0.05em",
        textTransform: "uppercase",
        color: "#9AA0B4",
      }}
    >
      {children}
    </Typography>
  );
}

// Static label above the control (no animated/floating label).
function Field({ label, children, sx }) {
  return (
    <Box sx={sx}>
      <Typography
        sx={{
          fontSize: 12.5,
          fontWeight: 600,
          color: "text.secondary",
          mb: 0.5,
        }}
      >
        {label}
      </Typography>
      {children}
    </Box>
  );
}

// Repeatable list of image rows (logos carry an extra business_id).
function ImageRows({ control, register, name, withBusiness }) {
  const { fields, append, remove } = useFieldArray({ control, name });
  return (
    <Stack spacing={1}>
      {fields.map((f, i) => (
        <Stack key={f.id} direction="row" spacing={1} alignItems="center">
          <TextField
            size="small"
            placeholder="Image URL"
            fullWidth
            {...register(`${name}.${i}.url`)}
          />
          {withBusiness && (
            <TextField
              size="small"
              placeholder="Business ID"
              sx={{ width: 130 }}
              {...register(`${name}.${i}.business_id`)}
            />
          )}
          <TextField
            size="small"
            type="number"
            placeholder="Pri"
            sx={{ width: 70 }}
            {...register(`${name}.${i}.priority`)}
          />
          <IconButton
            size="small"
            onClick={() => remove(i)}
            sx={{ color: "text.secondary" }}
          >
            <DeleteOutlineRoundedIcon fontSize="small" />
          </IconButton>
        </Stack>
      ))}
      <Button
        size="small"
        startIcon={<AddRoundedIcon />}
        onClick={() =>
          append(
            withBusiness
              ? { url: "", business_id: "", priority: fields.length + 1 }
              : { url: "", priority: fields.length + 1 },
          )
        }
        sx={{ alignSelf: "flex-start", color: "primary.main", fontWeight: 600 }}
      >
        Add image
      </Button>
    </Stack>
  );
}

// Live banner preview built from the current form values.
function Preview({ values, show, aspect }) {
  const hasImg = !!values.background_image;
  const imgBg = hasImg
    ? {
        backgroundColor: "#F4F5F9",
        backgroundImage: `url("${values.background_image}")`,
        backgroundSize: "contain",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center",
      }
    : values.bg_color
      ? { background: values.bg_color }
      : { backgroundColor: "#EEF1FB" };
  const ab = values.action_button || {};
  const hasText =
    (show.title && values.title) ||
    (show.subText && values.sub_text) ||
    (show.actionButton && ab.btn_text);

  return (
    <Box sx={{ position: "sticky", top: 0 }}>
      <SectionTitle>Live preview</SectionTitle>
      <Box
        sx={{
          mt: 1.5,
          borderRadius: "8px",
          overflow: "hidden",
          border: "1px solid #EEF0F6",
        }}
      >
        {/* Image at the tech config's aspect ratio, scaled to fit (contain). */}
        <Box
          sx={{
            width: "100%",
            ...(aspect ? { aspectRatio: aspect } : { height: 140 }),
            minHeight: 90,
            maxHeight: 180,
            ...imgBg,
          }}
        />
        {/* Text below the image */}
        {hasText && (
          <Box sx={{ p: 2, borderTop: "1px solid #EEF0F6" }}>
            {show.title && (
              <Typography
                sx={{ fontSize: 16, fontWeight: 700, lineHeight: 1.3 }}
              >
                {values.title || "Banner title"}
              </Typography>
            )}
            {show.subText && (
              <Typography
                sx={{ fontSize: 13, color: "text.secondary", mt: 0.25 }}
              >
                {values.sub_text || "Banner subtitle text goes here"}
              </Typography>
            )}
            {show.actionButton && ab.btn_text && (
              <Box
                component="span"
                sx={{
                  display: "inline-block",
                  mt: 1.5,
                  px: 2,
                  py: 0.75,
                  borderRadius: "6px",
                  fontWeight: 600,
                  fontSize: ab.font_size || "14px",
                  bgcolor: ab.btn_bg_color || "#4CAF50",
                  color: ab.text_color || "#fff",
                }}
              >
                {ab.btn_text}
              </Box>
            )}
          </Box>
        )}
      </Box>

      <Stack
        direction="row"
        spacing={1}
        sx={{ mt: 1.5, flexWrap: "wrap", gap: 1 }}
      >
        <Chip
          size="small"
          label={`Priority ${values.priority || "—"}`}
          sx={{ bgcolor: "#F2F4FB" }}
        />
        <Chip
          size="small"
          label={values.deviceType || "mobile"}
          sx={{ bgcolor: "#F2F4FB" }}
        />
        <Chip
          size="small"
          label={values.is_active ? "Active" : "Inactive"}
          sx={{
            bgcolor: values.is_active
              ? "rgba(34,197,94,0.12)"
              : "rgba(107,114,128,0.12)",
            color: values.is_active ? "#16A34A" : "#6B7280",
            fontWeight: 600,
          }}
        />
        {values.banner_effect_id && (
          <Chip
            size="small"
            label={values.banner_effect_id}
            sx={{ bgcolor: "#F2F4FB" }}
          />
        )}
      </Stack>
    </Box>
  );
}

export default function CmsBannerFormDialog({
  open,
  onClose,
  onSaved,
  domainCode,
  type,
  tech,
  banner = null,
  defaultPriority = 1,
}) {
  const isEdit = !!banner;
  const [submitError, setSubmitError] = useState("");

  // Only render the sections the tech config actually defines. When the tech
  // config isn't available yet, fall back to showing everything.
  const raw = tech?.raw || {};
  const show = {
    title: tech ? !!raw.title?.show : true,
    subText: tech ? !!raw.sub_text?.show : true,
    logos: tech ? (raw.logo_size?.length || 0) > 0 : true,
    leftImages: tech ? (raw.left_images?.length || 0) > 0 : true,
    rightImages: tech ? (raw.right_images?.length || 0) > 0 : true,
    actionButton: tech ? !!raw.action_button?.show : true,
  };

  // Preview image follows the tech config's declared aspect ratio.
  const aw = parsePx(tech?.maxWidth);
  const ah = parsePx(tech?.height);
  const previewAspect = aw && ah ? `${aw} / ${ah}` : null;

  const today = todayStr();

  // Device type inherited from the tech config (when it declares one).
  const techDeviceType = ["mobile", "web"].includes(raw.deviceType)
    ? raw.deviceType
    : null;

  const initialValues = buildDefaults(banner, defaultPriority, today);
  if (!isEdit && techDeviceType) initialValues.deviceType = techDeviceType;

  const {
    register,
    control,
    handleSubmit,
    getValues,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: initialValues,
  });

  // Allow an existing (already-started) banner to keep its past start date when
  // editing; otherwise the floor is today.
  const originalStart = isEdit ? msToDate(banner.startDate) : "";
  const minStart = originalStart && originalStart < today ? originalStart : today;

  // In create mode, look up the most recent banner for this tech config so the
  // user can copy its content into a fresh banner.
  const [lastBanner, setLastBanner] = useState(null);
  useEffect(() => {
    if (isEdit) return;
    let ignore = false;
    getBannerCmsConfigs({
      domainCode,
      type,
      page: 1,
      limit: 1,
      sortBy: "created_at",
      sortOrder: "desc",
    })
      .then((res) => {
        if (!ignore && res.data?.[0]) setLastBanner(normalizeCmsBanner(res.data[0]));
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [isEdit, domainCode, type]);

  const prefillFromLast = () => {
    if (!lastBanner) return;
    const vals = buildDefaults(lastBanner, defaultPriority, today);
    // Fresh banner: keep next priority + a valid (today-or-later) start window.
    vals.priority = defaultPriority;
    vals.start_date = today;
    if (vals.end_date && vals.end_date < today) vals.end_date = "";
    if (techDeviceType) vals.deviceType = techDeviceType;
    reset(vals);
  };

  // Drives the live preview; useWatch is React-Compiler friendly (unlike watch()).
  const values = useWatch({ control });

  const handleClose = () => {
    if (isSubmitting) return;
    onClose();
  };

  const onSubmit = async (v) => {
    setSubmitError("");
    const payload = {
      domain_code: domainCode,
      type,
      deviceType: v.deviceType,
      is_active: v.is_active,
      priority: Number(v.priority) || 0,
      title: v.title,
      sub_text: v.sub_text,
      background_image: v.background_image,
      header_bg_image: v.header_bg_image,
      bg_color: v.bg_color,
      business_id: v.business_id,
      navigation_url: v.navigation_url,
      banner_effect_id: v.banner_effect_id,
      logos: (v.logos || [])
        .filter((l) => l.url)
        .map((l) => ({
          url: l.url,
          business_id: l.business_id || "",
          priority: Number(l.priority) || 0,
        })),
      left_images: (v.left_images || [])
        .filter((i) => i.url)
        .map((i) => ({ url: i.url, priority: Number(i.priority) || 0 })),
      right_images: (v.right_images || [])
        .filter((i) => i.url)
        .map((i) => ({ url: i.url, priority: Number(i.priority) || 0 })),
      action_button: {
        btn_text: v.action_button.btn_text,
        btn_bg_color: v.action_button.btn_bg_color,
        text_color: v.action_button.text_color,
        font_size: v.action_button.font_size,
        link: v.action_button.link,
      },
      start_date: dateToMs(v.start_date),
      end_date: dateToMs(v.end_date),
    };

    try {
      if (isEdit) {
        await updateBannerCmsConfig(banner.id, payload);
      } else {
        await createBannerCmsConfig(payload);
      }
      reset();
      onSaved();
    } catch (err) {
      setSubmitError(
        err?.response?.data?.message ||
          `Could not ${isEdit ? "update" : "create"} the banner. Please try again.`,
      );
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="lg"
      fullWidth
      slotProps={{ paper: { sx: { borderRadius: "8px" } } }}
    >
      <DialogTitle sx={{ display: "flex", alignItems: "center", pr: 1.5 }}>
        <Box sx={{ flexGrow: 1 }}>
          <Typography sx={{ fontSize: 18, fontWeight: 700 }}>
            {isEdit ? "Edit CMS Banner" : "Add CMS Banner"}
          </Typography>
          <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
            {type} &middot; {domainCode}
          </Typography>
        </Box>
        {!isEdit && lastBanner && (
          <Tooltip title="Copy from last banner">
            <IconButton
              onClick={prefillFromLast}
              sx={{
                mr: 0.5,
                color: "primary.main",
                bgcolor: "rgba(49,86,232,0.08)",
                "&:hover": { bgcolor: "rgba(49,86,232,0.16)" },
              }}
            >
              <ContentCopyRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
        <IconButton onClick={handleClose}>
          <CloseRoundedIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Box
          sx={{
            display: "grid",
            gap: 3,
            gridTemplateColumns: { xs: "1fr", md: "1.5fr 1fr" },
            alignItems: "start",
          }}
        >
          {/* Form */}
          <Stack
            spacing={2}
            component="form"
            id="cms-banner-form"
            onSubmit={handleSubmit(onSubmit)}
            sx={fieldSx}
          >
            {submitError && (
              <Alert severity="error" sx={{ borderRadius: "8px" }}>
                {submitError}
              </Alert>
            )}

            <SectionTitle>Basics</SectionTitle>
            <Stack direction="row" spacing={1.5}>
              <Field label="Type" sx={{ flexGrow: 1 }}>
                <TextField size="small" fullWidth value={type} disabled />
              </Field>
              <Field label="Domain" sx={{ width: 130 }}>
                <TextField size="small" fullWidth value={domainCode} disabled />
              </Field>
            </Stack>
            {show.title && (
              <Field label="Title">
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Enter banner title"
                  {...register("title")}
                />
              </Field>
            )}
            {show.subText && (
              <Field label="Sub text">
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Enter sub text"
                  {...register("sub_text")}
                />
              </Field>
            )}
            <Stack direction="row" spacing={1.5} alignItems="flex-end">
              <Field label="Priority" sx={{ width: 110 }}>
                <TextField
                  size="small"
                  type="number"
                  fullWidth
                  error={!!errors.priority}
                  {...register("priority", {
                    valueAsNumber: true,
                    min: { value: 0, message: "≥ 0" },
                  })}
                />
              </Field>
              <Controller
                name="deviceType"
                control={control}
                render={({ field }) => (
                  <Field label="Device" sx={{ flexGrow: 1 }}>
                    <TextField size="small" select fullWidth {...field}>
                      <MenuItem value="mobile">Mobile</MenuItem>
                      <MenuItem value="web">Web</MenuItem>
                    </TextField>
                  </Field>
                )}
              />
              <Controller
                name="is_active"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    sx={{ ml: 0, mb: 0.5, whiteSpace: "nowrap" }}
                    control={
                      <Switch
                        checked={field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                      />
                    }
                    label="Active"
                  />
                )}
              />
            </Stack>

            <SectionTitle>Appearance</SectionTitle>
            <Field label="Background image URL">
              <TextField
                size="small"
                fullWidth
                placeholder="https://…"
                {...register("background_image")}
              />
            </Field>
            <Field label="Header background image URL">
              <TextField
                size="small"
                fullWidth
                placeholder="https://…"
                {...register("header_bg_image")}
              />
            </Field>
            <Field label="Background color / gradient">
              <TextField
                size="small"
                fullWidth
                placeholder="#1C75BC or linear-gradient(…)"
                {...register("bg_color")}
              />
            </Field>
            <Controller
              name="banner_effect_id"
              control={control}
              render={({ field }) => (
                <Field label="Banner effect">
                  <TextField size="small" select fullWidth {...field}>
                    {effects.map((e) => (
                      <MenuItem key={e || "none"} value={e}>
                        {e || "None"}
                      </MenuItem>
                    ))}
                  </TextField>
                </Field>
              )}
            />

            <SectionTitle>Links</SectionTitle>
            <Stack direction="row" spacing={1.5}>
              <Field label="Navigation URL" sx={{ flexGrow: 1 }}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="/category/…"
                  {...register("navigation_url")}
                />
              </Field>
              <Field label="Business ID" sx={{ flexGrow: 1 }}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="business-123"
                  {...register("business_id")}
                />
              </Field>
            </Stack>

            {show.actionButton && (
              <>
                <SectionTitle>Action button</SectionTitle>
                <Stack direction="row" spacing={1.5}>
                  <Field label="Button text" sx={{ flexGrow: 1 }}>
                    <TextField
                      size="small"
                      fullWidth
                      placeholder="Shop Now"
                      {...register("action_button.btn_text")}
                    />
                  </Field>
                  <Field label="Link" sx={{ flexGrow: 1 }}>
                    <TextField
                      size="small"
                      fullWidth
                      placeholder="/shop"
                      {...register("action_button.link")}
                    />
                  </Field>
                </Stack>
                <Stack direction="row" spacing={1.5}>
                  <Field label="BG color" sx={{ width: 90 }}>
                    <TextField
                      size="small"
                      type="color"
                      fullWidth
                      {...register("action_button.btn_bg_color")}
                    />
                  </Field>
                  <Field label="Text color" sx={{ width: 90 }}>
                    <TextField
                      size="small"
                      type="color"
                      fullWidth
                      {...register("action_button.text_color")}
                    />
                  </Field>
                  <Field label="Font size" sx={{ width: 110 }}>
                    <TextField
                      size="small"
                      fullWidth
                      placeholder="15px"
                      {...register("action_button.font_size")}
                    />
                  </Field>
                </Stack>
              </>
            )}

            <SectionTitle>Schedule</SectionTitle>
            <Stack direction="row" spacing={1.5} alignItems="flex-start">
              <Field label="Start date" sx={{ flexGrow: 1 }}>
                <TextField
                  size="small"
                  type="date"
                  fullWidth
                  error={!!errors.start_date}
                  helperText={errors.start_date?.message}
                  slotProps={{ htmlInput: { min: minStart } }}
                  {...register("start_date", {
                    required: "Start date is required",
                    validate: (v) =>
                      !v ||
                      v >= minStart ||
                      "Start date cannot be in the past",
                  })}
                />
              </Field>
              <Field label="End date" sx={{ flexGrow: 1 }}>
                <TextField
                  size="small"
                  type="date"
                  fullWidth
                  error={!!errors.end_date}
                  helperText={errors.end_date?.message}
                  slotProps={{
                    htmlInput: { min: getValues("start_date") || minStart },
                  }}
                  {...register("end_date", {
                    validate: (v) => {
                      if (!v) return true;
                      if (v < minStart) return "End date cannot be in the past";
                      const start = getValues("start_date");
                      if (start && v < start)
                        return "End date must be after start date";
                      return true;
                    },
                  })}
                />
              </Field>
            </Stack>

            {(show.logos || show.leftImages || show.rightImages) && <Divider />}
            {show.logos && (
              <Box>
                <SectionTitle>Logos</SectionTitle>
                <Box sx={{ mt: 1 }}>
                  <ImageRows
                    control={control}
                    register={register}
                    name="logos"
                    withBusiness
                  />
                </Box>
              </Box>
            )}
            {show.leftImages && (
              <Box>
                <SectionTitle>Left images</SectionTitle>
                <Box sx={{ mt: 1 }}>
                  <ImageRows
                    control={control}
                    register={register}
                    name="left_images"
                  />
                </Box>
              </Box>
            )}
            {show.rightImages && (
              <Box>
                <SectionTitle>Right images</SectionTitle>
                <Box sx={{ mt: 1 }}>
                  <ImageRows
                    control={control}
                    register={register}
                    name="right_images"
                  />
                </Box>
              </Box>
            )}
          </Stack>

          {/* Preview */}
          <Preview values={values} show={show} aspect={previewAspect} />
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button
          onClick={handleClose}
          sx={{ color: "text.secondary" }}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          form="cms-banner-form"
          variant="contained"
          disabled={isSubmitting}
          startIcon={
            isSubmitting ? (
              <CircularProgress size={16} sx={{ color: "#fff" }} />
            ) : isEdit ? null : (
              <AddRoundedIcon />
            )
          }
        >
          {isSubmitting
            ? isEdit
              ? "Saving…"
              : "Creating…"
            : isEdit
              ? "Save Changes"
              : "Create Banner"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
