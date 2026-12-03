import {mergeHtml} from "../utils/twsMergePhase9.js";
import {assertSheetPatchPreconditions,mergeSlides} from "../utils/twsConflictPhase8.js";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { prisma } from "../prisma.js";
import { AppError } from "../middleware/errors.js";
import { hasPermission } from "./permissions.service.js";
import { assertProjectAccess, assertTaskAccess, isSuperAdmin, isSystemAdmin } from "../middleware/auth.js";
import { sanitizeRichText } from "../utils/sanitize.js";
import { sanitizeTDocHtml } from "../utils/tdocHtmlPhase5.js";
import {revisionOf,validateSuggestion,applySuggestions,suggestionColor} from "../utils/tdocSuggestions.js";
import { storeTDocImage,readTDocImage,cloneTDocImages } from "./tdocImagesPhase5.js";
import { parseCsv, stringifyCsv } from "../utils/workspaceCsv.js";
import { parseTSheetXlsx } from "../utils/workspaceXlsx.js";
import { computeSheetValues, cellRefFromIndex } from "../utils/sheetFormula.js";
import { applySheetCollabPatch, normalizeSheetCollabPatch, sheetCollabPatchHasChanges } from "../utils/sheetCollabPhase5.js";
import { normalizeAdvancedSheetState } from "../utils/sheetAdvancedPhase6.js";
import { sanitizeSlideElementPhase2 } from "../utils/slideCorePhase2.js";
import {parseSlidePptx} from "../utils/slidePptxImportPhase7.js";
import { updateJsonOnDrive, readJsonFromDrive, deleteGoogleDriveFile } from "./googleDrive.service.js";
import { uploadJsonViaGoogleDrivePool } from "./googleDriveStoragePool.service.js";

// ------------------------------------------------------------------
// Access levels
// ------------------------------------------------------------------

const LEVEL_RANK = { NONE: 0, VIEW: 1, COMMENT: 2, EDIT: 3, OWNER: 4 };
const INTERNAL_ACTIVE_ROLES = ["SUPER_ADMIN", "ADMIN", "MANAGER", "PROJECT_MANAGER", "TEAM_MEMBER"];
export const DOC_TYPES = ["TDOC", "TSHEET", "TSLIDE", "TDIAGRAM"];
const VISIBILITIES = ["PRIVATE", "TEAM", "PROJECT", "SPECIFIC_USERS", "PUBLIC_LINK"];
const VERSION_SNAPSHOT_INTERVAL_MS = 10 * 60 * 1000;
const SHARE_SETTINGS_ID = "main";
const sheetCollabQueues = new Map();

function runSheetCollabSerialized(documentId, work) {
  const previous = sheetCollabQueues.get(documentId) || Promise.resolve();
  const current = previous.catch(() => undefined).then(work);
  sheetCollabQueues.set(documentId, current);
  return current.finally(() => {
    if (sheetCollabQueues.get(documentId) === current) sheetCollabQueues.delete(documentId);
  });
}

function maxLevel(a, b) {
  return (LEVEL_RANK[b] || 0) > (LEVEL_RANK[a] || 0) ? b : a;
}

function meetsLevel(level, required) {
  return (LEVEL_RANK[level] || 0) >= (LEVEL_RANK[required] || 0);
}

async function canManageAllTws(user) {
  if (isSuperAdmin(user)) return true;
  return hasPermission(user, "tws.manage");
}

// Phase 07.8 — protect PRIVATE and SPECIFIC_USERS files CREATED after the
// persisted rollout cutoff. Existing file access remains unchanged until the
// role matrix and historical ownership impact are approved by Super Admin.
// These helpers are shared by single-record authorization and collection query
// predicates so list metadata cannot bypass the document read policy.
const STRICT_PRIVATE_VISIBILITIES = ["PRIVATE", "SPECIFIC_USERS"];
function requiresStrictPrivateACL(user, document, cutoff) {
  return Boolean(cutoff && !isSystemAdmin(user) &&
    STRICT_PRIVATE_VISIBILITIES.includes(document?.visibility) &&
    document?.createdAt && new Date(document.createdAt).getTime() >= new Date(cutoff).getTime());
}
function privateACLForUser(user) {
  return { ownerId: user.id };
}
function strictPrivateDocumentListScope(user, cutoff) {
  if (!cutoff || isSystemAdmin(user)) return null;
  return { OR: [
    { createdAt: { lt: cutoff } },
    { visibility: { notIn: STRICT_PRIVATE_VISIBILITIES } },
    privateACLForUser(user),
    { permissions: { some: { OR: [{ userId: user.id }, { roleId: user.role }] } } },
  ] };
}

// ------------------------------------------------------------------
// Audit log
// ------------------------------------------------------------------

export async function logWorkspaceAudit({ action, actorId = null, documentId = null, targetUserId = null, ip = null, metadata = null }) {
  try {
    await prisma.workspaceAuditLog.create({
      data: {
        action,
        actorId,
        documentId,
        targetUserId,
        ip,
        metadata: metadata ? JSON.parse(JSON.stringify(metadata)) : null,
      },
    });
  } catch (error) {
    console.error("TWS audit log failed", { action, documentId, error });
  }
}

// ------------------------------------------------------------------
// Super Admin sharing/security settings (singleton)
// ------------------------------------------------------------------

const PUBLIC_PERMISSION_RANK = Object.freeze({ VIEW: 0, COMMENT: 1, EDIT: 2 });

function isPublicPermissionAllowed(permission, settings) {
  const requestedRank = PUBLIC_PERMISSION_RANK[permission];
  const maximumRank = PUBLIC_PERMISSION_RANK[settings?.maxPublicPermission] ?? 0;
  if (requestedRank === undefined || requestedRank > maximumRank) return false;
  if (permission === "COMMENT" && !settings?.allowPublicComments) return false;
  return true;
}

function assertPublicPermissionAllowed(permission, settings) {
  if (PUBLIC_PERMISSION_RANK[permission] === undefined) throw new AppError("Invalid link permission", 400);
  if (!isPublicPermissionAllowed(permission, settings)) {
    throw new AppError("صلاحية الرابط تتجاوز الحد المسموح في إعدادات المشاركة العامة", 403);
  }
}

const DEFAULT_SHARE_SETTINGS = {
  publicSharingEnabled: true,
  defaultPublicPermission: "VIEW",
  maxPublicPermission: "EDIT",
  maxExpiryDays: null,
  allowPasswordProtection: true,
  requirePasswordForPublic: false,
  allowPublicComments: false,
  allowPublicDownloads: true,
  enforceOneActiveLink: true,
  auditLogVisibleToOwners: true,
  allowTeamVisibility: false,
  allowShareOutsideProject: true,
  allowResharing: true,
};

export async function getShareSettings() {
  const existing = await prisma.twsShareSettings.findUnique({ where: { id: SHARE_SETTINGS_ID } });
  if (existing) return existing;
  return prisma.twsShareSettings.upsert({
    where: { id: SHARE_SETTINGS_ID },
    update: {},
    create: { id: SHARE_SETTINGS_ID, ...DEFAULT_SHARE_SETTINGS },
  });
}

// Read-only, aggregate-only Super Admin preview for the eventual legacy
// global-role permission cleanup. No file titles, user identities or
// secret document contents are returned to this endpoint.
export async function getPrivateAccessImpact({ user }) {
  if (!isSuperAdmin(user)) throw new AppError("Forbidden — Super Admin only", 403);
  const policy = await getShareSettings();
  const since = policy.strictPrivateAccessSince;
  const activePrivate = {
    status: "ACTIVE", deletedAt: null,
    visibility: { in: STRICT_PRIVATE_VISIBILITIES },
  };
  const [legacyPrivate, strictPrivate, grants, activeUsers, catalogPermission] = await Promise.all([
    prisma.workspaceDocument.count({ where: {
      ...activePrivate,
      ...(since ? { createdAt: { lt: since } } : {}),
    } }),
    since ? prisma.workspaceDocument.count({ where: {
      ...activePrivate, createdAt: { gte: since },
    } }) : Promise.resolve(0),
    prisma.workspacePermission.count(),
    prisma.user.groupBy({ by: ["role"], where: {
      status: "ACTIVE", role: { in: ["MANAGER","PROJECT_MANAGER","TEAM_MEMBER"] },
    }, _count: { id: true } }),
    prisma.permission.findUnique({ where: { key: "tws.manage" }, select: { id: true } }),
  ]);
  const roleGrants = catalogPermission ? await prisma.rolePermission.findMany({
    where: { permissionId: catalogPermission.id },
    select: { role: true, enabled: true },
  }) : [];
  return {
    phase: "07.8",
    policy: since ? "NEW_PRIVATE_FILES_STRICT_LEGACY_PRESERVED" : "LEGACY_ONLY",
    strictPrivateAccessSince: since,
    legacyPrivateDocuments: legacyPrivate,
    strictPrivateDocuments: strictPrivate,
    explicitShareGrants: grants,
    activeNonAdminMembers: activeUsers.reduce((count,row)=>count+row._count.id,0),
    roleBreakdown: Object.fromEntries(activeUsers.map(row=>[row.role,row._count.id])),
    twsManageByRole: Object.fromEntries(roleGrants.map(row=>[row.role,row.enabled])),
    roleMatrixChanged: false,
    legacyReviewRequired: legacyPrivate > 0,
  };
}

export async function updateShareSettings({ user, patch = {} }) {
  if (!isSuperAdmin(user)) throw new AppError("Forbidden — Super Admin only", 403);

  const data = {};
  if (typeof patch.publicSharingEnabled === "boolean") data.publicSharingEnabled = patch.publicSharingEnabled;
  if (["VIEW", "COMMENT"].includes(patch.defaultPublicPermission)) data.defaultPublicPermission = patch.defaultPublicPermission;
  if (["VIEW", "COMMENT", "EDIT"].includes(patch.maxPublicPermission)) data.maxPublicPermission = patch.maxPublicPermission;
  if (patch.maxExpiryDays === null || patch.maxExpiryDays === "") data.maxExpiryDays = null;
  else if (Number.isFinite(Number(patch.maxExpiryDays))) data.maxExpiryDays = Math.max(1, Math.min(3650, Math.floor(Number(patch.maxExpiryDays))));
  if (typeof patch.allowPasswordProtection === "boolean") data.allowPasswordProtection = patch.allowPasswordProtection;
  if (typeof patch.requirePasswordForPublic === "boolean") data.requirePasswordForPublic = patch.requirePasswordForPublic;
  if (typeof patch.allowPublicComments === "boolean") data.allowPublicComments = patch.allowPublicComments;
  if (typeof patch.allowPublicDownloads === "boolean") data.allowPublicDownloads = patch.allowPublicDownloads;
  if (typeof patch.enforceOneActiveLink === "boolean") data.enforceOneActiveLink = true; // mandatory security rule — cannot be turned off, see createShareLink/updateShareLink.
  if (typeof patch.auditLogVisibleToOwners === "boolean") data.auditLogVisibleToOwners = patch.auditLogVisibleToOwners;
  if (typeof patch.allowTeamVisibility === "boolean") data.allowTeamVisibility = patch.allowTeamVisibility;
  if (typeof patch.allowShareOutsideProject === "boolean") data.allowShareOutsideProject = patch.allowShareOutsideProject;
  if (typeof patch.allowResharing === "boolean") data.allowResharing = patch.allowResharing;
  data.updatedById = user.id;

  const updated = await prisma.twsShareSettings.upsert({
    where: { id: SHARE_SETTINGS_ID },
    update: data,
    create: { id: SHARE_SETTINGS_ID, ...DEFAULT_SHARE_SETTINGS, ...data },
  });

  await logWorkspaceAudit({ action: "settings.updated", actorId: user.id, metadata: data });
  return updated;
}

export async function resolveDocumentAccess(user, document) {
  if (!user || !document || (user.status && user.status !== "ACTIVE")) return "NONE";
  if (!INTERNAL_ACTIVE_ROLES.includes(user.role)) return "NONE";
  const privatePolicy = !isSystemAdmin(user) &&
    STRICT_PRIVATE_VISIBILITIES.includes(document.visibility)
    ? await getShareSettings() : null;
  const strictPrivate = requiresStrictPrivateACL(user, document, privatePolicy?.strictPrivateAccessSince);
  if (!strictPrivate && await canManageAllTws(user)) return "OWNER";
  // ADMIN shares SUPER_ADMIN's authority for project-linked resources only.
  // Personal/private TWS documents outside a project remain governed by their
  // normal owner/share permissions.
  if (document.projectId && isSystemAdmin(user)) return "OWNER";
  if (document.ownerId === user.id) return "OWNER";

  let best = "NONE";

  const explicitGrants = await prisma.workspacePermission.findMany({
    where: { documentId: document.id, OR: [{ userId: user.id }, { roleId: user.role }] },
    select: { permission: true },
  });
  for (const grant of explicitGrants) best = maxLevel(best, grant.permission);

  if (document.projectId && ["PROJECT", "TEAM", "PUBLIC_LINK"].includes(document.visibility)) {
    const membership = await prisma.projectMember.findFirst({ where: { projectId: document.projectId, userId: user.id } });
    if (membership) {
      const isManager = ["OWNER", "MANAGER"].includes(membership.role);
      best = maxLevel(best, isManager ? "EDIT" : "VIEW");
    }
  }

  // TEAM visibility grants VIEW to every active internal user — a broad,
  // higher-risk mode. It is gated behind an explicit Super Admin policy
  // (default: disabled) instead of always-on, per the sharing security
  // hardening pass. Documents already set to TEAM keep working once an
  // admin opts back in; until then they behave like SPECIFIC_USERS/PRIVATE
  // (owner + explicit grants only).
  if (document.visibility === "TEAM" && !meetsLevel(best, "VIEW")) {
    const settings = await getShareSettings();
    if (settings.allowTeamVisibility) best = maxLevel(best, "VIEW");
  }

  return best;
}

export async function assertDocumentAccess(user, document, required = "VIEW") {
  const level = await resolveDocumentAccess(user, document);
  if (!meetsLevel(level, required)) throw new AppError("Forbidden", 403);
  return level;
}

// ------------------------------------------------------------------
// Content validation / sanitization per document type
// ------------------------------------------------------------------

function defaultContentForType(type) {
  if (type === "TSHEET") {
    return { activeSheetId: "sheet_1", namedRanges: [], sheets: [{ id: "sheet_1", name: "Sheet1", rows: 30, cols: 12, cells: {}, formats: {}, merges: [], dataValidations: [], conditionalFormats: [], filter: null, charts: [], pivots: [], pageSetup: { orientation: "portrait", paperSize: "A4", scale: "fitWidth", gridlines: true }, protectedRanges: [], freeze: { rows: 0, cols: 0 }, rowHeights: {}, colWidths: {} }] };
  }
  if (type === "TSLIDE") {
    return { slides: [{ id: "slide_1", background: "#ffffff", theme: "light", notes: "", elements: [] }] };
  }
  if (type === "TDIAGRAM") {
    return {
      source: "flowchart TD\n  A[Start] --> B[End]",
      diagramType: "FLOWCHART",
      theme: "default",
      background: "#ffffff",
      direction: "ltr",
    };
  }
  return { html: "<p></p>" };
}

