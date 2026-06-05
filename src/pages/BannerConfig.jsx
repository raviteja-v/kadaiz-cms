import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Card,
  Tabs,
  Tab,
  Typography,
  Button,
  Stack,
  TextField,
  MenuItem,
  Chip,
  Alert,
  IconButton,
  Tooltip,
  InputAdornment,
  Popover,
  Badge,
  Divider,
  Pagination,
  Skeleton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  CircularProgress,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import AddPhotoAlternateRoundedIcon from "@mui/icons-material/AddPhotoAlternateRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import ImageRoundedIcon from "@mui/icons-material/ImageRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import Header from "../components/Header";
import TechConfigFormDialog from "../components/TechConfigFormDialog";
import {
  getBannerTechConfigs,
  getBannerCmsConfigs,
  deleteBannerTechConfig,
  normalizeBanner,
  DOMAIN_CODES,
} from "../api/banners";

// Tabs in the requested display order, each resolving to a domain_code.
const categories = [
  "Home",
  "Grocery",
  "BPC",
  "Home & Kitchen",
  "Appliances",
  "Health & Wellness",
  "Electronics",
  "Fashion",
];

const defaultFilters = {
  type: "",
  deviceType: "web", // default view
  isActive: "",
  sortBy: "created_at",
  sortOrder: "asc",
};

// Our theme hardcodes 10px vertical padding on Buttons, so we override it here
// to get genuinely compact header buttons.
function compactBtn(variant) {
  return {
    py: 0.5,
    px: 1.5,
    minHeight: 34,
    fontSize: 13,
    lineHeight: 1.5,
    "& .MuiButton-startIcon": { mr: 0.5 },
    "& .MuiButton-startIcon > *": { fontSize: 18 },
    ...(variant === "outlined" && {
      borderColor: "#E4E7F0",
      color: "text.primary",
      bgcolor: "#fff",
      "&:hover": { borderColor: "#C9CFE3", bgcolor: "#FAFBFD" },
    }),
  };
}

function formatDate(ms) {
  if (!ms) return "—";
  const d = new Date(ms);
  return d.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatusChip({ active }) {
  return (
    <Chip
      label={active ? "Active" : "Inactive"}
      size="small"
      sx={{
        fontWeight: 600,
        fontSize: 12.5,
        borderRadius: 2,
        color: active ? "#16A34A" : "#6B7280",
        bgcolor: active ? "rgba(34,197,94,0.12)" : "rgba(107,114,128,0.12)",
      }}
    />
  );
}

// "home_main_banner" -> "Home Main Banner"
function humanizeType(type) {
  if (!type) return "";
  return type
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function MetaItem({ label, value }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        sx={{
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: "0.04em",
          textTransform: "uppercase",
          color: "#9AA0B4",
          mb: 0.25,
        }}
      >
        {label}
      </Typography>
      <Typography noWrap sx={{ fontSize: 13.5, fontWeight: 500 }}>
        {value}
      </Typography>
    </Box>
  );
}

function CardIconButton({ title, onClick, danger, children }) {
  return (
    <Tooltip title={title}>
      <IconButton
        size="small"
        onClick={onClick}
        sx={{
          width: 34,
          height: 34,
          borderRadius: 2,
          color: "text.secondary",
          border: "1px solid #EEF0F6",
          "&:hover": danger
            ? {
                bgcolor: "rgba(239,68,68,0.08)",
                color: "error.main",
                borderColor: "rgba(239,68,68,0.3)",
              }
            : { bgcolor: "#F5F6FA", color: "text.primary" },
        }}
      >
        {children}
      </IconButton>
    </Tooltip>
  );
}

function BannerCard({ banner, onEdit, onOpen, onDelete }) {
  const title =
    banner.name ||
    banner.sectionTitle ||
    humanizeType(banner.type) ||
    "Untitled banner";

  const stop = (fn) => (e) => {
    e.stopPropagation();
    fn(banner);
  };

  return (
    <Card
      onClick={() => onOpen(banner)}
      sx={{
        p: 2.5,
        display: "flex",
        flexDirection: "column",
        gap: 1.75,
        height: "100%",
        cursor: "pointer",
        boxShadow: "none",
        border: "1px solid #EEF0F6",
        transition: "box-shadow .2s ease, transform .2s ease",
        "&:hover": {
          boxShadow: "0px 8px 24px rgba(17,24,39,0.06)",
          transform: "translateY(-2px)",
          borderColor: "#DDE1EC",
        },
      }}
    >
      <Stack direction="row" alignItems="flex-start" spacing={1.5}>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography
            noWrap
            sx={{ fontSize: 15, fontWeight: 700, lineHeight: 1.3 }}
          >
            {title}
          </Typography>
          <Typography
            noWrap
            sx={{
              fontSize: 12.5,
              color: "text.secondary",
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            }}
          >
            {banner.type || "—"}
          </Typography>
        </Box>
        <StatusChip active={banner.isActive} />
      </Stack>

      <Divider sx={{ borderColor: "#F2F4F8" }} />

      <Box sx={{ flexGrow: 1 }} />

      <Stack direction="row" alignItems="center" spacing={1.5}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 1.5,
            flexGrow: 1,
            minWidth: 0,
          }}
        >
          <MetaItem
            label="Size (H × W)"
            value={`${banner.height || "—"} × ${banner.maxWidth || "—"}`}
          />
          <MetaItem label="Updated on" value={formatDate(banner.updatedAt)} />
        </Box>

        <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
          <CardIconButton title="View CMS banners" onClick={stop(onOpen)}>
            <VisibilityOutlinedIcon sx={{ fontSize: 18 }} />
          </CardIconButton>
          <CardIconButton title="Edit" onClick={stop(onEdit)}>
            <EditOutlinedIcon sx={{ fontSize: 18 }} />
          </CardIconButton>
          <CardIconButton title="Delete" onClick={stop(onDelete)} danger>
            <DeleteOutlineRoundedIcon sx={{ fontSize: 18 }} />
          </CardIconButton>
        </Stack>
      </Stack>
    </Card>
  );
}

