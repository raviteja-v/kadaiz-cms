import { useState } from "react";
import { useForm, useFieldArray, useWatch, Controller } from "react-hook-form";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Stack,
  TextField,
  Switch,
  Typography,
  Button,
  IconButton,
  Divider,
  CircularProgress,
  Alert,
} from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import { createBannerTechConfig, updateBannerTechConfig } from "../api/banners";

const TEXT_ALIGNS = ["left", "center", "right", "justify"];
const PRESETS = [
  "",
  "top-left",
  "top-center",
  "top-right",
  "center",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

const fieldSx = {
  "& .MuiOutlinedInput-root": { borderRadius: "8px" },
  "& .MuiInputBase-input": { fontSize: 14 },
  "& .MuiInputBase-input::placeholder": { fontSize: 14, opacity: 0.6 },
};

// Self-contained compact switch — thumb stays centred on the track regardless
// of the app's global box-sizing reset (the default small switch drifts low).
const switchSx = {
  width: 38,
  height: 22,
  padding: 0,
  display: "flex",
  // Nudge up so the switch optically centres with the (descender-less) labels.
  transform: "translateY(-5px)",
  "& .MuiSwitch-switchBase": {
    padding: 0,
    margin: "3px",
    "&.Mui-checked": {
      transform: "translateX(16px)",
      color: "#fff",
      "& + .MuiSwitch-track": { backgroundColor: "primary.main", opacity: 1 },
    },
  },
  "& .MuiSwitch-thumb": {
    width: 16,
    height: 16,
    boxShadow: "0 1px 2px rgba(0,0,0,0.25)",
  },
  "& .MuiSwitch-track": {
    borderRadius: 11,
    opacity: 1,
    backgroundColor: "#C9CFE3",
  },
};

const blankStyle = () => ({
  width: "",
  font_size: "",
  font_weight: "",
  color: "#000000",
  text_align: "left",
  line_height: "",
});
const blankPosition = () => ({
  preset: "",
  custom: { top: "", right: "", bottom: "", left: "", transform: "" },
});
const blankImage = () => ({
  id: "",
  width: "",
  height: "",
  z_index: "",
  image_url: "",
  position: { top: "", right: "", bottom: "", left: "", transform: "" },
});

function makeDefaults(domainCode) {
  return {
    type: "",
    deviceType: "mobile",
    domain_code: domainCode || "",
    is_active: true,
    height: "",
    max_width: "",
    background_image: "",
    background_color: "#ffffff",
    space_between: "",
    section_title: { show: false, value: "", style: blankStyle() },
    logo_size: [],
    logo_group_position: {
      top: "",
      right: "",
      bottom: "",
      left: "",
      transform: "",
      gap_between: "",
    },
    title: { show: false, style: blankStyle(), position: blankPosition() },
    sub_text: { show: false, style: blankStyle(), position: blankPosition() },
    left_images: [],
    right_images: [],
    action_button: {
      show: false,
      text: "",
      link: "",
      position: blankPosition(),
      style: {},
    },
  };
}

// Merge an existing tech config raw record onto the default shape.
function buildDefaults(raw, domainCode) {
  const d = makeDefaults(domainCode);
  if (!raw) return d;
  const mergeStyle = (s) => ({ ...d.section_title.style, ...(s || {}) });
  const mergePos = (p) => ({
    preset: p?.preset || "",
    custom: { ...blankPosition().custom, ...(p?.custom || {}) },
  });
  return {
    type: raw.type ?? "",
    deviceType: ["mobile", "web"].includes(raw.deviceType)
      ? raw.deviceType
      : "mobile",
    domain_code: raw.domain_code ?? domainCode ?? "",
    is_active: raw.is_active ?? true,
    height: raw.height ?? "",
    max_width: raw.max_width ?? "",
    background_image: raw.background_image ?? "",
    background_color: raw.background_color || "#ffffff",
    space_between: raw.space_between ?? "",
    section_title: {
      show: !!raw.section_title?.show,
      value: raw.section_title?.value ?? "",
      style: mergeStyle(raw.section_title?.style),
    },
    logo_size: (raw.logo_size || []).map((l) => ({
      id: l.id || "",
      width: l.width || "",
      height: l.height || "",
    })),
    logo_group_position: {
      ...d.logo_group_position,
      ...(raw.logo_group_position || {}),
    },
    title: {
      show: !!raw.title?.show,
      style: mergeStyle(raw.title?.style),
      position: mergePos(raw.title?.position),
    },
    sub_text: {
      show: !!raw.sub_text?.show,
      style: mergeStyle(raw.sub_text?.style),
      position: mergePos(raw.sub_text?.position),
    },
    left_images: (raw.left_images || []).map((i) => ({
      id: i.id || "",
      width: i.width || "",
      height: i.height || "",
      z_index: i.z_index ?? "",
      image_url: i.image_url || "",
      position: { ...blankImage().position, ...(i.position || {}) },
    })),
    right_images: (raw.right_images || []).map((i) => ({
      id: i.id || "",
      width: i.width || "",
      height: i.height || "",
      z_index: i.z_index ?? "",
      image_url: i.image_url || "",
      position: { ...blankImage().position, ...(i.position || {}) },
    })),
    action_button: {
      show: !!raw.action_button?.show,
      text: raw.action_button?.text || "",
      link: raw.action_button?.link || "",
      position: mergePos(raw.action_button?.position),
      style: raw.action_button?.style || {},
    },
  };
}

function SectionTitle({ children, action }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      sx={{ width: "100%", minHeight: 8 }}
    >
      <Typography
        sx={{
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: "0.05em",
          textTransform: "uppercase",
          color: "#9AA0B4",
          lineHeight: 1,
          mr: 2,
        }}
      >
        {children}
      </Typography>
      {action}
    </Stack>
  );
}