function stripTags(value = "") {
  return String(value || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

const HEX_COLOR_PATTERN = /^#[0-9a-f]{3,8}$/i;
const SAFE_COLOR_PATTERN = /^(#[0-9a-f]{3,8}|rgba?\([^()<>]{1,60}\)|[a-z]{3,20})$/i;
const CELL_REF_KEY_PATTERN = /^[A-Z]{1,3}[0-9]{1,4}$/;
const NAMED_RANGE_PATTERN = /^[A-Za-z_][A-Za-z0-9_.]{0,79}$/;

function sanitizeDimensionMap(value, minKey, maxKey, minValue, maxValue) {
  const input = value && typeof value === "object" ? value : {};
  const output = {};
  for (const [rawKey, rawValue] of Object.entries(input).slice(0, maxKey)) {
    const key = Number(rawKey);
    const size = Number(rawValue);
    if (!Number.isInteger(key) || key < minKey || key > maxKey || !Number.isFinite(size)) continue;
    output[String(key)] = Math.min(Math.max(Math.round(size), minValue), maxValue);
  }
  return output;
}

function isSafeSlideImageSrc(value = "") {
  const src = String(value || "").trim();
  if (!src || src.length > 2000 || /javascript:|<|>/i.test(src)) return false;
  if (/^\/api\/files\/[a-z0-9_-]+\/(?:preview|download)(?:[?#].*)?$/i.test(src)) return true;
  try {
    const parsed = new URL(src, "https://tamiyouz.local");
    return ["http:", "https:"].includes(parsed.protocol);
  } catch {
    return false;
  }
}


function sanitizeSheetRange(value) {
  const start = String(value?.start || "").toUpperCase();
  const end = String(value?.end || value?.start || "").toUpperCase();
  if (!CELL_REF_KEY_PATTERN.test(start) || !CELL_REF_KEY_PATTERN.test(end)) return null;
  return { start, end };
}

function sanitizeSheetConditionalStyle(value) {
  const style = {};
  if (typeof value?.bg === "string" && SAFE_COLOR_PATTERN.test(value.bg)) style.bg = value.bg;
  if (typeof value?.color === "string" && SAFE_COLOR_PATTERN.test(value.color)) style.color = value.color;
  if (value?.bold) style.bold = true;
  return style;
}

function sanitizeSheetContent(raw) {
  const sheetsIn = Array.isArray(raw?.sheets) ? raw.sheets : [];
  const sheets = sheetsIn.slice(0, 20).map((sheet, index) => {
    const cellsIn = sheet?.cells && typeof sheet.cells === "object" ? sheet.cells : {};
    const cells = {};
    let cellCount = 0;
    for (const [ref, cell] of Object.entries(cellsIn)) {
      if (cellCount >= 20000) break;
      const upperRef = String(ref || "").toUpperCase();
      if (!CELL_REF_KEY_PATTERN.test(upperRef)) continue;
      const rawValue = cell?.v;
      if (rawValue === undefined || rawValue === null || rawValue === "") continue;
      const value = typeof rawValue === "number" ? rawValue : (String(rawValue).startsWith("=")?String(rawValue).replace(/[\u0000-\u001f]/g,""):stripTags(String(rawValue))).slice(0,500);
      if (value === "" ) continue;
      cells[upperRef] = { v: value };
      cellCount += 1;
    }

    const formatsIn = sheet?.formats && typeof sheet.formats === "object" ? sheet.formats : {};
    const formats = {};
    for (const [ref, format] of Object.entries(formatsIn)) {
      const upperRef = String(ref || "").toUpperCase();
      if (!CELL_REF_KEY_PATTERN.test(upperRef)) continue;
      const safeFormat = {};
      if (format?.bold) safeFormat.bold = true;
      if (format?.italic) safeFormat.italic = true;
      if (format?.underline) safeFormat.underline = true;
      if (format?.strike) safeFormat.strike = true;
      if (format?.wrap) safeFormat.wrap = true;
      if (["left", "center", "right"].includes(format?.align)) safeFormat.align = format.align;
      if (["top", "middle", "bottom"].includes(format?.vertical)) safeFormat.vertical = format.vertical;
      if (typeof format?.bg === "string" && SAFE_COLOR_PATTERN.test(format.bg)) safeFormat.bg = format.bg;
      if (typeof format?.color === "string" && SAFE_COLOR_PATTERN.test(format.color)) safeFormat.color = format.color;
      if (typeof format?.border === "string" && /^(none|1px solid #[0-9a-f]{3,8})$/i.test(format.border)) safeFormat.border = format.border;
      if (["general", "number", "currency", "percent", "date", "datetime"].includes(format?.numberFormat)) safeFormat.numberFormat = format.numberFormat;
      if (format?.fontSize !== undefined) safeFormat.fontSize = clampNumber(format.fontSize, 8, 72, 12);
      if (/^[A-Za-z0-9 _-]{1,80}$/.test(String(format?.fontName || ""))) safeFormat.fontName = String(format.fontName).trim();
      if (Object.keys(safeFormat).length) formats[upperRef] = safeFormat;
    }

    const protectedRanges = Array.isArray(sheet?.protectedRanges) ? sheet.protectedRanges.slice(0, 50).map((range, rIndex) => {
      const start = String(range?.start || "").toUpperCase();
      const end = String(range?.end || "").toUpperCase();
      if (!CELL_REF_KEY_PATTERN.test(start) || !CELL_REF_KEY_PATTERN.test(end)) return null;
      return {
        id: String(range?.id || `protected_${index}_${rIndex}`).slice(0, 80),
        start,
        end,
        label: stripTags(range?.label || "Protected range").slice(0, 120),
      };
    }).filter(Boolean) : [];

    const merges = [];
    for (const [mergeIndex, merge] of (Array.isArray(sheet?.merges) ? sheet.merges : []).slice(0, 100).entries()) {
      const range = sanitizeSheetRange(merge);
      if (!range || range.start === range.end) continue;
      merges.push({ id: String(merge?.id || `merge_${index}_${mergeIndex}`).slice(0, 80), ...range });
    }

    const dataValidations = [];
    for (const [validationIndex, validation] of (Array.isArray(sheet?.dataValidations) ? sheet.dataValidations : []).slice(0, 100).entries()) {
      const range = sanitizeSheetRange(validation);
      if (!range || !["list","number"].includes(validation?.type)) continue;
      if(validation.type==="number"){dataValidations.push({id:String(validation.id||`validation_${index}_${validationIndex}`).slice(0,80),...range,type:"number",allowBlank:validation.allowBlank!==false});continue;}
      const values = [];
      for (const rawValue of (Array.isArray(validation?.values) ? validation.values : []).slice(0, 50)) {
        const value = stripTags(String(rawValue ?? "")).slice(0, 80);
        if (value && !values.includes(value)) values.push(value);
      }
      if (!values.length) continue;
      dataValidations.push({
        id: String(validation?.id || `validation_${index}_${validationIndex}`).slice(0, 80),
        ...range,
        type: "list",
        values,
        allowBlank: validation?.allowBlank !== false,
      });
    }

    const conditionalFormats = [];
    const conditionalTypes = new Set(["greaterThan", "lessThan", "greaterOrEqual", "lessOrEqual", "equal", "between", "textContains", "empty", "notEmpty"]);
    for (const [ruleIndex, rule] of (Array.isArray(sheet?.conditionalFormats) ? sheet.conditionalFormats : []).slice(0, 100).entries()) {
      const range = sanitizeSheetRange(rule);
      if (!range || !conditionalTypes.has(rule?.type)) continue;
      const item = {
        id: String(rule?.id || `conditional_${index}_${ruleIndex}`).slice(0, 80),
        ...range,
        type: rule.type,
        style: sanitizeSheetConditionalStyle(rule?.style || {}),
      };
      if (rule?.value !== undefined) item.value = typeof rule.value === "number" ? rule.value : stripTags(String(rule.value)).slice(0, 120);
      if (rule?.value2 !== undefined) item.value2 = typeof rule.value2 === "number" ? rule.value2 : stripTags(String(rule.value2)).slice(0, 120);
      conditionalFormats.push(item);
    }

    let filter = null;
    const filterRange = sanitizeSheetRange(sheet?.filter);
    if (filterRange) {
      const criteria = {};
      for (const [rawCol, criterion] of Object.entries(sheet?.filter?.criteria || {}).slice(0, 100)) {
        const col = Number(rawCol);
        if (!Number.isInteger(col) || col < 0 || col >= 100) continue;
        const values = [];
        for (const rawValue of (Array.isArray(criterion?.values) ? criterion.values : []).slice(0, 100)) {
          const value = stripTags(String(rawValue ?? "")).slice(0, 120);
          if (!values.includes(value)) values.push(value);
        }
        if (values.length) criteria[String(col)] = { values };
      }
      filter = { ...filterRange, criteria };
    }

    const advancedState = normalizeAdvancedSheetState(sheet);

    return {
      id: String(sheet?.id || `sheet_${index + 1}`).slice(0, 60),
      name: String(sheet?.name || `Sheet${index + 1}`).slice(0, 80),
      rows: Math.min(Math.max(Number(sheet?.rows) || 30, 1), 500),
      cols: Math.min(Math.max(Number(sheet?.cols) || 12, 1), 100),
      cells,
      formats,
      merges,
      dataValidations,
      conditionalFormats,
      filter,
      charts: advancedState.charts,
      pivots: advancedState.pivots,
      pageSetup: advancedState.pageSetup,
      protectedRanges,
      freeze: {
        rows: Math.min(Math.max(Number(sheet?.freeze?.rows) || 0, 0), 5),
        cols: Math.min(Math.max(Number(sheet?.freeze?.cols) || 0, 0), 5),
      },
      rowHeights: sanitizeDimensionMap(sheet?.rowHeights, 1, 500, 24, 160),
      colWidths: sanitizeDimensionMap(sheet?.colWidths, 1, 100, 64, 260),
    };
  });

  if (sheets.length === 0) sheets.push(defaultContentForType("TSHEET").sheets[0]);
  const activeSheetId = sheets.some((sheet) => sheet.id === raw?.activeSheetId) ? raw.activeSheetId : sheets[0].id;

  const namedRanges = [];
  const namedRangeNames = new Set();
  for (const [rangeIndex, rawRange] of (Array.isArray(raw?.namedRanges) ? raw.namedRanges : []).slice(0, 100).entries()) {
    const name = stripTags(String(rawRange?.name || "")).slice(0, 80);
    const upperName = name.toUpperCase();
    const sheetId = String(rawRange?.sheetId || "").slice(0, 60);
    const start = String(rawRange?.start || "").toUpperCase();
    const end = String(rawRange?.end || rawRange?.start || "").toUpperCase();
    if (!NAMED_RANGE_PATTERN.test(name) || CELL_REF_KEY_PATTERN.test(upperName) || ["TRUE", "FALSE"].includes(upperName)) continue;
    if (namedRangeNames.has(upperName) || !sheets.some((sheet) => sheet.id === sheetId)) continue;
    if (!CELL_REF_KEY_PATTERN.test(start) || !CELL_REF_KEY_PATTERN.test(end)) continue;
    namedRangeNames.add(upperName);
    namedRanges.push({
      id: String(rawRange?.id || `named_${rangeIndex}`).slice(0, 80),
      name,
      sheetId,
      start,
      end,
    });
  }
  return { activeSheetId, sheets, namedRanges };
}

function sanitizeSlideContent(raw) {
  const slidesIn = Array.isArray(raw?.slides) ? raw.slides : [];
  const slides = slidesIn.slice(0, 200).map((slide, index) => {
    const background = typeof slide?.background === "string" && SAFE_COLOR_PATTERN.test(slide.background) ? slide.background : "#ffffff";
    const elementsIn = Array.isArray(slide?.elements) ? slide.elements : [];
    const elements = elementsIn.slice(0, 60).map((element, elIndex) => sanitizeSlideElementPhase2(element, index, elIndex));
    return {
      id: String(slide?.id || `slide_${index + 1}`).slice(0, 60),
      background,
      notes: stripTags(slide?.notes || "").slice(0, 4000),
      ...(["fade","slide"].includes(slide?.transition)?{transition:slide.transition}:{}),
      theme: ["light", "dark", "blue", "gold"].includes(slide?.theme) ? slide.theme : "light",
      showSlideNumber: slide?.showSlideNumber !== false,
      elements,
    };
  });

  if (slides.length === 0) slides.push(defaultContentForType("TSLIDE").slides[0]);
  return { slides };
}


const DIAGRAM_TYPES = new Set(["FLOWCHART", "SEQUENCE", "ERD", "GANTT", "MINDMAP"]);
const DIAGRAM_THEMES = new Set(["default", "neutral", "dark", "forest", "base"]);

function detectedDiagramType(source) {
  const lines = String(source || "").replace(/\r/g, "").split("\n");
  const first = lines.map((line) => line.trim()).find((line) => line && !line.startsWith("%%")) || "";
  if (/^(?:flowchart|graph)\b/i.test(first)) return "FLOWCHART";
  if (/^sequenceDiagram\b/i.test(first)) return "SEQUENCE";
  if (/^erDiagram\b/i.test(first)) return "ERD";
  if (/^gantt\b/i.test(first)) return "GANTT";
  if (/^mindmap\b/i.test(first)) return "MINDMAP";
  return null;
}

function sanitizeDiagramSource(value) {
  const source = String(value || "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ")
    .replace(/\r\n?/g, "\n")
    .trim()
    .slice(0, 30000);
  if (!source) throw new AppError("Diagram source is required", 400);
  if (/%%\s*\{|\bclick\s+[^\n]+|javascript\s*:|<script\b|on[a-z]+\s*=/i.test(source)) {
    throw new AppError("Unsafe Mermaid directives are not allowed", 400);
  }
  const diagramType = detectedDiagramType(source);
  if (!diagramType) throw new AppError("Unsupported Mermaid diagram type", 400);
  return { source, diagramType };
}

function sanitizeDiagramContent(raw) {
  const parsed = sanitizeDiagramSource(raw?.source);
  const requestedType = String(raw?.diagramType || parsed.diagramType).toUpperCase();
  if (!DIAGRAM_TYPES.has(requestedType) || requestedType !== parsed.diagramType) {
    throw new AppError("Diagram type does not match Mermaid source", 400);
  }
  const theme = DIAGRAM_THEMES.has(String(raw?.theme || "")) ? String(raw.theme) : "default";
  const backgroundInput = String(raw?.background || "#ffffff").trim();
  const background = /^#[0-9a-f]{6}$/i.test(backgroundInput) ? backgroundInput : "#ffffff";
  const direction = String(raw?.direction || "").toLowerCase() === "rtl" ? "rtl" : "ltr";
  const themeVariablesInput = raw?.themeVariables && typeof raw.themeVariables === "object" && !Array.isArray(raw.themeVariables) ? raw.themeVariables : {};
  const themeVariables = {};
  for (const key of ["primaryColor", "primaryTextColor", "primaryBorderColor", "lineColor", "secondaryColor", "tertiaryColor", "background", "mainBkg", "textColor"]) {
    const value = String(themeVariablesInput[key] || "");
    if (/^#[0-9a-f]{6}$/i.test(value)) themeVariables[key] = value;
  }
  return {
    source: parsed.source,
    diagramType: parsed.diagramType,
    theme,
    background,
    direction,
    themeVariables,
  };
}

function clampNumber(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(Math.max(num, min), max);
}

export function normalizeContentForType(type, contentJson) {
  if (type === "TDOC") {
    const size = ["responsive", "a4", "letter"].includes(contentJson?.pageSetup?.size) ? contentJson.pageSetup.size : "responsive";
    const margin = ["compact", "normal", "wide"].includes(contentJson?.pageSetup?.margin) ? contentJson.pageSetup.margin : "normal";
    const raw = String(contentJson?.html || "");
    if(raw.length > 200000) throw new AppError("T-Doc exceeds HTML size limit", 413);
    return { html: sanitizeTDocHtml(raw), pageSetup: { size, margin } };
  }
  if (type === "TSHEET") return sanitizeSheetContent(contentJson || {});
  if (type === "TSLIDE") return sanitizeSlideContent(contentJson || {});
  if (type === "TDIAGRAM") return sanitizeDiagramContent(contentJson || {});
  throw new AppError("Unsupported document type", 400);
}

export function computePlainText(type, content) {
  if (type === "TDOC") return stripTags(content?.html || "").slice(0, 20000);
  if (type === "TSHEET") {
    const parts = [];
    for (const sheet of content?.sheets || []) {
      for (const cell of Object.values(sheet.cells || {})) {
        if (cell?.v !== undefined && cell?.v !== "") parts.push(String(cell.v));
      }
    }
    return parts.join(" ").slice(0, 20000);
  }
  if (type === "TSLIDE") {
    const parts = [];
    for (const slide of content?.slides || []) {
      for (const element of slide.elements || []) {
        if (element.type === "text" && element.text) parts.push(element.text);
      }
    }
    return parts.join(" ").slice(0, 20000);
  }
  if (type === "TDIAGRAM") return String(content?.source || "").slice(0, 20000);
  return "";
}

export function wordCountFor(type, content) {
  const text = computePlainText(type, content);
  if (!text) return 0;
  return text.split(/\s+/).filter(Boolean).length;
}

// ------------------------------------------------------------------
// Internal helpers
// ------------------------------------------------------------------

const DOCUMENT_INCLUDE = {
  owner: { select: { id: true, name: true, email: true, avatarUrl: true } },
  lastEditedBy: { select: { id: true, name: true, avatarUrl: true } },
  project: { select: { id: true, name: true } },
  task: { select: { id: true, title: true } },
  folder: { select: { id: true, name: true } },
  _count: { select: { comments: true, versions: true, permissions: true, shareLinks: { where: { isActive: true } } } },
};

async function getDocumentOr404(documentId, include = DOCUMENT_INCLUDE) {
  const document = await prisma.workspaceDocument.findUnique({ where: { id: documentId }, include });
  if (!document) throw new AppError("Document not found", 404);
  return document;
}

function workspaceDriveFileName(documentOrTitle, type = null, suffix = "") {
  const title = typeof documentOrTitle === "string" ? documentOrTitle : documentOrTitle?.title;
  const docType = type || documentOrTitle?.type || "TDOC";
  const ext = docType === "TSHEET" ? "tws-sheet.json" : docType === "TSLIDE" ? "tws-slide.json" : docType === "TDIAGRAM" ? "tws-diagram.json" : "tws-doc.json";
  const base = String(title || "TWS Document").trim().slice(0, 120) || "TWS Document";
  const extra = suffix ? `-${suffix}` : "";
  return `${base}${extra}.${ext}`;
}

function driveMetadataFor(documentLike, extra = {}) {
  return {
    system: "TOS",
    module: "TWS",
    documentId: documentLike?.id || null,
    title: documentLike?.title || null,
    type: documentLike?.type || null,
    projectId: documentLike?.projectId || null,
    taskId: documentLike?.taskId || null,
    ...extra,
  };
}

function metadataContentFor({ driveFileId, type, updatedAt = null }) {
  return { storage: "GOOGLE_DRIVE", provider: "GOOGLE_DRIVE", driveFileId, type, updatedAt: updatedAt || new Date().toISOString() };
}

async function readDocumentContent(document) {
  if (document?.driveFileId) return normalizeContentForType(document.type, await readJsonFromDrive(document.driveFileId, document.storageAccountId));
  return normalizeContentForType(document.type, document?.contentJson);
}

async function serializeDocumentFullAsync(document, access) {
  const contentJson = await readDocumentContent(document);
  return { ...serializeDocument(document, access), contentJson, ...(document.type==="TDOC"?{contentRevision:revisionOf(contentJson.html)}:{}), plainText: document.plainText || computePlainText(document.type, contentJson) || "" };
}

async function ensureDriveBackedDocument(document, contentJson = null, user = null) {
  const normalized = normalizeContentForType(document.type, contentJson ?? await readDocumentContent(document));
  if (document.driveFileId) return { document, contentJson: normalized };
  const uploaded = await uploadJsonViaGoogleDrivePool({
    filename: workspaceDriveFileName(document),
    contentJson: normalized,
    context: { projectId: document.projectId, taskId: document.taskId, twsDocument: true, twsType: document.type },
    metadata: driveMetadataFor(document, { migratedAt: new Date().toISOString() }),
  });
  const updated = await prisma.workspaceDocument.update({
    where: { id: document.id },
    data: {
      driveFileId: uploaded.driveFileId,
      storageAccountId: uploaded.storageAccountId,
      driveProvider: "GOOGLE_DRIVE",
      storageMode: "GOOGLE_DRIVE",
      contentJson: metadataContentFor({ driveFileId: uploaded.driveFileId, type: document.type }),
      plainText: computePlainText(document.type, normalized),
      lastEditedById: user?.id || document.lastEditedById || document.ownerId,
    },
    include: DOCUMENT_INCLUDE,
  });
  return { document: updated, contentJson: normalized };
}

function wordCountFromPlainText(text = "") {
  return String(text || "").trim().split(/\s+/).filter(Boolean).length;
}

function serializeDocument(document, access = null) {
  if (!document) return null;
  return {
    id: document.id,
    title: document.title,
    type: document.type,
    status: document.status,
    visibility: document.visibility,
    ownerId: document.ownerId,
    owner: document.owner || null,
    projectId: document.projectId,
    project: document.project || null,
    taskId: document.taskId,
    task: document.task || null,
    folderId: document.folderId,
    folder: document.folder || null,
    wordCount: document.plainText ? wordCountFromPlainText(document.plainText) : (document.type && !document.driveFileId ? wordCountFor(document.type, document.contentJson) : 0),
    commentCount: document._count?.comments ?? 0,
    versionCount: document._count?.versions ?? 0,
    // shareCount reflects active public share LINKS (WorkspaceShareLink),
    // not internal permission grants — sharedWithCount covers those instead.
    shareCount: document._count?.shareLinks ?? 0,
    sharedWithCount: document._count?.permissions ?? 0,
    lastEditedBy: document.lastEditedBy || null,
    access,
    createdAt: document.createdAt,
    updatedAt: document.updatedAt,
    deletedAt: document.deletedAt,
  };
}

function serializeDocumentFull(document, access) {
  return { ...serializeDocument(document, access), contentJson: document.contentJson, plainText: document.plainText || "" };
}

async function maybeSnapshotVersion({ document, user, reason = "AUTO", changeSummary = null, contentJson = null }) {
  const latest = await prisma.workspaceVersion.findFirst({ where: { documentId: document.id }, orderBy: { versionNumber: "desc" } });
  const shouldSnapshot = reason !== "AUTO"
    || !latest
    || Date.now() - new Date(latest.createdAt).getTime() >= VERSION_SNAPSHOT_INTERVAL_MS;
  if (!shouldSnapshot) return null;

  const normalized = normalizeContentForType(document.type, contentJson || await readDocumentContent(document));
  const versionNumber = (latest?.versionNumber || 0) + 1;
  const uploaded = await uploadJsonViaGoogleDrivePool({
    filename: workspaceDriveFileName(document, document.type, `v${versionNumber}`),
    contentJson: normalized,
    context: { projectId: document.projectId, taskId: document.taskId, twsDocument: true, twsVersion: true, twsType: document.type },
    metadata: driveMetadataFor(document, { versionNumber, reason }),
  });
  try {
    return await prisma.workspaceVersion.create({
      data: {
        documentId: document.id,
        versionNumber,
        contentJson: metadataContentFor({ driveFileId: uploaded.driveFileId, type: document.type }),
        driveFileId: uploaded.driveFileId,
        storageAccountId: uploaded.storageAccountId,
        driveProvider: "GOOGLE_DRIVE",
        createdById: user.id,
        changeSummary,
      },
    });
  } catch (error) {
    try {
      await deleteGoogleDriveFile(uploaded.driveFileId, { storageAccountId: uploaded.storageAccountId });
    } catch (cleanupError) {
      console.error("TWS version snapshot cleanup failed", {
        documentId: document.id,
        versionNumber,
        driveFileId: uploaded.driveFileId,
        cleanupError,
      });
    }
    if (error?.code !== "P2002") throw error;

    // A concurrent autosave can win the same (documentId, versionNumber).
    // The content save is already complete, so reuse the winning snapshot
    // instead of leaking Prisma P2002 back to the editor.
    return prisma.workspaceVersion.findFirst({
      where: { documentId: document.id },
      orderBy: { versionNumber: "desc" },
    });
  }
}

async function notifyUser({ recipientId, actorId = null, type, title, body = null, metadata = null }) {
  if (!recipientId || recipientId === actorId) return;
  try {
    await prisma.notification.create({
      data: {
        recipientId,
        actorId,
        type,
        title,
        body,
        metadata: metadata ? JSON.parse(JSON.stringify(metadata)) : null,
      },
    });
  } catch (error) {
    console.error("TWS notification create failed", { recipientId, type, error });
  }
}

async function assertProjectLinkable(user, projectId) {
  if (!projectId) return;
  await assertProjectAccess(user, projectId);
}

async function assertTaskLinkable(user, taskId, projectId) {
  if (!taskId) return;
  const task = await assertTaskAccess(user, taskId);
  if (projectId && task.projectId !== projectId) throw new AppError("Task does not belong to the selected project", 400);
}

// ------------------------------------------------------------------
// Documents
// ------------------------------------------------------------------

export async function listDocuments({ user, filters = {} }) {
  const canManageAll = await canManageAllTws(user);
  const canManageAllProjects = isSystemAdmin(user);
  const privatePolicy = !canManageAllProjects ? await getShareSettings() : null;
  const strictPrivateSince = privatePolicy?.strictPrivateAccessSince || null;
  const strictPrivateScope = strictPrivateDocumentListScope(user, strictPrivateSince);
  const status = filters.status && ["ACTIVE", "ARCHIVED", "TRASHED"].includes(filters.status) ? filters.status : "ACTIVE";

  const where = { status };
  if (!filters.includeDeleted) where.deletedAt = status === "TRASHED" ? { not: null } : null;
  if (filters.type && DOC_TYPES.includes(filters.type)) where.type = filters.type;
  if (filters.projectId) {
    await assertProjectAccess(user, filters.projectId);
    where.projectId = filters.projectId;
  }
  if (filters.ownerId) where.ownerId = filters.ownerId;
  if (filters.folderId) where.folderId = filters.folderId;
  if (filters.taskId) where.taskId = filters.taskId;
  if (filters.query) {
    const term = String(filters.query).trim();
    if (term) where.OR = [{ title: { contains: term, mode: "insensitive" } }, { plainText: { contains: term, mode: "insensitive" } }];
  }
  if (filters.dateFrom || filters.dateTo) {
    where.updatedAt = {};
    if (filters.dateFrom) where.updatedAt.gte = new Date(filters.dateFrom);
    if (filters.dateTo) where.updatedAt.lte = new Date(filters.dateTo);
  }

  let scopeWhere = null;
  let memberProjectIds = [];
  if (!canManageAll) {
    const [memberships, settings] = await Promise.all([
      prisma.projectMember.findMany({ where: { userId: user.id }, select: { projectId: true } }),
      getShareSettings(),
    ]);
    memberProjectIds = memberships.map((m) => m.projectId);
    // TEAM visibility is a broad, higher-risk mode gated behind an explicit
    // Super Admin policy (default off) — see resolveDocumentAccess for the
    // single-document version of this same rule. Listing endpoints must
    // respect the identical policy, or a document's title/metadata would
    // leak into a user's browse list even though opening it would (rightly)
    // be denied.
    const teamClause = settings.allowTeamVisibility ? [{ visibility: "TEAM" }] : [];
    const projectAuthorityClause = canManageAllProjects
      ? [{ projectId: { not: null } }]
      : (memberProjectIds.length ? [{ projectId: { in: memberProjectIds }, visibility: { in: ["PROJECT", "PUBLIC_LINK"] } }] : []);

    scopeWhere = {
      OR: [
        { ownerId: user.id },
        ...teamClause,
        { permissions: { some: { OR: [{ userId: user.id }, { roleId: user.role }] } } },
        ...projectAuthorityClause,
      ],
    };

    if (filters.scope === "shared") {
      const sharedProjectClause = canManageAllProjects
        ? [{ projectId: { not: null } }]
        : (memberProjectIds.length ? [{ projectId: { in: memberProjectIds } }] : []);
      where.AND = [
        ...(where.AND || []),
        { ownerId: { not: user.id } },
        { OR: [{ permissions: { some: { OR: [{ userId: user.id }, { roleId: user.role }] } } }, ...teamClause, ...sharedProjectClause] },
      ];
    }
  }

  if (filters.scope === "mine") where.ownerId = user.id;

  const scopedClauses = [where, ...(scopeWhere ? [scopeWhere] : []), ...(strictPrivateScope ? [strictPrivateScope] : [])];
  const finalWhere = scopedClauses.length > 1 ? { AND: scopedClauses } : where;

  const take = Math.min(Number(filters.limit) || 100, 200);
  const skip = Math.max(Number(filters.offset) || 0, 0);

  const [total, documents] = await Promise.all([
    prisma.workspaceDocument.count({ where: finalWhere }),
    prisma.workspaceDocument.findMany({
      where: finalWhere,
      include: DOCUMENT_INCLUDE,
      orderBy: { updatedAt: "desc" },
      take,
      skip,
    }),
  ]);

  const membershipByProject = new Map();
  if (!canManageAll && memberProjectIds.length) {
    const memberships = await prisma.projectMember.findMany({ where: { userId: user.id, projectId: { in: memberProjectIds } } });
    for (const membership of memberships) membershipByProject.set(membership.projectId, membership.role);
  }

  // Strict-private rows need their real share level, not the legacy
  // blanket OWNER label inferred from tws.manage.
  const strictDocuments = documents.filter(doc => requiresStrictPrivateACL(user, doc, strictPrivateSince)
    && doc.ownerId !== user.id);
  const strictGrants = strictDocuments.length ? await prisma.workspacePermission.findMany({
    where: { documentId: { in: strictDocuments.map(doc => doc.id) },
      OR: [{ userId: user.id }, { roleId: user.role }] },
    select: { documentId: true, permission: true },
  }) : [];
  const grantLevels = new Map();
  for (const grant of strictGrants) grantLevels.set(grant.documentId,
    maxLevel(grantLevels.get(grant.documentId) || "NONE", grant.permission));

  const items = documents.map(document => {
    let access = "VIEW";
    if (requiresStrictPrivateACL(user, document, strictPrivateSince)) {
      access = document.ownerId === user.id ? "OWNER" : (grantLevels.get(document.id) || "NONE");
    } else if (canManageAll || (canManageAllProjects && document.projectId) || document.ownerId === user.id) {
      access = "OWNER";
    } else {
      const projectRole = document.projectId ? membershipByProject.get(document.projectId) : null;
      if (projectRole && ["OWNER", "MANAGER"].includes(projectRole)) access = "EDIT";
    }
    return serializeDocument(document, access);
  });

  return { items, total, limit: take, offset: skip };
}

export async function getDocument({ user, documentId }) {
  const document = await getDocumentOr404(documentId);
  const access = await assertDocumentAccess(user, document, "VIEW");
  const backed = await ensureDriveBackedDocument(document, null, user);
  return serializeDocumentFullAsync(backed.document, access);
}

/**
 * Phase 15.3A: read-only, owner-private Office preview source.
 * Unlike getDocument(), this does not migrate legacy storage or create a version.
 */
export async function readOwnedOfficeForPreview({ user, documentId }) {
  const document = await getDocumentOr404(documentId);
  if (!user?.id || document.ownerId !== user.id || document.visibility !== "PRIVATE"
    || document.status !== "ACTIVE" || !["TDOC", "TSHEET", "TSLIDE"].includes(document.type)) {
    throw new AppError("Office revision previews are limited to your own active private files", 403);
  }
  const access = await assertDocumentAccess(user, document, "EDIT");
  const contentJson = await readDocumentContent(document);
  return { ...serializeDocument(document, access), contentJson };
}

async function assertFolderContentPlacement(user, folderId, projectId) {
  const folder = await prisma.workspaceFolder.findFirst({
    where: { id: folderId, deletedAt: null },
    select: { id: true, ownerId: true, projectId: true },
  });
  if (!folder) throw new AppError("Folder not found or deleted", 404);
  if ((folder.projectId || null) !== (projectId || null))
    throw new AppError("Document folder must match its project", 400);
  if (folder.projectId) await assertProjectLinkable(user, folder.projectId);
  else if (folder.ownerId !== user.id && !isSuperAdmin(user))
    throw new AppError("Cannot place documents in another user's private folder", 403);
  return folder;
}

export async function createDocument({ user, type, title, projectId = null, taskId = null, folderId = null, visibility = "PRIVATE", locale = "ar" }) {
  if (!DOC_TYPES.includes(type)) throw new AppError("Invalid document type", 400);
  if (!VISIBILITIES.includes(visibility)) throw new AppError("Invalid visibility", 400);
  await assertVisibilityAllowed(user, visibility);
  const safeTitle = String(title || "").trim().slice(0, 200) || defaultTitleFor(type, locale);

  if (projectId) await assertProjectLinkable(user, projectId);
  if (taskId) await assertTaskLinkable(user, taskId, projectId);
  if (folderId) await assertFolderContentPlacement(user, folderId, projectId);

  const contentJson = defaultContentForType(type);
  const uploaded = await uploadJsonViaGoogleDrivePool({
    filename: workspaceDriveFileName(safeTitle, type),
    contentJson,
    context: { projectId, taskId, twsDocument: true, twsType: type },
    metadata: { system: "TOS", module: "TWS", title: safeTitle, type, projectId, taskId },
  });

  const document = await prisma.workspaceDocument.create({
    data: {
      title: safeTitle,
      type,
      contentJson: metadataContentFor({ driveFileId: uploaded.driveFileId, type }),
      plainText: computePlainText(type, contentJson),
      driveFileId: uploaded.driveFileId,
      storageAccountId: uploaded.storageAccountId,
      driveProvider: "GOOGLE_DRIVE",
      storageMode: "GOOGLE_DRIVE",
      ownerId: user.id,
      lastEditedById: user.id,
      projectId,
      taskId,
      folderId,
      visibility,
    },
    include: DOCUMENT_INCLUDE,
  });

  await updateJsonOnDrive({
    fileId: uploaded.driveFileId,
    storageAccountId: uploaded.storageAccountId,
    filename: workspaceDriveFileName(document),
    contentJson,
    metadata: driveMetadataFor(document, { createdAt: document.createdAt }),
  });

  await maybeSnapshotVersion({ document, user, reason: "MANUAL", changeSummary: createdChangeSummaryFor(locale), contentJson });

  await logWorkspaceAudit({ action: "document.created", actorId: user.id, documentId: document.id, metadata: { type, visibility, storage: "GOOGLE_DRIVE", driveFileId: uploaded.driveFileId } });
  return { ...serializeDocument(document, "OWNER"), contentJson, plainText: document.plainText || "" };
}

async function assertVisibilityAllowed(user, visibility) {
  if (visibility !== "TEAM") return;
  if (await canManageAllTws(user)) return;
  const settings = await getShareSettings();
  if (!settings.allowTeamVisibility) {
    throw new AppError("مشاركة الملف مع كل الفريق (TEAM) معطّلة حاليًا من سياسة النظام — استخدم SPECIFIC_USERS بدلًا من ذلك", 403);
  }
}

function createdChangeSummaryFor(locale = "ar") {
  return String(locale || "").toLowerCase().startsWith("en") ? "File created" : "تم إنشاء الملف";
}

function defaultTitleFor(type, locale = "ar") {
  const isEn = String(locale || "").toLowerCase().startsWith("en");
  if (type === "TSHEET") return isEn ? "Untitled spreadsheet" : "جدول بدون عنوان";
  if (type === "TSLIDE") return isEn ? "Untitled presentation" : "عرض تقديمي بدون عنوان";
  if (type === "TDIAGRAM") return isEn ? "Untitled diagram" : "مخطط بدون عنوان";
  return isEn ? "Untitled document" : "مستند بدون عنوان";
}

export async function updateDocumentMeta({ user, documentId, patch = {} }) {
  const document = await getDocumentOr404(documentId);
  await assertDocumentAccess(user, document, "EDIT");

  const data = {};
  if (patch.title !== undefined) data.title = String(patch.title || "").trim().slice(0, 200) || defaultTitleFor(document.type, patch.locale);
  if (patch.visibility !== undefined) {
    if (!VISIBILITIES.includes(patch.visibility)) throw new AppError("Invalid visibility", 400);
    await assertVisibilityAllowed(user, patch.visibility);
    data.visibility = patch.visibility;
  }
  if (patch.folderId !== undefined) {
    if (patch.folderId) await assertFolderContentPlacement(user, patch.folderId,
      patch.projectId !== undefined ? patch.projectId : document.projectId);
    data.folderId = patch.folderId || null;
  }
  if (patch.projectId !== undefined) {
    if (patch.projectId) await assertProjectLinkable(user, patch.projectId);
    if (patch.folderId === undefined && document.folderId)
      await assertFolderContentPlacement(user, document.folderId, patch.projectId);
    data.projectId = patch.projectId || null;
  }
  if (patch.taskId !== undefined) {
    if (patch.taskId) await assertTaskLinkable(user, patch.taskId, patch.projectId !== undefined ? patch.projectId : document.projectId);
    data.taskId = patch.taskId || null;
  }

  const updated = await prisma.workspaceDocument.update({ where: { id: documentId }, data, include: DOCUMENT_INCLUDE });
  if (updated.driveFileId && data.title) {
    const contentJson = await readDocumentContent(updated);
    await updateJsonOnDrive({ fileId: updated.driveFileId, storageAccountId: updated.storageAccountId, filename: workspaceDriveFileName(updated), contentJson, metadata: driveMetadataFor(updated, { renamedAt: new Date().toISOString() }) });
  }
  await logWorkspaceAudit({ action: "document.updated", actorId: user.id, documentId, metadata: { fields: Object.keys(data) } });
  const access = await resolveDocumentAccess(user, updated);
  return serializeDocumentFullAsync(updated, access);
}

const tdocWriteQueues=new Map();
function runTDocWrite(documentId,work){
 const previous=tdocWriteQueues.get(documentId)||Promise.resolve();
 const current=previous.catch(()=>{}).then(work);
 tdocWriteQueues.set(documentId,current);
 return current.finally(()=>{if(tdocWriteQueues.get(documentId)===current)tdocWriteQueues.delete(documentId)});
}
export async function updateDocumentContent(args){
 const doc=await prisma.workspaceDocument.findUnique({where:{id:args.documentId},select:{type:true}});
 if(doc?.type==="TSHEET")return runSheetCollabSerialized(args.documentId,()=>writeDocumentContent(args));
 if(["TDOC","TSLIDE"].includes(doc?.type))return runTDocWrite(args.documentId,()=>writeDocumentContent(args));
 return writeDocumentContent(args);
}
async function writeDocumentContent({ user, documentId, contentJson, publicLinkAuthorized = false }) {
  let document = await getDocumentOr404(documentId);
  if (!publicLinkAuthorized) await assertDocumentAccess(user, document, "EDIT");
  if (document.status === "TRASHED") throw new AppError("لا يمكن تعديل ملف موجود في المحذوفات", 400);

  let mergedConcurrent=false;
  if(document.type==="TDOC" && contentJson?.expectedRevision){
    const current=await readDocumentContent(document);
    if(revisionOf(current.html)!==contentJson.expectedRevision){
      if(typeof contentJson.baseHtml!=="string"||contentJson.baseHtml.length>200000||revisionOf(contentJson.baseHtml)!==contentJson.expectedRevision)throw new AppError("Document has changed. Reload before saving.",409);
      const local=normalizeContentForType("TDOC",contentJson);
      contentJson={...contentJson,html:mergeHtml(contentJson.baseHtml,local.html,current.html)};mergedConcurrent=true;
    }
  }
  let normalized = normalizeContentForType(document.type, contentJson);
  if(document.type==="TSLIDE" && Array.isArray(contentJson?.baseSlides)){
    const current=await readDocumentContent(document);
    const base=normalizeContentForType("TSLIDE",{slides:contentJson.baseSlides}).slides;
    normalized={slides:mergeSlides(base,normalized.slides,current.slides)};
  }
  if(document.type==="TDOC")for(const m of normalized.html.matchAll(/\/api\/tws\/documents\/([a-z0-9_-]+)\/images\/[a-f0-9]{64}/gi))if(m[1]!==documentId)throw new AppError("Foreign image reference",400);
  if(document.type==="TSLIDE")for(const slide of normalized.slides)for(const el of slide.elements){
    const m=String(el.src||"").match(/^\/api\/tws\/documents\/([a-z0-9_-]+)\/images\/[a-f0-9]{64}$/i);
    if(m&&m[1]!==documentId)throw new AppError("Foreign image reference",400);
  }
  const plainText = computePlainText(document.type, normalized);
  const backed = await ensureDriveBackedDocument(document, normalized, user);
  document = backed.document;

  await updateJsonOnDrive({
    fileId: document.driveFileId,
    storageAccountId: document.storageAccountId,
    filename: workspaceDriveFileName(document),
    contentJson: normalized,
    metadata: driveMetadataFor(document, { savedById: user.id }),
  });

  const updated = await prisma.workspaceDocument.update({
    where: { id: documentId },
    data: {
      contentJson: metadataContentFor({ driveFileId: document.driveFileId, type: document.type }),
      plainText,
      storageMode: "GOOGLE_DRIVE",
      driveProvider: "GOOGLE_DRIVE",
      lastEditedById: user.id,
    },
    include: DOCUMENT_INCLUDE,
  });

  await maybeSnapshotVersion({ document: updated, user, reason: "AUTO", contentJson: normalized });
  const versionCount = await prisma.workspaceVersion.count({ where: { documentId } });

  return {
    id: updated.id,
    updatedAt: updated.updatedAt,
    wordCount: wordCountFor(updated.type, normalized),
    ...(updated.type==="TDOC"?{contentRevision:revisionOf(normalized.html),mergedHtml:normalized.html,mergedConcurrent}:{}),
    ...(updated.type==="TSLIDE"?{mergedSlides:normalized.slides}:{}),
    lastEditedBy: updated.lastEditedBy || null,
    versionCount,
  };
}

export async function updatePublicDocumentContent({ user, token, password = null, contentJson, expectedUpdatedAt = null, ip = null }) {
  if (!user?.id) throw new AppError("يجب تسجيل الدخول إلى TOS للتعديل عبر الرابط العام", 401);
  const settings = await getShareSettings();
  if (!settings.publicSharingEnabled) throw new AppError("تم تعطيل روابط المشاركة العامة من إعدادات النظام", 403);

  const link = await prisma.workspaceShareLink.findUnique({ where: { token } });
  if (!link || !link.isActive) throw new AppError("الرابط غير موجود أو تم إيقافه", 404);
  if (link.expiresAt && new Date(link.expiresAt).getTime() < Date.now()) throw new AppError("انتهت صلاحية هذا الرابط", 410);
  if (link.permission !== "EDIT" || !isPublicPermissionAllowed("EDIT", settings)) throw new AppError("هذا الرابط لا يسمح بتعديل الملف", 403);
  if (link.passwordHash && (!password || !await bcrypt.compare(String(password).slice(0, 200), link.passwordHash))) {
    await logWorkspaceAudit({ action: "public_link.edit_password_failed", documentId: link.documentId, ip, metadata: { tokenFingerprint: token.slice(0, 8) } });
    throw new AppError("كلمة المرور غير صحيحة أو مطلوبة", 401);
  }

  const activeUser = await prisma.user.findUnique({ where: { id: user.id }, select: { id: true, status: true } });
  if (activeUser?.status !== "ACTIVE") throw new AppError("Unauthorized", 401);
  const document = await getDocumentOr404(link.documentId);
  const expectedTime = expectedUpdatedAt ? new Date(expectedUpdatedAt).getTime() : NaN;
  if (!Number.isFinite(expectedTime)) throw new AppError("Document revision is required", 400);
  if (expectedTime !== new Date(document.updatedAt).getTime()) throw new AppError("تغير المستند منذ فتح الرابط. أعد تحميله قبل الحفظ.", 409);
  const result = await updateDocumentContent({ user, documentId: link.documentId, contentJson, publicLinkAuthorized: true });
  await logWorkspaceAudit({ action: "public_link.content_updated", actorId: user.id, documentId: link.documentId, ip, metadata: { tokenFingerprint: token.slice(0, 8) } });
  return result;
}

export async function duplicateDocument({ user, documentId }) {
  const document = await getDocumentOr404(documentId);
  await assertDocumentAccess(user, document, "VIEW");
  const sourceContent = await readDocumentContent(document);
  const copyId=crypto.randomUUID();
  if(document.type==="TDOC")sourceContent.html=await cloneTDocImages(sourceContent.html,documentId,copyId);
  if(document.type==="TSLIDE")for(const slide of sourceContent.slides)for(const el of slide.elements)if(el.type==="image"&&el.src?.startsWith("/api/tws/documents/"))el.src=await cloneTDocImages(el.src,documentId,copyId);
  const copyTitle = `${document.title} (نسخة)`.slice(0, 200);
  const uploaded = await uploadJsonViaGoogleDrivePool({
    filename: workspaceDriveFileName(copyTitle, document.type),
    contentJson: sourceContent,
    context: { projectId: document.projectId, taskId: document.taskId, twsDocument: true, twsType: document.type },
    metadata: driveMetadataFor(document, { duplicatedFrom: documentId, title: copyTitle }),
  });

  const copy = await prisma.workspaceDocument.create({
    data: {
      ...(["TDOC","TSLIDE"].includes(document.type)?{id:copyId}:{}),
      title: copyTitle,
      type: document.type,
      contentJson: metadataContentFor({ driveFileId: uploaded.driveFileId, type: document.type }),
      plainText: computePlainText(document.type, sourceContent),
      driveFileId: uploaded.driveFileId,
      storageAccountId: uploaded.storageAccountId,
      driveProvider: "GOOGLE_DRIVE",
      storageMode: "GOOGLE_DRIVE",
      ownerId: user.id,
      projectId: document.projectId,
      taskId: document.taskId,
      folderId: document.folderId,
      visibility: "PRIVATE",
    },
    include: DOCUMENT_INCLUDE,
  });

  await maybeSnapshotVersion({ document: copy, user, reason: "MANUAL", changeSummary: "نسخة من مستند آخر", contentJson: sourceContent });

  await logWorkspaceAudit({ action: "document.duplicated", actorId: user.id, documentId: copy.id, metadata: { sourceDocumentId: documentId, storage: "GOOGLE_DRIVE" } });
  return { ...serializeDocument(copy, "OWNER"), contentJson: sourceContent, plainText: copy.plainText || "" };
}

export async function archiveDocument({ user, documentId }) {
  const document = await getDocumentOr404(documentId);
  await assertDocumentAccess(user, document, "EDIT");
  const updated = await prisma.workspaceDocument.update({ where: { id: documentId }, data: { status: "ARCHIVED" }, include: DOCUMENT_INCLUDE });
  await logWorkspaceAudit({ action: "document.archived", actorId: user.id, documentId });
  return serializeDocument(updated, "EDIT");
}

export async function restoreDocument({ user, documentId }) {
  const document = await getDocumentOr404(documentId);
  await assertDocumentAccess(user, document, "EDIT");
  const updated = await prisma.workspaceDocument.update({
    where: { id: documentId },
    data: { status: "ACTIVE", deletedAt: null },
    include: DOCUMENT_INCLUDE,
  });
  await logWorkspaceAudit({ action: "document.restored", actorId: user.id, documentId });
  return serializeDocument(updated, "EDIT");
}

export async function trashDocument({ user, documentId }) {
  const document = await getDocumentOr404(documentId);
  const level = await assertDocumentAccess(user, document, "EDIT");
  const updated = await prisma.workspaceDocument.update({
    where: { id: documentId },
    data: { status: "TRASHED", deletedAt: new Date() },
    include: DOCUMENT_INCLUDE,
  });
  await logWorkspaceAudit({ action: "document.trashed", actorId: user.id, documentId });
  return { ok: true, document: serializeDocument(updated, level) };
}

// Hard delete — only ever allowed on a document already in the trash, and
// only by its owner or a Super Admin/tws.manage holder. Irreversible, so it
// is always audited before the row disappears (documentId set to null by
// the FK's ON DELETE SET NULL once the row is gone, but the log entry with
// its metadata snapshot survives).
export async function permanentlyDeleteDocument({ user, documentId }) {
  const document = await getDocumentOr404(documentId);
  const level = await assertDocumentAccess(user, document, "OWNER");
  if (document.status !== "TRASHED") throw new AppError("يجب نقل الملف إلى المحذوفات أولًا قبل حذفه نهائيًا", 400);
  await logWorkspaceAudit({ action: "document.permanently_deleted", actorId: user.id, documentId, metadata: { title: document.title, type: document.type, driveFileId: document.driveFileId || null } });
  if (document.driveFileId) await deleteGoogleDriveFile(document.driveFileId, { storageAccountId: document.storageAccountId });
  await prisma.workspaceDocument.delete({ where: { id: documentId } });
  return { ok: true, id: documentId, level };
}

// ------------------------------------------------------------------
// Folders
// ------------------------------------------------------------------

// Phase 07.7: retain folder trees and attached document foreign keys.
// deletedWithFolderId marks descendants deleted by a parent operation, so
// independently deleted descendants cannot be revived by the wrong restore.
async function canManageOtherProjectFolders(user, projectId) {
  if (isSystemAdmin(user)) return true;
  if (!projectId) return isSuperAdmin(user);
  const access = await assertProjectAccess(user, projectId);
  return ["OWNER", "MANAGER"].includes(access.projectRole);
}

async function assertFolderMutationAccess(user, folder) {
  if (folder.projectId) await assertProjectLinkable(user, folder.projectId);
  if (folder.ownerId === user.id || await canManageOtherProjectFolders(user, folder.projectId)) return;
  throw new AppError("Forbidden — folder owner or project manager required", 403);
}

export async function listFolders({ user, projectId = null }) {
  const where = projectId ? { projectId } : { ownerId: user.id, projectId: null };
  if (projectId) await assertProjectLinkable(user, projectId);
  return prisma.workspaceFolder.findMany({ where: { ...where, deletedAt: null }, orderBy: { name: "asc" } });
}

export async function createFolder({ user, name, parentId = null, projectId = null }) {
  const safeName = String(name || "").trim().slice(0, 120);
  if (!safeName) throw new AppError("Folder name is required", 400);
  if (projectId) await assertProjectLinkable(user, projectId);
  if (parentId) {
    // Serialize nested creation with folder-tree deletion. A parent cannot
    // be deleted between the "active" check and the child INSERT.
    return prisma.$transaction(async tx => {
      const lockKey = "tws:folder:" + (projectId || user.id);
      await tx.$queryRawUnsafe(
        "SELECT 1::integer AS acquired FROM (SELECT pg_advisory_xact_lock(hashtext($1))) AS held_lock",
        lockKey
      );
      const parent = await tx.workspaceFolder.findFirst({ where: { id: parentId, deletedAt: null } });
      if (!parent) throw new AppError("Parent folder not found or is deleted", 404);
      await assertFolderMutationAccess(user, parent);
      if ((parent.projectId || null) !== (projectId || null))
        throw new AppError("Parent folder must belong to the same project scope", 400);
      return tx.workspaceFolder.create({ data: { name: safeName, parentId, projectId, ownerId: user.id } });
    });
  }
  return prisma.workspaceFolder.create({ data: { name: safeName, parentId, projectId, ownerId: user.id } });
}

export async function renameFolder({ user, folderId, name }) {
  const folder = await prisma.workspaceFolder.findFirst({ where: { id: folderId, deletedAt: null } });
  if (!folder) throw new AppError("Folder not found", 404);
  await assertFolderMutationAccess(user, folder);
  const safeName = String(name || "").trim().slice(0, 120);
  if (!safeName) throw new AppError("Folder name is required", 400);
  const changed = await prisma.workspaceFolder.updateMany({ where: { id: folderId, deletedAt: null }, data: { name: safeName } });
  if (changed.count !== 1) throw new AppError("Folder was changed or deleted", 409);
  return prisma.workspaceFolder.findUnique({ where: { id: folderId } });
}

async function lockedFolderSubtree(tx, folder) {
  const lockKey = "tws:folder:" + (folder.projectId || folder.ownerId);
  await tx.$queryRawUnsafe(
    "SELECT 1::integer AS acquired FROM (SELECT pg_advisory_xact_lock(hashtext($1))) AS held_lock",
    lockKey
  );
  const all = await tx.workspaceFolder.findMany({
    where: folder.projectId ? { projectId: folder.projectId } : { projectId: null, ownerId: folder.ownerId },
    select: { id: true, parentId: true, deletedAt: true, deletedWithFolderId: true, ownerId: true },
  });
  if (all.length > 5000) throw new AppError("Folder scope too large for one recovery operation", 409);
  const childrenByParent = new Map();
  const rowsById = new Map();
  for (const row of all) {
    rowsById.set(row.id, row);
    if (!row.parentId) continue;
    const children = childrenByParent.get(row.parentId) || [];
    children.push(row.id);
    childrenByParent.set(row.parentId, children);
  }
  const result = [], visited = new Set(), queue = [folder.id];
  while (queue.length) {
    const current = queue.shift();
    if (visited.has(current)) continue;
    visited.add(current);
    const row = rowsById.get(current);
    if (!row) throw new AppError("Folder subtree has inconsistent scope", 409);
    result.push(row);
    for (const child of childrenByParent.get(current) || []) queue.push(child);
  }
  return result;
}

export async function deleteFolder({ user, folderId }) {
  const folder = await prisma.workspaceFolder.findFirst({ where: { id: folderId, deletedAt: null } });
  if (!folder) throw new AppError("Folder not found", 404);
  await assertFolderMutationAccess(user, folder);
  const canManageDescendants = await canManageOtherProjectFolders(user, folder.projectId);
  return prisma.$transaction(async tx => {
    const subtree = await lockedFolderSubtree(tx, folder);
    if (!canManageDescendants && subtree.some(row => !row.deletedAt && row.ownerId !== user.id))
      throw new AppError("Cannot delete folders owned by another user", 403);
    const now = new Date();
    const changed = await tx.workspaceFolder.updateMany({
      where: { id: folder.id, deletedAt: null },
      data: { deletedAt: now, deletedById: user.id, deletedWithFolderId: null },
    });
    if (changed.count !== 1) throw new AppError("Folder already deleted", 409);
    const descendants = subtree.filter(row => row.id !== folder.id && !row.deletedAt).map(row => row.id);
    if (descendants.length) await tx.workspaceFolder.updateMany({
      where: { id: { in: descendants }, deletedAt: null },
      data: { deletedAt: now, deletedById: user.id, deletedWithFolderId: folder.id },
    });
    await tx.workspaceAuditLog.create({
      data: { action: "folder.trashed", actorId: user.id, metadata: {
        folderId: folder.id, projectId: folder.projectId, title: folder.name,
        descendantCount: descendants.length, recoverable: true,
      } },
    });
    return { ok: true, id: folder.id, recoverable: true, descendantCount: descendants.length };
  });
}

export async function listDeletedFolders({ user, projectId = null, limit = 100 }) {
  if (projectId) await assertProjectLinkable(user, projectId);
  const where = { deletedAt: { not: null }, deletedWithFolderId: null,
    ...(projectId ? { projectId } : { projectId: null, ownerId: user.id }) };
  const take = Math.max(1, Math.min(100, Number(limit) || 100));
  const canManageDescendants = await canManageOtherProjectFolders(user, projectId);
  // Do not expose metadata/counts of another owner's deleted private folders.
  if (!canManageDescendants) where.ownerId = user.id;
  const [total, rows] = await prisma.$transaction([
    prisma.workspaceFolder.count({ where }),
    prisma.workspaceFolder.findMany({
      where, orderBy: { deletedAt: "desc" }, take,
      select: { id: true, name: true, parentId: true, ownerId: true, projectId: true, deletedAt: true,
        parent: { select: { deletedAt: true } }, project: { select: { archivedAt: true } } },
    }),
  ]);
  return { total, items: rows.map(({ parent, project, ...row }) => ({
    ...row, canRestore: !parent?.deletedAt && !project?.archivedAt,
  })) };
}

export async function restoreFolder({ user, folderId }) {
  const folder = await prisma.workspaceFolder.findFirst({
    where: { id: folderId, deletedAt: { not: null }, deletedWithFolderId: null },
  });
  if (!folder) throw new AppError("Deleted folder not found", 404);
  await assertFolderMutationAccess(user, folder);
  if (folder.projectId) {
    const project = await prisma.project.findUnique({ where: { id: folder.projectId }, select: { archivedAt: true } });
    if (!project || project.archivedAt) throw new AppError("Restore the parent project first", 409);
  }
  if (folder.parentId) {
    const parent = await prisma.workspaceFolder.findUnique({ where: { id: folder.parentId }, select: { deletedAt: true } });
    if (!parent || parent.deletedAt) throw new AppError("Restore the parent folder first", 409);
  }
  return prisma.$transaction(async tx => {
    await lockedFolderSubtree(tx, folder);
    const changed = await tx.workspaceFolder.updateMany({
      where: { id: folder.id, deletedAt: folder.deletedAt, deletedWithFolderId: null },
      data: { deletedAt: null, deletedById: null, deletedWithFolderId: null },
    });
    if (changed.count !== 1) throw new AppError("Folder restore conflict", 409);
    const descendants = await tx.workspaceFolder.updateMany({
      where: { deletedWithFolderId: folder.id, deletedAt: { not: null } },
      data: { deletedAt: null, deletedById: null, deletedWithFolderId: null },
    });
    await tx.workspaceAuditLog.create({ data: { action: "folder.restored", actorId: user.id,
      metadata: { folderId: folder.id, projectId: folder.projectId, descendantCount: descendants.count } } });
    return { ok: true, restored: true, id: folder.id, descendantCount: descendants.count };
  });
}

export async function patchSheetCollaboration({ user, documentId, patch }) {
  return runSheetCollabSerialized(documentId, async () => {
    const current = await getDocument({ user, documentId });
    if (current.type !== "TSHEET") throw new AppError("Collaboration patch is only available for T-Sheets", 400);
    if (!["EDIT", "OWNER"].includes(current.access)) throw new AppError("Forbidden", 403);

    const normalizedPatch = normalizeSheetCollabPatch(patch);
    if (!normalizedPatch || !sheetCollabPatchHasChanges(normalizedPatch)) throw new AppError("Sheet patch is empty or invalid", 400);
    if (!(current.contentJson?.sheets || []).some((sheet) => sheet.id === normalizedPatch.sheetId)) throw new AppError("Sheet not found", 404);

    const currentSheet=current.contentJson.sheets.find(s=>s.id===normalizedPatch.sheetId);
    assertSheetPatchPreconditions(currentSheet,normalizedPatch,patch.expected);
    const mergedContent = applySheetCollabPatch(current.contentJson, normalizedPatch);
    const nextSheet=mergedContent.sheets.find(s=>s.id===normalizedPatch.sheetId);
    const coords=ref=>{const m=/^([A-Z]+)([0-9]+)$/.exec(ref||"");if(!m)return null;return [Array.from(m[1]).reduce((a,c)=>a*26+c.charCodeAt(0)-64,0),Number(m[2])]};
    for(const [ref,cell] of Object.entries(normalizedPatch.cells||{})){
      if(!cell)continue;const c=coords(ref),value=String(cell.v??"");
      for(const rule of nextSheet.dataValidations||[]){
        const a=coords(rule.start),b=coords(rule.end);if(!c||!a||!b||c.some((v,i)=>v<Math.min(a[i],b[i])||v>Math.max(a[i],b[i])))continue;
        if(!value.trim()&&rule.allowBlank!==false)continue;
        if(rule.type==="number"&&(!value.trim()||!Number.isFinite(Number(value)))||rule.type==="list"&&!(rule.values||[]).includes(value))throw new AppError("القيمة غير مسموحة وفق قاعدة التحقق في "+ref,400);
      }
    }
    const document = await writeDocumentContent({ user, documentId, contentJson: mergedContent });
    await logWorkspaceAudit({
      action: "sheet.collaboration_patch",
      actorId: user.id,
      documentId,
      metadata: {
        sheetId: normalizedPatch.sheetId,
        mutationId: normalizedPatch.mutationId || null,
        cellChanges: Object.keys(normalizedPatch.cells).length,
        formatChanges: Object.keys(normalizedPatch.formats).length,
        structuralChanges: Object.keys(normalizedPatch.replace),
      },
    });
    return { document, patch: normalizedPatch };
  });
}

// ------------------------------------------------------------------
// Versions
// ------------------------------------------------------------------

export async function listVersions({ user, documentId }) {
  const document = await getDocumentOr404(documentId);
  await assertDocumentAccess(user, document, "VIEW");
  const versions = await prisma.workspaceVersion.findMany({
    where: { documentId },
    orderBy: { versionNumber: "desc" },
    include: { createdBy: { select: { id: true, name: true, avatarUrl: true } } },
  });
  return versions.map((version) => ({
    id: version.id,
    versionNumber: version.versionNumber,
    createdBy: version.createdBy,
    createdAt: version.createdAt,
    changeSummary: version.changeSummary,
  }));
}

export async function authorizeTDocMedia({user,documentId,edit=false}){
 const doc=await getDocumentOr404(documentId);
 await assertDocumentAccess(user,doc,edit?"EDIT":"VIEW");
 if(doc.type!=="TDOC"||doc.status==="TRASHED"||doc.deletedAt)throw new AppError("Document not available",404);
 return doc;
}
export async function searchTDocMentionUsers({user,documentId,query}){
 const doc=await authorizeTDocMedia({user,documentId});await assertDocumentAccess(user,doc,"COMMENT");
 const q=String(query||"").trim().slice(0,100);if(q.length<2)return [];
 const candidates=await prisma.user.findMany({where:{status:"ACTIVE",role:{in:INTERNAL_ACTIVE_ROLES},OR:[{name:{contains:q,mode:"insensitive"}},{email:{contains:q,mode:"insensitive"}}]},select:{id:true,name:true,email:true,role:true,status:true},take:25});
 const result=[];for(const target of candidates)if(meetsLevel(await resolveDocumentAccess(target,doc),"VIEW"))result.push({id:target.id,name:target.name,email:target.email});
 return result;
}
async function authorizeWorkspaceImage({user,documentId,edit=false}){
 const doc=await getDocumentOr404(documentId);await assertDocumentAccess(user,doc,edit?"EDIT":"VIEW");
 if(!["TDOC","TSLIDE"].includes(doc.type)||doc.status==="TRASHED"||doc.deletedAt)throw new AppError("Document not available",404);
 return doc;
}
export async function uploadTDocImage({user,documentId,buffer}){
 await authorizeWorkspaceImage({user,documentId,edit:true});
 return storeTDocImage(documentId,buffer);
}
export async function getTDocImage({user,documentId,imageId}){
 await authorizeWorkspaceImage({user,documentId});
 return readTDocImage(documentId,imageId);
}
export async function importTSlidePptx({user,documentId,buffer}){
 const doc=await authorizeWorkspaceImage({user,documentId,edit:true});
 if(doc.type!=="TSLIDE")throw new AppError("PPTX import is only supported for T-Slides",400);
 const data=await parseSlidePptx(buffer,{storeImage:async bytes=>(await storeTDocImage(documentId,bytes)).url});
 return {...normalizeContentForType("TSLIDE",data),warnings:data.warnings};
}
export async function listTDocSuggestions({user,documentId}){
 const doc=await authorizeTDocMedia({user,documentId});
 const rows=await prisma.$queryRaw`SELECT * FROM "WorkspaceSuggestion" WHERE "documentId"=${documentId} ORDER BY "createdAt" DESC LIMIT 500`;
 return rows;
}
export async function createTDocSuggestion({user,documentId,input}){
 return runTDocWrite(documentId,async()=>{
 const doc=await authorizeTDocMedia({user,documentId});await assertDocumentAccess(user,doc,"COMMENT");
 const current=await readDocumentContent(doc);
 if(input?.revision!==revisionOf(current.html))throw new AppError("Document changed; reload before suggesting",409);
 const draftId=typeof input?.draftId==="string"?input.draftId:null;
 if(draftId){
  if(!/^[0-9a-f-]{36}$/i.test(draftId))throw new AppError("Invalid suggestion id",400);
  const existing=(await prisma.$queryRaw`SELECT * FROM "WorkspaceSuggestion" WHERE "id"=${draftId} AND "documentId"=${documentId} AND "authorId"=${user.id} AND "status"='PENDING'`)[0];
  if(!existing||existing.revision!==input.revision)throw new AppError("Suggestion no longer editable",409);
  if(input.removed===input.inserted){const rows=await prisma.$queryRaw`UPDATE "WorkspaceSuggestion" SET "status"='REJECTED' WHERE "id"=${draftId} RETURNING *`;return rows[0]}
  const p=validateSuggestion(current.html,input);
  const rows=await prisma.$queryRaw`UPDATE "WorkspaceSuggestion" SET "start"=${p.start},"end"=${p.end},"removed"=${p.removed},"inserted"=${p.inserted} WHERE "id"=${draftId} RETURNING *`;
  return rows[0]
 }
 const p=validateSuggestion(current.html,input),id=crypto.randomUUID(),color=suggestionColor(user.id);
 const count=await prisma.$queryRaw`SELECT count(*)::integer AS n FROM "WorkspaceSuggestion" WHERE "documentId"=${documentId} AND "status"='PENDING'`;
 if(count[0]?.n>=200)throw new AppError("Review pending suggestions first",409);
 const rows=await prisma.$queryRaw`INSERT INTO "WorkspaceSuggestion" ("id","documentId","authorId","authorName","color","revision","start","end","removed","inserted") VALUES (${id},${documentId},${user.id},${String(user.name||"User").slice(0,200)},${color},${p.revision},${p.start},${p.end},${p.removed},${p.inserted}) RETURNING *`;
 await logWorkspaceAudit({action:"suggestion.created",actorId:user.id,documentId,metadata:{suggestionId:id}});
 return rows[0];
 })
}
export async function decideTDocSuggestions({user,documentId,id,decision}){
 if(!["ACCEPT","REJECT"].includes(decision))throw new AppError("Invalid decision",400);
 return runTDocWrite(documentId,async()=>{
 const doc=await authorizeTDocMedia({user,documentId,edit:true});
 const all=await prisma.$queryRaw`SELECT * FROM "WorkspaceSuggestion" WHERE "documentId"=${documentId} AND "status"='PENDING' ORDER BY "createdAt"`;
 const selected=id==="all"?all:all.filter(p=>p.id===id);
 if(!selected.length)throw new AppError("No pending suggestions",404);
 let contentRevision=null;
 if(decision==="ACCEPT"){
  const current=await readDocumentContent(doc),old=revisionOf(current.html);
  const html=applySuggestions(current.html,selected);
  const saved=await writeDocumentContent({user,documentId,contentJson:{...current,html,expectedRevision:old}});
  contentRevision=saved.contentRevision;
  // Other pending nonoverlapping proposals can be rebased after this exact edit.
  const others=all.filter(p=>!selected.some(x=>x.id===p.id));
  for(const p of others){
    if(p.revision!==old)continue;
    let shift=0,conflict=false;
    for(const q of selected){
      if(q.start===p.start||q.start<p.end&&q.end>p.start){conflict=true;break}
      if(q.end<=p.start)shift+=q.inserted.length-q.removed.length;
    }
    if(conflict)await prisma.$executeRaw`UPDATE "WorkspaceSuggestion" SET "status"='CONFLICT' WHERE "id"=${p.id} AND "status"='PENDING'`;
    else await prisma.$executeRaw`UPDATE "WorkspaceSuggestion" SET "revision"=${contentRevision},"start"=${p.start+shift},"end"=${p.end+shift} WHERE "id"=${p.id} AND "status"='PENDING'`;
  }
 }
 const state=decision==="ACCEPT"?"ACCEPTED":"REJECTED";
 for(const p of selected)await prisma.$executeRaw`UPDATE "WorkspaceSuggestion" SET "status"=${state},"decidedAt"=NOW(),"decidedById"=${user.id} WHERE "id"=${p.id} AND "status"='PENDING'`;
 await logWorkspaceAudit({action:"suggestion."+state.toLowerCase(),actorId:user.id,documentId,metadata:{count:selected.length}});
 return {count:selected.length,contentRevision,status:state};
 })
}

export async function getTDocVersion({ user, documentId, versionId }) {
  const doc = await getDocumentOr404(documentId);
  await assertDocumentAccess(user, doc, "VIEW");
  if(!["TDOC","TSHEET","TSLIDE"].includes(doc.type) || doc.status === "TRASHED") throw new AppError("Document not available",404);
  const version = await prisma.workspaceVersion.findFirst({ where: { id: versionId, documentId } });
  if(!version) throw new AppError("Version not found",404);
  const content = normalizeContentForType(doc.type,version.driveFileId ? await readJsonFromDrive(version.driveFileId,version.storageAccountId) : version.contentJson);
  return {id:version.id,versionNumber:version.versionNumber,changeSummary:version.changeSummary,type:doc.type,html:content.html,contentJson:content};
}

export async function createManualVersion({ user, documentId, changeSummary = null }) {
  const document = await getDocumentOr404(documentId);
  await assertDocumentAccess(user, document, "EDIT");
  const version = await maybeSnapshotVersion({ document, user, reason: "MANUAL", changeSummary: changeSummary ? String(changeSummary).slice(0, 300) : "حفظ يدوي" });
  return version;
}

export async function restoreVersion(args){
 const doc=await prisma.workspaceDocument.findUnique({where:{id:args.documentId},select:{type:true}});
 if(doc?.type==="TSHEET")return runSheetCollabSerialized(args.documentId,()=>restoreVersionInternal(args));
 if(["TDOC","TSLIDE"].includes(doc?.type))return runTDocWrite(args.documentId,()=>restoreVersionInternal(args));
 return restoreVersionInternal(args);
}
async function restoreVersionInternal({ user, documentId, versionId }) {
  let document = await getDocumentOr404(documentId);
  await assertDocumentAccess(user, document, "EDIT");
  const version = await prisma.workspaceVersion.findUnique({ where: { id: versionId } });
  if (!version || version.documentId !== documentId) throw new AppError("Version not found", 404);

  const versionContent = normalizeContentForType(document.type, version.driveFileId ? await readJsonFromDrive(version.driveFileId, version.storageAccountId) : version.contentJson);
  const backed = await ensureDriveBackedDocument(document, versionContent, user);
  document = backed.document;
  await updateJsonOnDrive({
    fileId: document.driveFileId,
    storageAccountId: document.storageAccountId,
    filename: workspaceDriveFileName(document),
    contentJson: versionContent,
    metadata: driveMetadataFor(document, { restoredFromVersion: version.versionNumber }),
  });

  const updated = await prisma.workspaceDocument.update({
    where: { id: documentId },
    data: {
      contentJson: metadataContentFor({ driveFileId: document.driveFileId, type: document.type }),
      plainText: computePlainText(document.type, versionContent),
      storageMode: "GOOGLE_DRIVE",
      driveProvider: "GOOGLE_DRIVE",
      lastEditedById: user.id,
    },
    include: DOCUMENT_INCLUDE,
  });

  await maybeSnapshotVersion({ document: updated, user, reason: "RESTORE", changeSummary: `استرجاع من نسخة #${version.versionNumber}`, contentJson: versionContent });
  await logWorkspaceAudit({ action: "version.restored", actorId: user.id, documentId, metadata: { versionId, versionNumber: version.versionNumber } });

  return { ...serializeDocument(updated, "EDIT"), contentJson: versionContent, plainText: updated.plainText || "" };
}

// ------------------------------------------------------------------
// Permissions (sharing within TOS)
// ------------------------------------------------------------------

export async function listPermissions({ user, documentId }) {
  const document = await getDocumentOr404(documentId);
  await assertDocumentAccess(user, document, "EDIT");
  return prisma.workspacePermission.findMany({
    where: { documentId },
    include: { user: { select: { id: true, name: true, email: true, role: true, avatarUrl: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function setPermission({ user, documentId, userId = null, roleId = null, permission }) {
  const document = await getDocumentOr404(documentId);
  await assertDocumentAccess(user, document, "OWNER");
  if (!["VIEW", "COMMENT", "EDIT", "OWNER"].includes(permission)) throw new AppError("Invalid permission level", 400);
  if (!userId && !roleId) throw new AppError("userId or roleId is required", 400);

  const settings = await getShareSettings();
  if (!settings.allowResharing && document.ownerId !== user.id && !(await canManageAllTws(user))) {
    throw new AppError("إعادة المشاركة غير مسموحة حسب سياسة النظام — فقط مالك الملف يمكنه المشاركة", 403);
  }

  if (userId) {
    const target = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, status: true, role: true } });
    if (!target || target.status !== "ACTIVE" || !INTERNAL_ACTIVE_ROLES.includes(target.role)) throw new AppError("Invalid user for sharing", 400);
    if (document.projectId && !settings.allowShareOutsideProject) {
      const membership = await prisma.projectMember.findFirst({ where: { projectId: document.projectId, userId } });
      if (!membership) throw new AppError("لا يمكن مشاركة ملف مشروع مع مستخدم خارج فريق المشروع حسب سياسة النظام", 403);
    }
  }
  if (roleId && !INTERNAL_ACTIVE_ROLES.includes(roleId)) throw new AppError("Invalid role for sharing", 400);

  const existing = await prisma.workspacePermission.findFirst({ where: { documentId, userId: userId || null, roleId: userId ? null : roleId || null } });
  let result;
  if (existing) {
    result = await prisma.workspacePermission.update({ where: { id: existing.id }, data: { permission }, include: { user: { select: { id: true, name: true, email: true, role: true } } } });
  } else {
    result = await prisma.workspacePermission.create({
      data: { documentId, userId: userId || null, roleId: userId ? null : roleId || null, permission },
      include: { user: { select: { id: true, name: true, email: true, role: true } } },
    });
  }

  // A PRIVATE document that just gained its first explicit share becomes
  // SPECIFIC_USERS — an honest, auditable label instead of silently staying
  // "PRIVATE" while actually being shared. Existing access is unaffected
  // either way (SPECIFIC_USERS resolves identically to PRIVATE: owner +
  // explicit grants only), so this is purely a safe, additive label change.
  if (document.visibility === "PRIVATE") {
    await prisma.workspaceDocument.update({ where: { id: documentId }, data: { visibility: "SPECIFIC_USERS" } });
  }

  if (userId) {
    await notifyUser({
      recipientId: userId,
      actorId: user.id,
      type: "tws.shared",
      title: `${user.name || "شخص"} شارك معك ملفًا في TWS`,
      body: document.title,
      metadata: { documentId, documentType: document.type, permission },
    });
  }

  await logWorkspaceAudit({ action: "permission.granted", actorId: user.id, documentId, targetUserId: userId || null, metadata: { roleId, permission } });
  return result;
}

export async function updatePermission({ user, permissionId, permission }) {
  if (!["VIEW", "COMMENT", "EDIT", "OWNER"].includes(permission)) throw new AppError("Invalid permission level", 400);
  const existing = await prisma.workspacePermission.findUnique({ where: { id: permissionId } });
  if (!existing) throw new AppError("Permission not found", 404);
  const document = await getDocumentOr404(existing.documentId);
  await assertDocumentAccess(user, document, "OWNER");
  const updated = await prisma.workspacePermission.update({ where: { id: permissionId }, data: { permission } });
  await logWorkspaceAudit({ action: "permission.updated", actorId: user.id, documentId: existing.documentId, targetUserId: existing.userId, metadata: { permissionId, permission } });
  return updated;
}

export async function deletePermission({ user, permissionId }) {
  const existing = await prisma.workspacePermission.findUnique({ where: { id: permissionId } });
  if (!existing) throw new AppError("Permission not found", 404);
  const document = await getDocumentOr404(existing.documentId);
  await assertDocumentAccess(user, document, "OWNER");
  await prisma.workspacePermission.delete({ where: { id: permissionId } });

  // Mirror the auto-upgrade above: if that was the last explicit grant on a
  // SPECIFIC_USERS document, it reverts to PRIVATE (again, purely a label —
  // access resolution is identical for both).
  if (document.visibility === "SPECIFIC_USERS") {
    const remaining = await prisma.workspacePermission.count({ where: { documentId: document.id } });
    if (remaining === 0) await prisma.workspaceDocument.update({ where: { id: document.id }, data: { visibility: "PRIVATE" } });
  }

  await logWorkspaceAudit({ action: "permission.removed", actorId: user.id, documentId: existing.documentId, targetUserId: existing.userId, metadata: { permissionId } });
  return { ok: true, id: permissionId, documentId: existing.documentId };
}

// ------------------------------------------------------------------
// Share links (public, branded viewer)
// ------------------------------------------------------------------

function generateShareToken() {
  return crypto.randomBytes(24).toString("hex");
}

function serializeShareLink(link) {
  return {
    id: link.id,
    documentId: link.documentId,
    token: link.token,
    permission: link.permission,
    expiresAt: link.expiresAt,
    hasPassword: Boolean(link.passwordHash),
    isActive: link.isActive,
    createdAt: link.createdAt,
  };
}

function validateExpiresAt(expiresAt, maxExpiryDays) {
  if (!expiresAt) return null;
  const date = new Date(expiresAt);
  if (Number.isNaN(date.getTime())) throw new AppError("تاريخ انتهاء الصلاحية غير صالح", 400);
  if (date.getTime() <= Date.now()) throw new AppError("لا يمكن إنشاء رابط منتهي الصلاحية بالفعل", 400);
  if (maxExpiryDays) {
    const maxDate = new Date(Date.now() + maxExpiryDays * 24 * 60 * 60 * 1000);
    if (date.getTime() > maxDate.getTime()) throw new AppError(`أقصى مدة صلاحية لرابط المشاركة هي ${maxExpiryDays} يومًا`, 400);
  }
  return date;
}

export async function listShareLinks({ user, documentId }) {
  const document = await getDocumentOr404(documentId);
  await assertDocumentAccess(user, document, "OWNER");
  const links = await prisma.workspaceShareLink.findMany({ where: { documentId }, orderBy: { createdAt: "desc" } });
  return links.map(serializeShareLink);
}

export async function createShareLink({ user, documentId, expiresAt = null, password = null, permission = "VIEW" }) {
  const document = await getDocumentOr404(documentId);
  await assertDocumentAccess(user, document, "OWNER");

  const settings = await getShareSettings();
  if (!settings.publicSharingEnabled) throw new AppError("المشاركة العامة معطّلة حاليًا من إعدادات النظام", 403);
  if (settings.requirePasswordForPublic && !password) throw new AppError("كلمة المرور مطلوبة لأي رابط عام حسب سياسة النظام الحالية", 400);
  if (password && !settings.allowPasswordProtection) throw new AppError("حماية روابط المشاركة بكلمة مرور غير مفعّلة حاليًا", 400);

  assertPublicPermissionAllowed(permission, settings);
  const validatedExpiry = validateExpiresAt(expiresAt, settings.maxExpiryDays);
  const token = generateShareToken();
  const passwordHash = password ? await bcrypt.hash(String(password).slice(0, 200), 10) : null;

  // One active public link per document is a mandatory security rule — not
  // a configurable setting. It is always enforced here regardless of what
  // TwsShareSettings.enforceOneActiveLink says (that column is kept only so
  // the UI can still display the rule as always-on; it can no longer turn
  // this off).
  const link = await prisma.$transaction(async (tx) => {
    await tx.workspaceShareLink.updateMany({ where: { documentId, isActive: true }, data: { isActive: false } });
    // Public COMMENT is not implemented server-side yet — every public link
    // is VIEW-only regardless of what's requested (spec-mandated fallback).
    return tx.workspaceShareLink.create({
      data: { documentId, token, permission, expiresAt: validatedExpiry, passwordHash, createdById: user.id },
    });
  });

  if (document.visibility !== "PUBLIC_LINK") {
    await prisma.workspaceDocument.update({ where: { id: documentId }, data: { visibility: "PUBLIC_LINK" } });
  }

  await logWorkspaceAudit({ action: "share_link.created", actorId: user.id, documentId, metadata: { linkId: link.id, hasPassword: Boolean(passwordHash), expiresAt: validatedExpiry } });
  return serializeShareLink(link);
}

export async function regenerateShareLink({ user, documentId }) {
  const document = await getDocumentOr404(documentId);
  await assertDocumentAccess(user, document, "OWNER");

  const current = await prisma.workspaceShareLink.findFirst({ where: { documentId, isActive: true }, orderBy: { createdAt: "desc" } });
  const policy=await getShareSettings();
  const token = generateShareToken();

  const link = await prisma.$transaction(async (tx) => {
    if (current) await tx.workspaceShareLink.update({ where: { id: current.id }, data: { isActive: false } });
    return tx.workspaceShareLink.create({
      data: {
        documentId,
        token,
        permission: current && isPublicPermissionAllowed(current.permission, policy) ? current.permission : "VIEW",
        expiresAt: current?.expiresAt || null,
        passwordHash: current?.passwordHash || null,
        createdById: user.id,
      },
    });
  });

  await logWorkspaceAudit({ action: "share_link.regenerated", actorId: user.id, documentId, metadata: { previousLinkId: current?.id || null, newLinkId: link.id } });
  return serializeShareLink(link);
}

export async function updateShareLink({ user, shareLinkId, patch = {} }) {
  const existing = await prisma.workspaceShareLink.findUnique({ where: { id: shareLinkId } });
  if (!existing) throw new AppError("Share link not found", 404);
  const document = await getDocumentOr404(existing.documentId);
  await assertDocumentAccess(user, document, "OWNER");
  const settings = await getShareSettings();

  const data = {};
  if (patch.isActive !== undefined) data.isActive = Boolean(patch.isActive);
  // permission is always forced to VIEW — public COMMENT is not implemented.
  if (patch.expiresAt !== undefined) data.expiresAt = patch.expiresAt ? validateExpiresAt(patch.expiresAt, settings.maxExpiryDays) : null;
  if (patch.password !== undefined) {
    if (patch.password && !settings.allowPasswordProtection) throw new AppError("حماية روابط المشاركة بكلمة مرور غير مفعّلة حاليًا", 400);
    data.passwordHash = patch.password ? await bcrypt.hash(String(patch.password).slice(0, 200), 10) : null;
  }

  // Reactivating a link (isActive: true) must never result in two active
  // links for the same document — mandatory, not configurable. Deactivate
  // every other link first, in the same transaction.
  const updated = data.isActive === true
    ? await prisma.$transaction(async (tx) => {
        await tx.workspaceShareLink.updateMany({ where: { documentId: existing.documentId, isActive: true, id: { not: shareLinkId } }, data: { isActive: false } });
        return tx.workspaceShareLink.update({ where: { id: shareLinkId }, data });
      })
    : await prisma.workspaceShareLink.update({ where: { id: shareLinkId }, data });

  await logWorkspaceAudit({ action: "share_link.updated", actorId: user.id, documentId: existing.documentId, metadata: { linkId: shareLinkId, patch: Object.keys(data) } });
  return serializeShareLink(updated);
}

export async function revokeShareLink({ user, shareLinkId }) {
  const existing = await prisma.workspaceShareLink.findUnique({ where: { id: shareLinkId } });
  if (!existing) throw new AppError("Share link not found", 404);
  const document = await getDocumentOr404(existing.documentId);
  await assertDocumentAccess(user, document, "OWNER");
  const updated = await prisma.workspaceShareLink.update({ where: { id: shareLinkId }, data: { isActive: false } });
  await logWorkspaceAudit({ action: "share_link.revoked", actorId: user.id, documentId: existing.documentId, metadata: { linkId: shareLinkId } });
  return serializeShareLink(updated);
}

// Kept for API-shape backward compatibility with the DELETE /share-links/:id
// route — internally this now only revokes (deactivates) the link instead of
// hard-deleting it, so history stays available for audit as required.
export async function deleteShareLink({ user, shareLinkId }) {
  const result = await revokeShareLink({ user, shareLinkId });
  return { ok: true, id: shareLinkId, documentId: result.documentId };
}

export async function getPublicDocumentByToken({ token, password = null, ip = null }) {
  // Checked first, before touching the token at all: if public sharing is
  // globally disabled, every link — old or new — must stop working, and the
  // response must be identical whether or not the token actually exists (no
  // hint to an anonymous caller either way).
  const settings = await getShareSettings();
  if (!settings.publicSharingEnabled) {
    throw new AppError("تم تعطيل روابط المشاركة العامة من إعدادات النظام", 403);
  }

  const link = await prisma.workspaceShareLink.findUnique({ where: { token } });
  if (!link || !link.isActive) throw new AppError("الرابط غير موجود أو تم إيقافه", 404);
  if (link.expiresAt && new Date(link.expiresAt).getTime() < Date.now()) throw new AppError("انتهت صلاحية هذا الرابط", 410);

  const document = await prisma.workspaceDocument.findUnique({
    where: { id: link.documentId },
    include: { owner: { select: { name: true } } },
  });
  if (!document || document.status === "TRASHED" || document.deletedAt) throw new AppError("الملف غير موجود", 404);

  const tokenFingerprint = token.slice(0, 8);
  if (link.passwordHash) {
    if (!password) {
      await logWorkspaceAudit({ action: "public_link.password_required", documentId: document.id, ip, metadata: { tokenFingerprint } });
      throw new AppError("كلمة المرور مطلوبة", 401);
    }
    const valid = await bcrypt.compare(String(password), link.passwordHash);
    await logWorkspaceAudit({ action: valid ? "public_link.password_success" : "public_link.password_failed", documentId: document.id, ip, metadata: { tokenFingerprint } });
    if (!valid) throw new AppError("كلمة المرور غير صحيحة", 401);
  } else {
    await logWorkspaceAudit({ action: "public_link.accessed", documentId: document.id, ip, metadata: { tokenFingerprint } });
  }

  return {
    title: document.title,
    type: document.type,
    contentJson: await readDocumentContent(document),
    ownerName: document.owner?.name || "تميّز الرواد",
    permission: isPublicPermissionAllowed(link.permission, settings) ? link.permission : "VIEW",
    updatedAt: document.updatedAt,
    allowDownloads: settings.allowPublicDownloads,
  };
}

export async function createPublicLinkComment({user,token,password,body,ip}){
  const view=await getPublicDocumentByToken({token,password,ip});
  if(view.permission!=="COMMENT")throw new AppError("رابط المشاهدة لا يسمح بالتعليق",403);
  const safeBody=stripTags(String(body||"")).trim().slice(0,2000);
  if(!safeBody)throw new AppError("Comment body is required",400);
  const comment=await prisma.$transaction(async tx=>{
    const link=await tx.workspaceShareLink.findUnique({where:{token},include:{document:{select:{status:true,deletedAt:true}}}});
    const policy=await tx.twsShareSettings.findUnique({where:{id:SHARE_SETTINGS_ID}});
    if(!link?.isActive||link.permission!=="COMMENT"||link.expiresAt&&link.expiresAt<=new Date()||link.document.deletedAt||link.document.status==="TRASHED"||!policy?.publicSharingEnabled||!isPublicPermissionAllowed("COMMENT", policy))throw new AppError("Link unavailable or comment disabled",403);
    if(link.passwordHash&&(!password||!await bcrypt.compare(String(password),link.passwordHash)))throw new AppError("Invalid password",401);
    const active=await tx.user.findUnique({where:{id:user.id},select:{status:true}});
    if(active?.status!=="ACTIVE")throw new AppError("Unauthorized",401);
    return tx.workspaceComment.create({data:{documentId:link.documentId,userId:user.id,body:safeBody}});
  });
  await logWorkspaceAudit({action:"public_link.comment_created",actorId:user.id,documentId:comment.documentId,ip,metadata:{commentId:comment.id}});
  return {id:comment.id,documentId:comment.documentId,createdAt:comment.createdAt};
}

// ------------------------------------------------------------------
// Comments
// ------------------------------------------------------------------

export async function listComments({ user, documentId }) {
  const document = await getDocumentOr404(documentId);
  await assertDocumentAccess(user, document, "VIEW");
  return prisma.workspaceComment.findMany({
    where: { documentId, deletedAt: null },
    include: { user: { select: { id: true, name: true, avatarUrl: true } } },
    orderBy: { createdAt: "asc" },
  });
}

export async function createComment({ user, documentId, body, blockId = null, slideId = null, cellRef = null, replyToId = null, mentionUserIds = [] }) {
  const document = await getDocumentOr404(documentId);
  await assertDocumentAccess(user, document, "COMMENT");
  if(document.status === "TRASHED") throw new AppError("Document not available",404);
  let parent = null;
  if(replyToId){
    if(document.type !== "TDOC") throw new AppError("Replies are only supported in T-Docs",400);
    parent = await prisma.workspaceComment.findFirst({where:{id:replyToId,documentId,deletedAt:null,status:"OPEN"}});
    if(!parent || parent.blockId?.startsWith("tdoc-reply-v1:")) throw new AppError("Open parent comment not found",404);
    blockId = "tdoc-reply-v1:"+parent.id;
  } else if(String(blockId||"").startsWith("tdoc-reply-v1:")) throw new AppError("Use replyToId",400);
  const mentions = [];
  if(!Array.isArray(mentionUserIds) || mentionUserIds.length>10) throw new AppError("Invalid mentions",400);
  for(const id of new Set(mentionUserIds)){
    if(typeof id!=="string")throw new AppError("Invalid mention",400);
    const target=await prisma.user.findUnique({where:{id},select:{id:true,name:true,status:true,role:true}});
    if(!target || target.status!=="ACTIVE" || !meetsLevel(await resolveDocumentAccess(target,document),"VIEW")) throw new AppError("Mentioned user has no document access",403);
    mentions.push(target.id);
  }
  const safeBody = stripTags(String(body || "")).slice(0, 2000);
  if (!safeBody) throw new AppError("Comment body is required", 400);
  const comment = await prisma.workspaceComment.create({
    data: { documentId, userId: user.id, body: safeBody, blockId, slideId, cellRef },
    include: { user: { select: { id: true, name: true, avatarUrl: true } } },
  });

  await notifyUser({
    recipientId: document.ownerId,
    actorId: user.id,
    type: "tws.comment",
    title: `${user.name || "شخص"} علّق على ملفك في TWS`,
    body: `${document.title}: ${safeBody.slice(0, 120)}`,
    metadata: { documentId, documentType: document.type, commentId: comment.id },
  });

  const recipients = [...new Set([...mentions, ...(parent ? [parent.userId] : [])])].filter(id=>id!==user.id && id!==document.ownerId);
  for(const recipientId of recipients){
    const target=await prisma.user.findUnique({where:{id:recipientId},select:{id:true,status:true,role:true}});
    if(!target || !meetsLevel(await resolveDocumentAccess(target,document),"VIEW"))continue;
    await notifyUser({recipientId,actorId:user.id,type:"tws.comment",title:mentions.includes(recipientId)?"تمت الإشارة إليك في تعليق TWS":"رد جديد على تعليقك في TWS",body:document.title,metadata:{documentId,documentType:document.type,commentId:comment.id}});
  }
  return { ...comment, documentOwnerId: document.ownerId, notifiedUserIds:recipients };
}

export async function updateComment({ user, commentId, body, status }) {
  const existing = await prisma.workspaceComment.findFirst({ where: { id: commentId, deletedAt: null } });
  if (!existing) throw new AppError("Comment not found", 404);
  const document = await getDocumentOr404(existing.documentId);
  const level = await assertDocumentAccess(user, document, "COMMENT");
  const isAuthor = existing.userId === user.id;
  const canModerate = meetsLevel(level, "EDIT");
  if (!isAuthor && !canModerate) throw new AppError("Forbidden", 403);

  const data = {};
  if (body !== undefined && isAuthor) data.body = stripTags(String(body || "")).slice(0, 2000) || existing.body;
  if (status !== undefined) {
    if (!["OPEN", "RESOLVED"].includes(status)) throw new AppError("Invalid comment status", 400);
    data.status = status;
  }
  const updated = await prisma.workspaceComment.updateMany({
    where: { id: commentId, deletedAt: null }, data,
  });
  if(updated.count!==1)throw new AppError("Comment was deleted during update",409);
  return prisma.workspaceComment.findUnique({ where: { id: commentId },
    include: { user: { select: { id: true, name: true, avatarUrl: true } } } });
}

export async function deleteComment({ user, commentId }) {
  const existing = await prisma.workspaceComment.findFirst({ where: { id: commentId, deletedAt: null } });
  if (!existing) throw new AppError("Comment not found", 404);
  const document = await getDocumentOr404(existing.documentId);
  const level = await assertDocumentAccess(user, document, "COMMENT");
  if (existing.userId !== user.id && !meetsLevel(level, "EDIT")) throw new AppError("Forbidden", 403);
  await prisma.$transaction(async tx => {
    const changed = await tx.workspaceComment.updateMany({
      where: { id: commentId, deletedAt: null },
      data: { deletedAt: new Date(), deletedById: user.id },
    });
    if (changed.count !== 1) throw new AppError("Comment was already deleted", 409);
    // Existing TWS notifications include original plaintext comment excerpts.
    await tx.notification.updateMany({
      where: { type: "tws.comment", metadata: { path: ["commentId"], equals: commentId } },
      data: { body: "تم حذف التعليق / Comment removed" },
    });
    await tx.workspaceAuditLog.create({
      data: { action: "comment.soft_deleted", actorId: user.id, documentId: existing.documentId,
        metadata: { commentId, authorId: existing.userId } },
    });
  });
  return { ok: true, recoverable: true, id: commentId, documentId: existing.documentId };
}

export async function listDeletedComments({ user, documentId }) {
  const document = await getDocumentOr404(documentId);
  const level = await assertDocumentAccess(user, document, "COMMENT");
  const canModerate = meetsLevel(level, "EDIT");
  const comments = await prisma.workspaceComment.findMany({
    where: { documentId, deletedAt: { not: null },
      ...(!canModerate ? { userId: user.id, deletedById: user.id } : {}) },
    select: { id: true, userId: true, deletedById: true, createdAt: true, deletedAt: true },
    orderBy: { deletedAt: "desc" }, take: 100,
  });
  return comments.map(comment => ({
    id: comment.id, createdAt: comment.createdAt, deletedAt: comment.deletedAt,
    authorIsMe: comment.userId === user.id,
    canRestore: canModerate || comment.deletedById === user.id,
  }));
}

export async function restoreComment({ user, commentId }) {
  const existing = await prisma.workspaceComment.findFirst({
    where: { id: commentId, deletedAt: { not: null } },
    select: { id: true, documentId: true, userId: true, deletedById: true, deletedAt: true },
  });
  if (!existing) throw new AppError("Deleted comment not found", 404);
  const document = await getDocumentOr404(existing.documentId);
  const level = await assertDocumentAccess(user, document, "COMMENT");
  const canModerate = meetsLevel(level, "EDIT");
  if (!canModerate && (existing.userId !== user.id || existing.deletedById !== user.id))
    throw new AppError("Only the deleter or a document editor may restore this comment", 403);
  if (document.deletedAt || document.status === "TRASHED")
    throw new AppError("Restore the parent document first", 409);
  const restored = await prisma.$transaction(async tx => {
    const changed = await tx.workspaceComment.updateMany({
      where: { id: commentId, deletedAt: existing.deletedAt },
      data: { deletedAt: null, deletedById: null },
    });
    if (changed.count !== 1) throw new AppError("Comment restore conflict", 409);
    await tx.workspaceAuditLog.create({
      data: { action: "comment.restored", actorId: user.id, documentId: existing.documentId,
        metadata: { commentId, authorId: existing.userId } },
    });
    return tx.workspaceComment.findUnique({
      where: { id: commentId },
      include: { user: { select: { id: true, name: true, avatarUrl: true } } },
    });
  });
  return { restored: true, comment: restored, documentId: existing.documentId };
}

// ------------------------------------------------------------------
// Export (PDF / JSON / CSV)
// ------------------------------------------------------------------

export async function getDocumentForExport({ user, documentId }) {
  const document = await getDocumentOr404(documentId);
  await assertDocumentAccess(user, document, "VIEW");
  const backed = await ensureDriveBackedDocument(document, null, user);
  return { ...backed.document, contentJson: backed.contentJson };
}

export async function exportSheetCsv({ user, documentId, sheetId = null }) {
  const document = await getDocumentForExport({ user, documentId });
  if (document.type !== "TSHEET") throw new AppError("تصدير CSV متاح فقط لملفات T-Sheets", 400);
  const sheets = document.contentJson?.sheets || [];
  const sheet = sheetId ? sheets.find((s) => s.id === sheetId) : sheets[0];
  if (!sheet) throw new AppError("Sheet not found", 404);
  const values = computeSheetValues(sheet, document.contentJson);
  const rows = [];
  for (let row = 0; row < sheet.rows; row += 1) {
    const rowValues = [];
    for (let col = 0; col < sheet.cols; col += 1) {
      const ref = cellRefFromIndex(col, row);
      rowValues.push(values[ref] ?? "");
    }
    rows.push(rowValues);
  }
  const safeName = `${document.title}-${sheet.name}`.replace(/[^a-zA-Z0-9\u0600-\u06FF_.-]+/g, "_").slice(0, 120);
  return { filename: `${safeName || "sheet"}.csv`, csv: stringifyCsv(rows) };
}

export async function importSheetCsv({ user, documentId, sheetId = null, csvText }) {
  const document = await getDocumentOr404(documentId);
  await assertDocumentAccess(user, document, "EDIT");
  if (document.type !== "TSHEET") throw new AppError("استيراد CSV متاح فقط لملفات T-Sheets", 400);

  const rows = parseCsv(csvText).slice(0, 500);
  const cells = {};
  rows.forEach((row, rowIndex) => {
    row.slice(0, 100).forEach((value, colIndex) => {
      if (value === "" || value === undefined) return;
      cells[cellRefFromIndex(colIndex, rowIndex)] = { v: value };
    });
  });

  const currentContent = await readDocumentContent(document);
  const content = normalizeContentForType("TSHEET", currentContent);
  const sheets = Array.isArray(content.sheets) ? [...content.sheets] : [];
  const targetIndex = sheetId ? sheets.findIndex((sheet) => sheet.id === sheetId) : 0;
  const newSheet = {
    id: targetIndex >= 0 ? sheets[targetIndex].id : `sheet_${sheets.length + 1}`,
    name: targetIndex >= 0 ? sheets[targetIndex].name : `Sheet${sheets.length + 1}`,
    rows: Math.max(rows.length, 10),
    cols: Math.max(rows.reduce((max, row) => Math.max(max, row.length), 0), 5),
    cells,
    formats: {},
  };
  if (targetIndex >= 0) sheets[targetIndex] = newSheet;
  else sheets.push(newSheet);

  const normalized = normalizeContentForType("TSHEET", { activeSheetId: newSheet.id, sheets, namedRanges: content.namedRanges || [] });
  const backed = await ensureDriveBackedDocument(document, normalized, user);
  await updateJsonOnDrive({ fileId: backed.document.driveFileId, storageAccountId: backed.document.storageAccountId, filename: workspaceDriveFileName(backed.document), contentJson: normalized, metadata: driveMetadataFor(backed.document, { import: "CSV" }) });
  const updated = await prisma.workspaceDocument.update({
    where: { id: documentId },
    data: { contentJson: metadataContentFor({ driveFileId: backed.document.driveFileId, type: "TSHEET" }), plainText: computePlainText("TSHEET", normalized), storageMode: "GOOGLE_DRIVE", driveProvider: "GOOGLE_DRIVE" },
    include: DOCUMENT_INCLUDE,
  });
  await maybeSnapshotVersion({ document: updated, user, reason: "MANUAL", changeSummary: "استيراد CSV", contentJson: normalized });
  return { ...serializeDocument(updated, "EDIT"), contentJson: normalized, plainText: updated.plainText || "" };
}

export async function importSheetXlsx({ user, documentId, buffer, originalName = "" }) {
  const document = await getDocumentOr404(documentId);
  await assertDocumentAccess(user, document, "EDIT");
  if (document.type !== "TSHEET") throw new AppError("استيراد XLSX متاح فقط لملفات T-Sheets", 400);
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) throw new AppError("ملف XLSX مطلوب", 400);

  let imported;
  try {
    imported = await parseTSheetXlsx(buffer);
  } catch {
    throw new AppError("ملف XLSX غير صالح أو غير مدعوم", 400);
  }

  const normalized = normalizeContentForType("TSHEET", imported);
  const backed = await ensureDriveBackedDocument(document, normalized, user);
  const safeOriginalName = String(originalName || "sheet.xlsx").replace(/[^a-zA-Z0-9\u0600-\u06FF_.-]+/g, "_").slice(0, 160);
  await updateJsonOnDrive({
    fileId: backed.document.driveFileId,
    storageAccountId: backed.document.storageAccountId,
    filename: workspaceDriveFileName(backed.document),
    contentJson: normalized,
    metadata: driveMetadataFor(backed.document, { import: "XLSX", originalName: safeOriginalName }),
  });
  const updated = await prisma.workspaceDocument.update({
    where: { id: documentId },
    data: {
      contentJson: metadataContentFor({ driveFileId: backed.document.driveFileId, type: "TSHEET" }),
      plainText: computePlainText("TSHEET", normalized),
      storageMode: "GOOGLE_DRIVE",
      driveProvider: "GOOGLE_DRIVE",
      lastEditedById: user.id,
    },
    include: DOCUMENT_INCLUDE,
  });
  await maybeSnapshotVersion({ document: updated, user, reason: "MANUAL", changeSummary: "استيراد XLSX", contentJson: normalized });
  await logWorkspaceAudit({ action: "document.imported", actorId: user.id, documentId, metadata: { format: "xlsx", originalName: safeOriginalName } });
  return { ...serializeDocument(updated, "EDIT"), contentJson: normalized, plainText: updated.plainText || "" };
}

// ------------------------------------------------------------------
// Internal user search (for the "share with specific users" picker —
// replaces raw User ID entry with name/email search, minimal safe fields).
// ------------------------------------------------------------------

export async function searchInternalUsers({ user, query, excludeUserId = null }) {
  const term = String(query || "").trim().slice(0, 100);
  if (term.length < 2) return [];
  const results = await prisma.user.findMany({
    where: {
      status: "ACTIVE",
      role: { in: INTERNAL_ACTIVE_ROLES },
      id: { not: excludeUserId || user.id },
      OR: [
        { name: { contains: term, mode: "insensitive" } },
        { email: { contains: term, mode: "insensitive" } },
      ],
    },
    select: { id: true, name: true, email: true, avatarUrl: true, role: true },
    take: 8,
    orderBy: { name: "asc" },
  });
  return results;
}

// ------------------------------------------------------------------
// Favorites (star/unstar)
// ------------------------------------------------------------------

export async function listFavoriteIds({ user }) {
  const favorites = await prisma.workspaceFavorite.findMany({ where: { userId: user.id }, select: { documentId: true } });
  return favorites.map((favorite) => favorite.documentId);
}

export async function setFavorite({ user, documentId, favorite }) {
  const document = await getDocumentOr404(documentId);
  await assertDocumentAccess(user, document, "VIEW");
  if (favorite) {
    await prisma.workspaceFavorite.upsert({
      where: { userId_documentId: { userId: user.id, documentId } },
      update: {},
      create: { userId: user.id, documentId },
    });
  } else {
    await prisma.workspaceFavorite.deleteMany({ where: { userId: user.id, documentId } });
  }
  return { ok: true, documentId, favorite: Boolean(favorite) };
}

// ------------------------------------------------------------------
// Audit log viewer
// ------------------------------------------------------------------

export async function listAuditLogs({ user, documentId = null, limit = 100 }) {
  const canManageAll = await canManageAllTws(user);

  if (documentId) {
    const document = await getDocumentOr404(documentId);
    const level = await assertDocumentAccess(user, document, "VIEW");
    if (!canManageAll && document.ownerId !== user.id) {
      const settings = await getShareSettings();
      if (!settings.auditLogVisibleToOwners || !meetsLevel(level, "OWNER")) {
        throw new AppError("سجل النشاط غير متاح لك لهذا الملف", 403);
      }
    }
  } else if (!canManageAll) {
    throw new AppError("سجل النشاط الكامل متاح فقط للمدراء", 403);
  }

  const logs = await prisma.workspaceAuditLog.findMany({
    where: documentId ? { documentId } : {},
    orderBy: { createdAt: "desc" },
    take: Math.min(Number(limit) || 100, 300),
    include: {
      actor: { select: { id: true, name: true, avatarUrl: true } },
      targetUser: { select: { id: true, name: true } },
      document: { select: { id: true, title: true, type: true } },
    },
  });
  return logs;
}

export { meetsLevel, LEVEL_RANK };