// Responsive card grid shared by the loading skeletons and the cards.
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

const statusLabels = { true: "Active", false: "Inactive" };

// Active "filters" shown as removable chips / counted in the badge.
// Device is represented by the toggle group; sort is a preference — both excluded.
function activeFilterChips(f) {
  const chips = [];
  if (f.type) chips.push({ key: "type", label: `Type: ${f.type}` });
  if (f.isActive !== "")
    chips.push({ key: "isActive", label: statusLabels[f.isActive] });
  return chips;
}

export default function BannerConfig() {
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);
  const [filters, setFilters] = useState(defaultFilters);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 12,
  });

  // Filter popover state + a staged "draft" applied on click.
  const [anchorEl, setAnchorEl] = useState(null);
  const [draft, setDraft] = useState(defaultFilters);

  const [rows, setRows] = useState([]);
  const [pageCount, setPageCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Add/Edit form + delete confirmation state.
  const [formOpen, setFormOpen] = useState(false);
  const [editBanner, setEditBanner] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [cmsCount, setCmsCount] = useState(null);
  const [checkingCms, setCheckingCms] = useState(false);

  const domainCode = DOMAIN_CODES[categories[tab]];
  const chips = activeFilterChips(filters);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getBannerTechConfigs({
        domainCode,
        page: paginationModel.page + 1, // API is 1-indexed
        limit: paginationModel.pageSize,
        type: filters.type,
        deviceType: filters.deviceType,
        isActive: filters.isActive,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
      });
      setRows((res.data || []).map(normalizeBanner));
      setPageCount(res.pagination?.total_pages ?? 0);
    } catch (err) {
      setRows([]);
      setPageCount(0);
      setError(
        err?.response?.data?.message ||
          "Could not load banner configurations. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [domainCode, paginationModel.page, paginationModel.pageSize, filters]);

  useEffect(() => {
    // Data-sync effect: fetchData owns its loading/error state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
  }, [fetchData]);

  // Reset to the first page whenever the tab or any filter changes.
  const resetToFirstPage = () =>
    setPaginationModel((m) => (m.page === 0 ? m : { ...m, page: 0 }));

  const handleTabChange = (_e, v) => {
    setTab(v);
    setFilters(defaultFilters);
    resetToFirstPage();
  };

  const openFilters = (e) => {
    setDraft(filters); // seed the popover with currently applied filters
    setAnchorEl(e.currentTarget);
  };
  const closeFilters = () => setAnchorEl(null);

  const updateDraft = (key, value) => setDraft((d) => ({ ...d, [key]: value }));

  const applyFilters = () => {
    setFilters(draft);
    resetToFirstPage();
    closeFilters();
  };

  const resetFilters = () => setDraft(defaultFilters);

  const clearFilters = () => {
    setFilters(defaultFilters);
    setDraft(defaultFilters);
    resetToFirstPage();
  };

  const removeFilter = (key) => {
    setFilters((f) => ({ ...f, [key]: defaultFilters[key] }));
    resetToFirstPage();
  };

  // Quick device filter from the toggle group beside the tabs.
  const setDeviceFilter = (value) => {
    setFilters((f) => ({ ...f, deviceType: value || "" }));
    resetToFirstPage();
  };

  const handlePageChange = (_e, page) =>
    setPaginationModel((m) => ({ ...m, page: page - 1 }));

  // Open the CMS config page for this tech config. The full record is passed in
  // navigation state so the detail row renders instantly (URL params are the
  // source of truth on refresh).
  const openCmsConfig = (banner) =>
    navigate(`/banner-config/cms/${banner.domainCode}/${banner.type}`, {
      state: { techConfig: banner },
    });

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
    if (wasCreate) resetToFirstPage();
    fetchData();
  };

  // Open the delete confirmation and check whether CMS banners block deletion.
  const requestDelete = async (banner) => {
    setDeleteTarget(banner);
    setDeleteError("");
    setCmsCount(null);
    setCheckingCms(true);
    try {
      const res = await getBannerCmsConfigs({
        domainCode: banner.domainCode,
        type: banner.type,
        page: 1,
        limit: 1,
      });
      setCmsCount(res.pagination?.total ?? 0);
    } catch {
      setCmsCount(null); // couldn't verify — allow attempt, API will reject if needed
    } finally {
      setCheckingCms(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || cmsCount > 0) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteBannerTechConfig(deleteTarget.id);
      setDeleteTarget(null);
      if (rows.length === 1 && paginationModel.page > 0) {
        setPaginationModel((m) => ({ ...m, page: m.page - 1 }));
      } else {
        fetchData();
      }
    } catch (err) {
      setDeleteError(
        err?.response?.data?.message ||
          "Could not delete the tech config. Please try again.",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Box>
      <Header title="Banner Tech Config" />

      <Card sx={{ p: { xs: 2, sm: 3 } }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "flex-start", sm: "center" },
            gap: 1.5,
            mb: 1,
          }}
        >
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography variant="h6">Storefront Banners</Typography>
            <Typography sx={{ color: "text.secondary", fontSize: 14 }}>
              Manage hero banners for each category &middot;{" "}
              <Box
                component="span"
                sx={{ fontWeight: 600, color: "text.primary" }}
              >
                {categories[tab]}
              </Box>{" "}
              ({domainCode})
            </Typography>
          </Box>
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            sx={{ flexShrink: 0, ml: { sm: "auto" } }}
          >
            <Tooltip title="Refresh">
              <IconButton
                size="small"
                onClick={fetchData}
                sx={{ border: "1px solid #EDEFF5", width: 34, height: 34 }}
              >
                <RefreshRoundedIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>

            <Badge
              color="primary"
              badgeContent={chips.length}
              overlap="circular"
            >
              <Button
                size="small"
                variant="outlined"
                startIcon={<TuneRoundedIcon />}
                onClick={openFilters}
                sx={compactBtn("outlined")}
              >
                Filters
              </Button>
            </Badge>

            <Button
              size="small"
              variant="contained"
              startIcon={<AddPhotoAlternateRoundedIcon />}
              onClick={openCreate}
              sx={compactBtn("contained")}
            >
              Add Banner Tech Config
            </Button>
          </Stack>
        </Box>

        <Box
          sx={{
            borderBottom: 1,
            borderColor: "divider",
            display: "flex",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Tabs
            value={tab}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            sx={{
              flexGrow: 1,
              minWidth: 0,
              "& .MuiTab-root": {
                textTransform: "none",
                fontWeight: 600,
                fontSize: 14,
                minHeight: 48,
                color: "text.secondary",
              },
              "& .Mui-selected": { color: "primary.main" },
              "& .MuiTabs-indicator": { height: 3, borderRadius: 3 },
            }}
          >
            {categories.map((c) => (
              <Tab key={c} label={c} />
            ))}
          </Tabs>

          <ToggleButtonGroup
            exclusive
            size="small"
            value={filters.deviceType || null}
            onChange={(_e, v) => setDeviceFilter(v)}
            sx={{
              flexShrink: 0,
              "& .MuiToggleButton-root": {
                textTransform: "none",
                fontWeight: 600,
                fontSize: 13,
                px: 1.75,
                py: 0.5,
                color: "text.secondary",
                border: "1px solid #E4E7F0",
                "&.Mui-selected": {
                  color: "primary.main",
                  bgcolor: "rgba(49,86,232,0.08)",
                  "&:hover": { bgcolor: "rgba(49,86,232,0.14)" },
                },
              },
            }}
          >
            <ToggleButton value="mobile">Mobile</ToggleButton>
            <ToggleButton value="web">Web</ToggleButton>
          </ToggleButtonGroup>
        </Box>

        {/* Active filters */}
        {chips.length > 0 && (
          <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            sx={{ mt: 2.5, flexWrap: "wrap", gap: 1 }}
          >
            {chips.map((c) => (
              <Chip
                key={c.key}
                label={c.label}
                size="small"
                onDelete={() => removeFilter(c.key)}
                sx={{
                  bgcolor: "rgba(49,86,232,0.08)",
                  color: "primary.main",
                  fontWeight: 600,
                  borderRadius: 2,
                  "& .MuiChip-deleteIcon": { color: "primary.main" },
                }}
              />
            ))}
            <Button
              size="small"
              onClick={clearFilters}
              sx={{ color: "text.secondary", fontWeight: 600 }}
            >
              Clear all
            </Button>
          </Stack>
        )}

        <Popover
          open={!!anchorEl}
          anchorEl={anchorEl}
          onClose={closeFilters}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          transformOrigin={{ vertical: "top", horizontal: "right" }}
          slotProps={{
            paper: {
              sx: {
                mt: 1,
                width: 320,
                p: 2.5,
                borderRadius: "14px",
                boxShadow: "0px 12px 40px rgba(0,0,0,0.12)",
              },
            },
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{ mb: 2 }}
          >
            <Typography sx={{ fontWeight: 700, fontSize: 15 }}>
              Filters
            </Typography>
            <Button
              size="small"
              onClick={resetFilters}
              sx={{ color: "text.secondary", fontWeight: 600, minWidth: 0 }}
            >
              Reset
            </Button>
          </Stack>

          <Stack spacing={2}>
            <TextField
              label="Banner type"
              size="small"
              fullWidth
              value={draft.type}
              onChange={(e) => updateDraft("type", e.target.value)}
              placeholder="e.g. home_main_banner"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRoundedIcon
                        sx={{ fontSize: 18, color: "text.secondary" }}
                      />
                    </InputAdornment>
                  ),
                },
              }}
            />
            <TextField
              label="Device"
              size="small"
              select
              fullWidth
              value={draft.deviceType}
              onChange={(e) => updateDraft("deviceType", e.target.value)}
            >
              <MenuItem value="">All devices</MenuItem>
              <MenuItem value="mobile">Mobile</MenuItem>
              <MenuItem value="web">Web</MenuItem>
            </TextField>
            <TextField
              label="Status"
              size="small"
              select
              fullWidth
              value={draft.isActive}
              onChange={(e) => updateDraft("isActive", e.target.value)}
            >
              <MenuItem value="">All status</MenuItem>
              <MenuItem value="true">Active</MenuItem>
              <MenuItem value="false">Inactive</MenuItem>
            </TextField>

            <Divider />

            <Stack direction="row" spacing={1.5}>
              <TextField
                label="Sort by"
                size="small"
                select
                fullWidth
                value={draft.sortBy}
                onChange={(e) => updateDraft("sortBy", e.target.value)}
              >
                <MenuItem value="display_order">Display order</MenuItem>
                <MenuItem value="type">Type</MenuItem>
                <MenuItem value="created_at">Created</MenuItem>
                <MenuItem value="updated_at">Updated</MenuItem>
              </TextField>
              <TextField
                label="Order"
                size="small"
                select
                fullWidth
                value={draft.sortOrder}
                onChange={(e) => updateDraft("sortOrder", e.target.value)}
              >
                <MenuItem value="asc">Asc</MenuItem>
                <MenuItem value="desc">Desc</MenuItem>
              </TextField>
            </Stack>
          </Stack>

          <Stack direction="row" spacing={1.5} sx={{ mt: 3 }}>
            <Button
              fullWidth
              variant="text"
              onClick={closeFilters}
              sx={{ color: "text.secondary" }}
            >
              Cancel
            </Button>
            <Button fullWidth variant="contained" onClick={applyFilters}>
              Apply
            </Button>
          </Stack>
        </Popover>

        {error && (
          <Alert severity="error" sx={{ mt: 2.5, borderRadius: 3 }}>
            {error}
          </Alert>
        )}

        {/* Card grid */}
        {loading ? (
          <Box sx={{ mt: 2.5, ...gridSx }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton
                key={i}
                variant="rounded"
                height={196}
                sx={{ borderRadius: 3 }}
              />
            ))}
          </Box>
        ) : rows.length === 0 ? (
          <Box
            sx={{
              mt: 2.5,
              py: 8,
              textAlign: "center",
              border: "1.5px dashed #D9DCE6",
              borderRadius: 4,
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
              No banners found
            </Typography>
            <Typography sx={{ color: "text.secondary" }}>
              There are no banners for {categories[tab]} matching your filters.
            </Typography>
          </Box>
        ) : (
          <Box sx={{ mt: 2.5, ...gridSx }}>
            {rows.map((banner) => (
              <BannerCard
                key={banner.id}
                banner={banner}
                onEdit={openEdit}
                onOpen={openCmsConfig}
                onDelete={requestDelete}
              />
            ))}
          </Box>
        )}

        {!loading && pageCount > 1 && (
          <Stack alignItems="center" sx={{ mt: 3 }}>
            <Pagination
              count={pageCount}
              page={paginationModel.page + 1}
              onChange={handlePageChange}
              color="primary"
              shape="rounded"
            />
          </Stack>
        )}
      </Card>

      {formOpen && (
        <TechConfigFormDialog
          open={formOpen}
          onClose={() => {
            setFormOpen(false);
            setEditBanner(null);
          }}
          onSaved={handleSaved}
          domainCode={domainCode}
          banner={editBanner}
        />
      )}

      <Dialog
        open={!!deleteTarget}
        onClose={() => !deleting && setDeleteTarget(null)}
        slotProps={{ paper: { sx: { borderRadius: "10px", maxWidth: 440 } } }}
      >
        <DialogTitle sx={{ fontWeight: 700, fontSize: 18 }}>
          Delete tech config?
        </DialogTitle>
        <DialogContent>
          {checkingCms ? (
            <Stack
              direction="row"
              alignItems="center"
              spacing={1.5}
              sx={{ py: 1 }}
            >
              <CircularProgress size={18} />
              <Typography sx={{ fontSize: 14, color: "text.secondary" }}>
                Checking linked CMS banners…
              </Typography>
            </Stack>
          ) : cmsCount > 0 ? (
            <Alert severity="warning" sx={{ borderRadius: "8px" }}>
              There {cmsCount === 1 ? "is" : "are"} {cmsCount} CMS banner
              {cmsCount === 1 ? "" : "s"} defined under this tech config — we
              can't delete it now. Remove those CMS banners first.
            </Alert>
          ) : (
            <DialogContentText sx={{ fontSize: 14 }}>
              This will permanently delete{" "}
              <Box
                component="span"
                sx={{ fontWeight: 600, color: "text.primary" }}
              >
                {deleteTarget?.name ||
                  deleteTarget?.sectionTitle ||
                  deleteTarget?.type}
              </Box>
              . This action cannot be undone.
            </DialogContentText>
          )}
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
            {cmsCount > 0 ? "Close" : "Cancel"}
          </Button>
          {!(cmsCount > 0) && (
            <Button
              variant="contained"
              color="error"
              onClick={confirmDelete}
              disabled={deleting || checkingCms}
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
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
}