function Field({ label, children, sx }) {
  return (
    <Box sx={sx}>
      <Typography
        sx={{
          fontSize: 12,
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

function ShowSwitch({ control, name, label }) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <Stack direction="row" alignItems="center" spacing={1}>
          <Switch
            checked={!!field.value}
            onChange={(e) => field.onChange(e.target.checked)}
            sx={switchSx}
          />
          <Typography
            sx={{
              fontSize: 13,
              fontWeight: 600,
              lineHeight: 1,
              color: field.value ? "primary.main" : "text.secondary",
            }}
          >
            {label}
          </Typography>
        </Stack>
      )}
    />
  );
}

// Text/font styling group (font_size, weight, color, align, line_height, width).
function StyleFields({ register, prefix }) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(3, 1fr)" },
        gap: 1.25,
      }}
    >
      <Field label="Width">
        <TextField
          size="small"
          fullWidth
          placeholder="100%"
          {...register(`${prefix}.width`)}
        />
      </Field>
      <Field label="Font size">
        <TextField
          size="small"
          fullWidth
          placeholder="21px"
          {...register(`${prefix}.font_size`)}
        />
      </Field>
      <Field label="Font weight">
        <TextField
          size="small"
          fullWidth
          placeholder="500"
          {...register(`${prefix}.font_weight`)}
        />
      </Field>
      <Field label="Color">
        <TextField
          size="small"
          type="color"
          fullWidth
          {...register(`${prefix}.color`)}
        />
      </Field>
      <Field label="Text align">
        <TextField
          size="small"
          select
          fullWidth
          slotProps={{ select: { native: true } }}
          {...register(`${prefix}.text_align`)}
        >
          {TEXT_ALIGNS.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </TextField>
      </Field>
      <Field label="Line height">
        <TextField
          size="small"
          fullWidth
          placeholder="25px"
          {...register(`${prefix}.line_height`)}
        />
      </Field>
    </Box>
  );
}

// Preset + custom top/right/bottom/left/transform.
function PositionFields({ register, prefix }) {
  return (
    <Box>
      <Field label="Position preset">
        <TextField
          size="small"
          select
          fullWidth
          slotProps={{ select: { native: true } }}
          {...register(`${prefix}.preset`)}
        >
          {PRESETS.map((p) => (
            <option key={p || "none"} value={p}>
              {p || "None (custom)"}
            </option>
          ))}
        </TextField>
      </Field>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(5, 1fr)" },
          gap: 1,
          mt: 1.25,
        }}
      >
        {["top", "right", "bottom", "left", "transform"].map((k) => (
          <Field key={k} label={k}>
            <TextField
              size="small"
              fullWidth
              {...register(`${prefix}.custom.${k}`)}
            />
          </Field>
        ))}
      </Box>
    </Box>
  );
}

