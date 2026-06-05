import { useState, useEffect, useCallback } from "react";
import {
  useParams,
  useLocation,
  useNavigate,
  Link as RouterLink,
} from "react-router-dom";
import {
  Box,
  Card,
  Typography,
  Stack,
  Chip,
  Divider,
  Breadcrumbs,
  Link as MuiLink,
  IconButton,
  Tooltip,
  Button,
  Alert,
  Skeleton,
  Pagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  CircularProgress,
} from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import ImageRoundedIcon from "@mui/icons-material/ImageRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import AddPhotoAlternateRoundedIcon from "@mui/icons-material/AddPhotoAlternateRounded";
import Header from "../components/Header";
import CmsBannerFormDialog from "../components/CmsBannerFormDialog";
import {
  getBannerCmsConfigs,
  normalizeCmsBanner,
  getBannerTechConfigs,
  normalizeBanner,
  deleteBannerCmsConfig,
} from "../api/banners";

function humanizeType(type) {
  if (!type) return "";
  return type
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function formatDate(ms) {
  if (!ms) return "—";
  return new Date(ms).toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// "250px" -> 250 ; "100%" / "" -> null
function parsePx(v) {
  const m = /^(\d+(?:\.\d+)?)px$/.exec(String(v || "").trim());
  return m ? Number(m[1]) : null;
}

// Background styling for the preview: real images are scaled DOWN to fit
// (contain) and centred on a neutral letterbox; colours/gradients fill.
function previewBg(banner) {
  if (banner.backgroundImage) {
    return {
      backgroundColor: "#F4F5F9",
      backgroundImage: `url("${banner.backgroundImage}")`,
      backgroundSize: "contain",
      backgroundRepeat: "no-repeat",
      backgroundPosition: "center",
    };
  }
  if (banner.bgColor && /gradient/i.test(banner.bgColor)) {
    return { backgroundImage: banner.bgColor };
  }
  return { backgroundColor: banner.bgColor || "#EEF1FB" };
}

const gridSx = {
  display: "grid",
  gap: 2.5,
  gridTemplateColumns: {
    xs: "1fr",
    sm: "repeat(2, 1fr)",
    lg: "repeat(3, 1fr)",
    xl: "repeat(4, 1fr)",
  },
};

function StatusChip({ active }) {
  return (
    <Chip
      label={active ? "Active" : "Inactive"}
      size="small"
      sx={{
        fontWeight: 600,
        fontSize: 12,
        borderRadius: 2,
        color: active ? "#16A34A" : "#6B7280",
        bgcolor: active ? "rgba(34,197,94,0.12)" : "rgba(107,114,128,0.12)",
      }}
    />
  );
}

function DetailItem({ label, children }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        sx={{
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: "0.04em",
          textTransform: "uppercase",
          color: "#9AA0B4",
          mb: 0.5,
        }}
      >
        {label}
      </Typography>
      {typeof children === "string" ? (
        <Typography noWrap sx={{ fontSize: 14, fontWeight: 600 }}>
          {children}
        </Typography>
      ) : (
        children
      )}
    </Box>
  );
}

// Horizontal summary of the tech config the user drilled into.
function TechDetailsRow({ tech, domainCode, type }) {
  const title =
    tech?.name || tech?.sectionTitle || humanizeType(tech?.type || type) || "—";

  return (
    <Card sx={{ p: { xs: 2, sm: 2.5 }, mb: 3 }}>
      <Stack
        direction="row"
        alignItems="center"
        spacing={4}
        sx={{ flexWrap: "wrap", gap: 2 }}
      >
        {/* <Box
          sx={{
            width: 46,
            height: 46,
            borderRadius: 2.5,
            display: 'grid',
            placeItems: 'center',
            bgcolor: 'rgba(49,86,232,0.08)',
            color: 'primary.main',
            flexShrink: 0,
          }}
        >
          <ImageRoundedIcon />
        </Box> */}

        <Box sx={{ minWidth: 160 }}>
          <Typography sx={{ fontSize: 16, fontWeight: 700, lineHeight: 1.3 }}>
            {title}
          </Typography>
          <Typography
            sx={{
              fontSize: 12.5,
              color: "text.secondary",
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            }}
          >
            {tech?.type || type}
          </Typography>
        </Box>

        <Divider
          orientation="vertical"
          flexItem
          sx={{ display: { xs: "none", md: "block" } }}
        />

        <DetailItem label="Domain">{tech?.domainCode || domainCode}</DetailItem>
        <DetailItem label="Size (H × W)">
          {tech ? `${tech.height || "—"} × ${tech.maxWidth || "—"}` : "—"}
        </DetailItem>
        <DetailItem label="Display order">
          {tech?.displayOrder !== "" && tech?.displayOrder != null
            ? String(tech.displayOrder)
            : "—"}
        </DetailItem>
        <DetailItem label="Updated on">
          {formatDate(tech?.updatedAt)}
        </DetailItem>
        <DetailItem label="Status">
          <StatusChip active={!!tech?.isActive} />
        </DetailItem>
      </Stack>
    </Card>
  );
}

function CmsBannerCard({ banner, onEdit, onView, onDelete, previewAspect }) {
  const title =
    banner.title ||
    banner.name ||
    (banner.priority !== "" ? `Banner #${banner.priority}` : "Untitled banner");

  const stop = (fn) => (e) => {
    e.stopPropagation();
    fn(banner);
  };

  return (
    <Card
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
        boxShadow: "none",
        border: "1px solid #EEF0F6",
        transition: "box-shadow .2s ease, transform .2s ease",
        "&:hover": {
          boxShadow: "0px 8px 24px rgba(17,24,39,0.06)",
          transform: "translateY(-2px)",
        },
      }}
    >
      {/* Preview: image scaled to fit the tech config's aspect ratio, centred. */}
      <Box
        sx={{
          position: "relative",
          width: "100%",
          ...(previewAspect ? { aspectRatio: previewAspect } : { height: 120 }),
          minHeight: 90,
          maxHeight: 150,
          borderBottom: "1px solid #EEF0F6",
          ...previewBg(banner),
        }}
      >
        <Box sx={{ position: "absolute", top: 10, left: 10 }}>
          <Chip
            label={`Priority ${banner.priority || "—"}`}
            size="small"
            sx={{
              fontWeight: 600,
              fontSize: 11.5,
              bgcolor: "rgba(255,255,255,0.9)",
              color: "text.primary",
            }}
          />
        </Box>
        <Box sx={{ position: "absolute", top: 10, right: 10 }}>
          <StatusChip active={banner.isActive} />
        </Box>
      </Box>

      <Box
        sx={{
          p: 2.25,
          display: "flex",
          flexDirection: "column",
          gap: 1.25,
          flexGrow: 1,
        }}
      >
        <Box>
          <Typography
            noWrap
            sx={{ fontSize: 15, fontWeight: 700, lineHeight: 1.3 }}
          >
            {title}
          </Typography>
          {banner.subText && (
            <Typography
              sx={{
                fontSize: 13,
                color: "text.secondary",
                lineHeight: 1.4,
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {banner.subText}
            </Typography>
          )}
        </Box>

        <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 0.75 }}>
          {banner.bannerEffectId && (
            <Chip
              icon={<AutoAwesomeRoundedIcon sx={{ fontSize: 14 }} />}
              label={banner.bannerEffectId}
              size="small"
              sx={{
                fontSize: 11.5,
                bgcolor: "#F2F4FB",
                color: "text.secondary",
              }}
            />
          )}
          {banner.tags.slice(0, 2).map((t) => (
            <Chip
              key={t}
              label={t}
              size="small"
              sx={{
                fontSize: 11.5,
                bgcolor: "#F2F4FB",
                color: "text.secondary",
              }}
            />
          ))}
        </Stack>

        <Box sx={{ flexGrow: 1 }} />
        <Divider sx={{ borderColor: "#F2F4F8" }} />

        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography
              sx={{
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                color: "#9AA0B4",
              }}
            >
              Active window
            </Typography>
            <Typography noWrap sx={{ fontSize: 13, fontWeight: 500 }}>
              {formatDate(banner.startDate)} – {formatDate(banner.endDate)}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
            <Tooltip title="View">
              <IconButton
                size="small"
                onClick={stop(onView)}
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: 2,
                  color: "text.secondary",
                  border: "1px solid #EEF0F6",
                  "&:hover": { bgcolor: "#F5F6FA", color: "text.primary" },
                }}
              >
                <VisibilityOutlinedIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Edit">
              <IconButton
                size="small"
                onClick={stop(onEdit)}
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: 2,
                  color: "text.secondary",
                  border: "1px solid #EEF0F6",
                  "&:hover": { bgcolor: "#F5F6FA", color: "text.primary" },
                }}
              >
                <EditOutlinedIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete">
              <IconButton
                size="small"
                onClick={stop(onDelete)}
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: 2,
                  color: "text.secondary",
                  border: "1px solid #EEF0F6",
                  "&:hover": {
                    bgcolor: "rgba(239,68,68,0.08)",
                    color: "error.main",
                    borderColor: "rgba(239,68,68,0.3)",
                  },
                }}
              >
                <DeleteOutlineRoundedIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
          </Stack>
        </Stack>
      </Box>
    </Card>
  );
}

