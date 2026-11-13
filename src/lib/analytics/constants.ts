export const ANALYTICS_CONSENT_COOKIE = "nrh_analytics";
export const ANALYTICS_VISITOR_COOKIE = "nrh_visitor";
export const ANALYTICS_CONSENT_MAX_AGE = 60 * 60 * 24 * 365;
export const ANALYTICS_VISITOR_MAX_AGE = 60 * 60 * 24 * 365;
export const ANALYTICS_RETENTION_DAYS = 365;

export const ANALYTICS_EVENT_LABELS = {
  PAGE_VIEW: "Page view",
  SEARCH: "Search",
  DOWNLOAD: "Document download",
  REGISTRATION: "Account registration",
  TOOL_VIEW: "Tool view",
} as const;