function LogoSizeRows({ control, register }) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "logo_size",
  });
  return (
    <Stack spacing={1}>
      {fields.map((f, i) => (
        <Stack key={f.id} direction="row" spacing={1} alignItems="center">
          <TextField
            size="small"
            placeholder="id"
            sx={{ width: 130 }}
            {...register(`logo_size.${i}.id`)}
          />
          <TextField
            size="small"
            placeholder="width"
            fullWidth
            {...register(`logo_size.${i}.width`)}
          />
          <TextField
            size="small"
            placeholder="height"
            fullWidth
            {...register(`logo_size.${i}.height`)}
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
        onClick={() => append({ id: "", width: "", height: "" })}
        sx={{ alignSelf: "flex-start", color: "primary.main", fontWeight: 600 }}
      >
        Add logo
      </Button>
    </Stack>
  );
}

function ImageGroup({ control, register, name }) {
  const { fields, append, remove } = useFieldArray({ control, name });
  return (
    <Stack spacing={1.5}>
      {fields.map((f, i) => (
        <Box
          key={f.id}
          sx={{ p: 1.5, border: "1px solid #EEF0F6", borderRadius: "8px" }}
        >
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{ mb: 1 }}
          >
            <Typography sx={{ fontSize: 12.5, fontWeight: 600 }}>
              Image {i + 1}
            </Typography>
            <IconButton
              size="small"
              onClick={() => remove(i)}
              sx={{ color: "text.secondary" }}
            >
              <DeleteOutlineRoundedIcon fontSize="small" />
            </IconButton>
          </Stack>
          <Field label="Image URL">
            <TextField
              size="small"
              fullWidth
              placeholder="https://…"
              {...register(`${name}.${i}.image_url`)}
            />
          </Field>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(2, 1fr)",
                sm: "repeat(4, 1fr)",
              },
              gap: 1,
              mt: 1,
            }}
          >
            <Field label="id">
              <TextField
                size="small"
                fullWidth
                {...register(`${name}.${i}.id`)}
              />
            </Field>
            <Field label="width">
              <TextField
                size="small"
                fullWidth
                placeholder="125px"
                {...register(`${name}.${i}.width`)}
              />
            </Field>
            <Field label="height">
              <TextField
                size="small"
                fullWidth
                placeholder="125px"
                {...register(`${name}.${i}.height`)}
              />
            </Field>
            <Field label="z-index">
              <TextField
                size="small"
                type="number"
                fullWidth
                {...register(`${name}.${i}.z_index`)}
              />
            </Field>
          </Box>
          <Typography
            sx={{
              fontSize: 11,
              fontWeight: 600,
              color: "#9AA0B4",
              mt: 1.25,
              mb: 0.5,
            }}
          >
            POSITION
          </Typography>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(2, 1fr)",
                sm: "repeat(5, 1fr)",
              },
              gap: 1,
            }}
          >
            {["top", "right", "bottom", "left", "transform"].map((k) => (
              <Field key={k} label={k}>
                <TextField
                  size="small"
                  fullWidth
                  {...register(`${name}.${i}.position.${k}`)}
                />
              </Field>
            ))}
          </Box>
        </Box>
      ))}
      <Button
        size="small"
        startIcon={<AddRoundedIcon />}
        onClick={() => append(blankImage())}
        sx={{ alignSelf: "flex-start", color: "primary.main", fontWeight: 600 }}
      >
        Add image
      </Button>
    </Stack>
  );
}

function Preview({ values }) {
  const aw = parseFloat(values.max_width);
  const ah = parseFloat(values.height);
  const aspect =
    /px$/.test(values.max_width || "") &&
    /px$/.test(values.height || "") &&
    aw &&
    ah
      ? `${aw} / ${ah}`
      : null;
  const hasImg = !!values.background_image;
  const bg = hasImg
    ? {
        backgroundColor: "#F4F5F9",
        backgroundImage: `url("${values.background_image}")`,
        backgroundSize: "contain",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center",
      }
    : { background: values.background_color || "#EEF1FB" };

  return (
    <Box sx={{ position: "sticky", top: 0 }}>
      <Typography
        sx={{
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: "0.05em",
          textTransform: "uppercase",
          color: "#9AA0B4",
        }}
      >
        Live preview
      </Typography>
      {values.section_title?.show && values.section_title?.value && (
        <Typography sx={{ fontSize: 14, fontWeight: 600, mt: 1 }}>
          {values.section_title.value}
        </Typography>
      )}
      <Box
        sx={{
          mt: 1,
          borderRadius: "8px",
          overflow: "hidden",
          border: "1px solid #EEF0F6",
          width: "100%",
          ...(aspect ? { aspectRatio: aspect } : { height: 140 }),
          minHeight: 90,
          maxHeight: 200,
          ...bg,
        }}
      />
      <Typography sx={{ fontSize: 12.5, color: "text.secondary", mt: 1 }}>
        {values.height || "—"} × {values.max_width || "—"} &middot;{" "}
        {values.deviceType} &middot; {values.is_active ? "Active" : "Inactive"}
      </Typography>
    </Box>
  );
}