export default function BannerCmsConfig() {
  const { domainCode, type } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [tech, setTech] = useState(location.state?.techConfig || null);
  const [rows, setRows] = useState([]);
  const [pageCount, setPageCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editBanner, setEditBanner] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Backfill the tech config detail row on refresh / direct navigation.
  useEffect(() => {
    if (tech) return;
    let ignore = false;
    getBannerTechConfigs({ domainCode, type, page: 1, limit: 1 })
      .then((res) => {
        if (!ignore && res.data?.[0]) setTech(normalizeBanner(res.data[0]));
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [tech, domainCode, type]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getBannerCmsConfigs({
        domainCode,
        type,
        page,
        limit: 12,
      });
      setRows((res.data || []).map(normalizeCmsBanner));
      setPageCount(res.pagination?.total_pages ?? 0);
    } catch (err) {
      setRows([]);
      setPageCount(0);
      setError(
        err?.response?.data?.message ||
          "Could not load CMS banners. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [domainCode, type, page]);

  useEffect(() => {
    // Data-sync effect: fetchData owns its loading/error state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
  }, [fetchData]);

  const nextPriority = rows.length
    ? Math.max(...rows.map((r) => Number(r.priority) || 0)) + 1
    : 1;

  const openCreate = () => {
    setEditBanner(null);
    setFormOpen(true);
  };

  const openEdit = (banner) => {
    setEditBanner(banner);
    setFormOpen(true);
  };

  const handleSaved = () => {
    const wasCreate = !editBanner;
    setFormOpen(false);
    setEditBanner(null);
    // New banners land on page 1; edits stay on the current page.
    if (wasCreate && page !== 1) setPage(1);
    else fetchData();
  };

  const requestDelete = (banner) => {
    setDeleteError("");
    setDeleteTarget(banner);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteBannerCmsConfig(deleteTarget.id);
      setDeleteTarget(null);
      // Step back a page if we just removed the last item on it.
      if (rows.length === 1 && page > 1) setPage((p) => p - 1);
      else fetchData();
    } catch (err) {
      setDeleteError(
        err?.response?.data?.message ||
          "Could not delete the banner. Please try again.",
      );
    } finally {
      setDeleting(false);
    }
  };

  // All cards on this page share one tech config, so derive the preview aspect
  // ratio once from its declared height / max width (when both are fixed px).
  const techW = parsePx(tech?.maxWidth);
  const techH = parsePx(tech?.height);
  const previewAspect = techW && techH ? `${techW} / ${techH}` : null;

  return (
    <Box>
      <Header
        title="Banner CMS Config"
        onBack={() => navigate("/banner-config")}
      />

      <Breadcrumbs sx={{ mb: 2.5, fontSize: 14 }}>
        <MuiLink
          component={RouterLink}
          to="/banner-config"
          underline="hover"
          sx={{ color: "text.secondary" }}
        >
          Banner Tech Config
        </MuiLink>
        <Typography
          sx={{ fontSize: 14, fontWeight: 600, color: "text.primary" }}
        >
          {tech?.name || tech?.sectionTitle || humanizeType(type)}
        </Typography>
      </Breadcrumbs>

      <TechDetailsRow tech={tech} domainCode={domainCode} type={type} />

      <Stack direction="row" alignItems="center" sx={{ mb: 2 }}>
        <Typography variant="h6" sx={{ mr: "auto" }}>
          CMS Banners
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddPhotoAlternateRoundedIcon />}
          onClick={openCreate}
          sx={{
            py: 0.75,
            fontSize: 13,
            "& .MuiButton-startIcon > *": { fontSize: 18 },
          }}
        >
          Add CMS Banner
        </Button>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2.5, borderRadius: 3 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={gridSx}>
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton
              key={i}
              variant="rounded"
              height={260}
              sx={{ borderRadius: 3 }}
            />
          ))}
        </Box>
      ) : rows.length === 0 ? (
        <Card
          sx={{
            py: 8,
            textAlign: "center",
            border: "1.5px dashed #D9DCE6",
            boxShadow: "none",
            bgcolor: "#FBFCFE",
          }}
        >
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              display: "grid",
              placeItems: "center",
              mx: "auto",
              mb: 1.5,
              bgcolor: "rgba(49,86,232,0.10)",
              color: "primary.main",
            }}
          >
            <ImageRoundedIcon />
          </Box>
          <Typography variant="h6" sx={{ mb: 0.5 }}>
            No CMS banners yet
          </Typography>
          <Typography sx={{ color: "text.secondary", mb: 3 }}>
            No CMS banners are configured for this tech config.
          </Typography>
          <Button
            variant="contained"
            startIcon={<ImageRoundedIcon />}
            onClick={openCreate}
            sx={{ mx: "auto" }}
          >
            Add CMS Banner
          </Button>
        </Card>
      ) : (
        <Box sx={gridSx}>
          {rows.map((banner) => (
            <CmsBannerCard
              key={banner.id}
              banner={banner}
              onEdit={openEdit}
              onView={openEdit}
              onDelete={requestDelete}
              previewAspect={previewAspect}
            />
          ))}
        </Box>
      )}

      {!loading && pageCount > 1 && (
        <Stack alignItems="center" sx={{ mt: 3 }}>
          <Pagination
            count={pageCount}
            page={page}
            onChange={(_e, p) => setPage(p)}
            color="primary"
            shape="rounded"
          />
        </Stack>
      )}

      {formOpen && (
        <CmsBannerFormDialog
          open={formOpen}
          onClose={() => {
            setFormOpen(false);
            setEditBanner(null);
          }}
          onSaved={handleSaved}
          domainCode={domainCode}
          type={type}
          tech={tech}
          banner={editBanner}
          defaultPriority={nextPriority}
        />
      )}

      <Dialog
        open={!!deleteTarget}
        onClose={() => !deleting && setDeleteTarget(null)}
        slotProps={{ paper: { sx: { borderRadius: "10px", maxWidth: 420 } } }}
      >
        <DialogTitle sx={{ fontWeight: 700, fontSize: 18 }}>
          Delete CMS banner?
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ fontSize: 14 }}>
            This will permanently delete{" "}
            <Box component="span" sx={{ fontWeight: 600, color: "text.primary" }}>
              {deleteTarget?.title ||
                deleteTarget?.name ||
                (deleteTarget?.priority !== ""
                  ? `Banner #${deleteTarget?.priority}`
                  : "this banner")}
            </Box>
            . This action cannot be undone.
          </DialogContentText>
          {deleteError && (
            <Alert severity="error" sx={{ mt: 2, borderRadius: "8px" }}>
              {deleteError}
            </Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button
            onClick={() => setDeleteTarget(null)}
            disabled={deleting}
            sx={{ color: "text.secondary" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={confirmDelete}
            disabled={deleting}
            startIcon={
              deleting ? (
                <CircularProgress size={16} sx={{ color: "#fff" }} />
              ) : (
                <DeleteOutlineRoundedIcon />
              )
            }
          >
            {deleting ? "Deleting…" : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
