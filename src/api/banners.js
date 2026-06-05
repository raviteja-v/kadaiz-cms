import client from "./client";

// Maps each Banner Config tab to its storefront domain_code.
export const DOMAIN_CODES = {
  Home: "RET00",
  Grocery: "RET10",
  BPC: "RET13",
  Fashion: "RET12",
  Electronics: "RET14",
  Appliances: "RET15",
  "Home & Kitchen": "RET16",
  "Health & Wellness": "RET18",
};

/**
 * GET /lookup/banner-tech-configs
 *
 * The default listing for a tab uses only `domain_code` + pagination. Every
 * other argument is an optional in-page filter and is omitted from the request
 * when not set.
 *
 * @returns {Promise<{ data: object[], pagination: object }>}
 */
export async function getBannerTechConfigs({
  domainCode,
  page = 1,
  limit = 10,
  type,
  deviceType,
  isActive,
  sortBy = "",
  sortOrder = "asc",
} = {}) {
  const params = {
    domain_code: domainCode,
    page,
    limit,
    sort_by: sortBy,
    sort_order: sortOrder,
  };

  // Only attach optional filters when the user has actually set them.
  if (type) params.type = type;
  if (deviceType) params.deviceType = deviceType;
  if (isActive !== undefined && isActive !== "") params.is_active = isActive;

  const { data } = await client.get("/lookup/banner-tech-configs", { params });
  return data;
}

// Coerces the various epoch representations (string, number, {$numberLong})
// the API returns into a millisecond number, or null.
function toMs(v) {
  if (v == null || v === "") return null;
  const raw = typeof v === "object" ? v.$numberLong : v;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/**
 * GET /lookup/banner-cms-configs
 *
 * The CMS banners that belong to a given tech config are identified by
 * `type` + `domain_code`. That plus pagination/sort is the default request;
 * deviceType / is_active are optional filters.
 */
export async function getBannerCmsConfigs({
  domainCode,
  type,
  page = 1,
  limit = 12,
  deviceType,
  isActive,
  sortBy = "priority",
  sortOrder = "asc",
} = {}) {
  const params = {
    domain_code: domainCode,
    type,
    page,
    limit,
    sort_by: sortBy,
    sort_order: sortOrder,
  };
  if (deviceType) params.deviceType = deviceType;
  if (isActive !== undefined && isActive !== "") params.is_active = isActive;

  const { data } = await client.get("/lookup/banner-cms-configs", { params });
  return data;
}

// POST /lookup/banner-cms-configs
export async function createBannerCmsConfig(payload) {
  const { data } = await client.post("/lookup/banner-cms-configs", payload);
  return data;
}

// PATCH /lookup/banner-cms-configs/:id
export async function updateBannerCmsConfig(id, payload) {
  const { data } = await client.patch(
    `/lookup/banner-cms-configs/${id}`,
    payload,
  );
  return data;
}

// DELETE /lookup/banner-cms-configs/:id
export async function deleteBannerCmsConfig(id) {
  const { data } = await client.delete(`/lookup/banner-cms-configs/${id}`);
  return data;
}

export function normalizeCmsBanner(raw) {
  return {
    id: raw._id,
    name: raw.name || "",
    title: raw.title || "",
    subText: raw.sub_text || "",
    type: raw.type || "",
    domainCode: raw.domain_code || "",
    deviceType: raw.deviceType || "",
    isActive: !!raw.is_active,
    priority: raw.priority ?? "",
    bgColor: raw.bg_color || "",
    backgroundImage: raw.background_image || "",
    headerBgImage: raw.header_bg_image || "",
    navigationUrl: raw.navigation_url || "",
    clickUrl: raw.click_url || "",
    bannerEffectId: raw.banner_effect_id || "",
    businessId: raw.business_id || "",
    logos: raw.logos || [],
    leftImages: raw.left_images || [],
    rightImages: raw.right_images || [],
    actionButton: raw.action_button || null,
    tags: raw.tags || [],
    targetAudience: raw.target_audience || [],
    startDate: toMs(raw.start_date),
    endDate: toMs(raw.end_date),
    createdAt: toMs(raw.created_at ?? raw.created_on),
    updatedAt: toMs(raw.updated_at ?? raw.updated_on),
    raw,
  };
}

// POST /lookup/banner-tech-configs
export async function createBannerTechConfig(payload) {
  const { data } = await client.post("/lookup/banner-tech-configs", payload);
  return data;
}

// PATCH /lookup/banner-tech-configs/:id
export async function updateBannerTechConfig(id, payload) {
  const { data } = await client.patch(
    `/lookup/banner-tech-configs/${id}`,
    payload,
  );
  return data;
}

// DELETE /lookup/banner-tech-configs/:id
export async function deleteBannerTechConfig(id) {
  const { data } = await client.delete(`/lookup/banner-tech-configs/${id}`);
  return data;
}

// Normalises a raw config record into the flat shape used by the UI.
export function normalizeBanner(raw) {
  return {
    id: raw._id,
    name: raw.name || "",
    description: raw.description || "",
    type: raw.type || "",
    domainCode: raw.domain_code || "",
    isActive: !!raw.is_active,
    height: raw.height || "",
    maxWidth: raw.max_width || "",
    backgroundImage: raw.background_image || "",
    backgroundColor: raw.background_color || "",
    sectionTitle: raw.section_title?.value || "",
    displayOrder: raw.display_order ?? "",
    updatedAt: raw.updated_at ? Number(raw.updated_at) : null,
    raw,
  };
}