export default function TechConfigFormDialog({
  open,
  onClose,
  onSaved,
  domainCode,
  banner = null,
}) {
  const isEdit = !!banner;
  const [submitError, setSubmitError] = useState("");

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: buildDefaults(banner?.raw, domainCode),
  });

  const values = useWatch({ control });

  const handleClose = () => {
    if (isSubmitting) return;
    onClose();
  };

  const onSubmit = async (v) => {
    setSubmitError("");
    const outImg = (i) => ({
      id: i.id || "",
      width: i.width || "",
      height: i.height || "",
      z_index: Number(i.z_index) || 0,
      image_url: i.image_url || "",
      position: i.position,
    });
    const payload = {
      type: v.type,
      deviceType: v.deviceType,
      domain_code: domainCode || v.domain_code,
      is_active: !!v.is_active,
      height: v.height,
      max_width: v.max_width,
      background_image: v.background_image,
      background_color: v.background_color,
      space_between: v.space_between,
      section_title: {
        show: !!v.section_title.show,
        value: v.section_title.value,
        style: v.section_title.style,
      },
      logo_size: (v.logo_size || []).map((l) => ({
        id: l.id || "",
        width: l.width || "",
        height: l.height || "",
      })),
      logo_group_position: v.logo_group_position,
      title: {
        show: !!v.title.show,
        style: v.title.style,
        position: v.title.position,
      },
      sub_text: {
        show: !!v.sub_text.show,
        style: v.sub_text.style,
        position: v.sub_text.position,
      },
      left_images: (v.left_images || []).map(outImg),
      right_images: (v.right_images || []).map(outImg),
      action_button: {
        show: !!v.action_button.show,
        text: v.action_button.text,
        link: v.action_button.link,
        position: v.action_button.position,
        style: v.action_button.style || {},
      },
    };

    try {
      if (isEdit) {
        await updateBannerTechConfig(banner.id, payload);
      } else {
        await createBannerTechConfig(payload);
      }
      reset();
      onSaved();
    } catch (err) {
      setSubmitError(
        err?.response?.data?.message ||
          `Could not ${isEdit ? "update" : "create"} the tech config. Please try again.`,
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
            {isEdit ? "Edit Banner Tech Config" : "Add Banner Tech Config"}
          </Typography>
          <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
            {isEdit ? banner.type : "New tech config"} &middot; {domainCode}
          </Typography>
        </Box>
        <IconButton onClick={handleClose}>
          <CloseRoundedIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Box
          sx={{
            display: "grid",
            gap: 3,
            gridTemplateColumns: { xs: "1fr", md: "1.6fr 1fr" },
            alignItems: "start",
          }}
        >
          <Stack
            spacing={2.5}
            component="form"
            id="tech-config-form"
            onSubmit={handleSubmit(onSubmit)}
            sx={fieldSx}
          >
            {submitError && (
              <Alert severity="error" sx={{ borderRadius: "8px" }}>
                {submitError}
              </Alert>
            )}

            {/* Basics */}
            <SectionTitle>Basics</SectionTitle>
            <Stack direction="row" spacing={1.5}>
              <Field label="Type" sx={{ flexGrow: 1 }}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="home_main_banner"
                  disabled={isEdit}
                  error={!!errors.type}
                  helperText={
                    errors.type?.message ||
                    "Letters, numbers and underscore only"
                  }
                  {...register("type", {
                    required: "Type is required",
                    pattern: {
                      value: /^[A-Za-z0-9_]+$/,
                      message:
                        "No spaces or special characters (underscore allowed)",
                    },
                    // Strip disallowed characters as the user types.
                    onChange: (e) => {
                      const cleaned = e.target.value.replace(
                        /[^A-Za-z0-9_]/g,
                        "",
                      );
                      if (cleaned !== e.target.value) {
                        setValue("type", cleaned, { shouldValidate: true });
                      }
                    },
                  })}
                />
              </Field>
              <Field label="Domain" sx={{ width: 120 }}>
                <TextField size="small" fullWidth value={domainCode} disabled />
              </Field>
            </Stack>
            <Stack direction="row" spacing={1.5} alignItems="flex-end">
              <Field label="Device" sx={{ flexGrow: 1 }}>
                <TextField
                  size="small"
                  select
                  fullWidth
                  slotProps={{ select: { native: true } }}
                  {...register("deviceType")}
                >
                  <option value="mobile">Mobile</option>
                  <option value="web">Web</option>
                </TextField>
              </Field>
              <Field label="Height" sx={{ flexGrow: 1 }}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="250px"
                  {...register("height")}
                />
              </Field>
              <Field label="Max width" sx={{ flexGrow: 1 }}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="1400px / 100%"
                  {...register("max_width")}
                />
              </Field>
              <ShowSwitch control={control} name="is_active" label="Active" />
            </Stack>
            <Stack direction="row" spacing={1.5}>
              <Field label="Background image URL" sx={{ flexGrow: 1 }}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="https://…"
                  {...register("background_image")}
                />
              </Field>
              <Field label="Background color" sx={{ width: 110 }}>
                <TextField
                  size="small"
                  type="color"
                  fullWidth
                  {...register("background_color")}
                />
              </Field>
              <Field label="Space between" sx={{ width: 130 }}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="15px"
                  {...register("space_between")}
                />
              </Field>
            </Stack>

            <Divider />

            {/* Section title */}
            <SectionTitle
              action={
                <ShowSwitch
                  control={control}
                  name="section_title.show"
                  label="Show"
                />
              }
            >
              Section title
            </SectionTitle>
            {values.section_title?.show && (
              <>
                <Field label="Value">
                  <TextField
                    size="small"
                    fullWidth
                    placeholder="Trending Stores"
                    {...register("section_title.value")}
                  />
                </Field>
                <StyleFields register={register} prefix="section_title.style" />
              </>
            )}

            <Divider />

            {/* Logos */}
            <SectionTitle>Logos</SectionTitle>
            <LogoSizeRows control={control} register={register} />
            <Typography
              sx={{ fontSize: 11, fontWeight: 600, color: "#9AA0B4" }}
            >
              LOGO GROUP POSITION
            </Typography>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "repeat(2, 1fr)",
                  sm: "repeat(3, 1fr)",
                },
                gap: 1.25,
              }}
            >
              {[
                "top",
                "right",
                "bottom",
                "left",
                "transform",
                "gap_between",
              ].map((k) => (
                <Field key={k} label={k}>
                  <TextField
                    size="small"
                    fullWidth
                    {...register(`logo_group_position.${k}`)}
                  />
                </Field>
              ))}
            </Box>

            <Divider />

            {/* Title */}
            <SectionTitle
              action={
                <ShowSwitch control={control} name="title.show" label="Show" />
              }
            >
              Title
            </SectionTitle>
            {values.title?.show && (
              <>
                <StyleFields register={register} prefix="title.style" />
                <PositionFields register={register} prefix="title.position" />
              </>
            )}

            <Divider />

            {/* Sub text */}
            <SectionTitle
              action={
                <ShowSwitch
                  control={control}
                  name="sub_text.show"
                  label="Show"
                />
              }
            >
              Sub text
            </SectionTitle>
            {values.sub_text?.show && (
              <>
                <StyleFields register={register} prefix="sub_text.style" />
                <PositionFields register={register} prefix="sub_text.position" />
              </>
            )}

            <Divider />

            {/* Left / right images */}
            <SectionTitle>Left images</SectionTitle>
            <ImageGroup
              control={control}
              register={register}
              name="left_images"
            />
            <SectionTitle>Right images</SectionTitle>
            <ImageGroup
              control={control}
              register={register}
              name="right_images"
            />

            <Divider />

            {/* Action button */}
            <SectionTitle
              action={
                <ShowSwitch
                  control={control}
                  name="action_button.show"
                  label="Show"
                />
              }
            >
              Action button
            </SectionTitle>
            {values.action_button?.show && (
              <>
                <Stack direction="row" spacing={1.5}>
                  <Field label="Text" sx={{ flexGrow: 1 }}>
                    <TextField
                      size="small"
                      fullWidth
                      placeholder="Shop Now"
                      {...register("action_button.text")}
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
                <PositionFields
                  register={register}
                  prefix="action_button.position"
                />
              </>
            )}
          </Stack>

          <Preview values={values} />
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
          form="tech-config-form"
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
              : "Create Tech Config"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
