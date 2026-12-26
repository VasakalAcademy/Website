/**
 * Date schedule & midnight activation helpers for the New Year celebration.
 * Activates automatically at 12:00 AM on January 1st every year (IST / Asia/Kolkata primary,
 * with local timezone fallback) and stays active throughout January 1st.
 */

export const MAX_NEWYEAR_ROCKETS = 12;
export const MAX_NEWYEAR_PARTICLES = 420;

const safeGetStorageItem = (key) => {
  try {
    return typeof localStorage !== "undefined" ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
};

const getValidDate = (customDate) => {
  if (customDate instanceof Date && Number.isFinite(customDate.getTime())) {
    return customDate;
  }
  return new Date();
};

const getDateParts = (date, timeZone) => {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(date);
    return {
      year: parseInt(parts.find((p) => p.type === "year")?.value || "0", 10),
      month: parseInt(parts.find((p) => p.type === "month")?.value || "0", 10),
      day: parseInt(parts.find((p) => p.type === "day")?.value || "0", 10)
    };
  } catch {
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate()
    };
  }
};

const getQueryParams = () => {
  if (typeof window === "undefined" || !window.location) return null;
  return new URLSearchParams(window.location.search);
};

/**
 * Returns true if the given date is January 1st (from 12:00 AM to 11:59 PM)
 * in IST or local timezone, or when ?newyear=true preview mode is enabled.
 */
export const isNewYearSeason = (customDate = null) => {
  if (typeof window !== "undefined") {
    const params = getQueryParams();
    const newYearParam = params?.get("newyear");
    if (newYearParam === "false" || newYearParam === "0") {
      return false;
    }
    if (
      newYearParam === "true" ||
      newYearParam === "1" ||
      params?.get("preview") === "newyear"
    ) {
      return true;
    }
    if (safeGetStorageItem("force_newyear") === "true") {
      return true;
    }
  }

  const targetDate = getValidDate(customDate);
  const ist = getDateParts(targetDate, "Asia/Kolkata");
  const local = getDateParts(targetDate, undefined);

  const isJanFirst = ({ month, day }) => month === 1 && day === 1;
  return isJanFirst(ist) || isJanFirst(local);
};

/**
 * Returns the New Year number to display on the greeting card.
 * - On January 1, returns that year (e.g. 2027).
 * - When previewed before New Year's (e.g. Dec 2026), returns the upcoming year (2027).
 */
export const getNewYearNumber = (customDate = null) => {
  const targetDate = getValidDate(customDate);
  const ist = getDateParts(targetDate, "Asia/Kolkata");

  if (ist.month === 1 && ist.day === 1) {
    return ist.year;
  }
  return ist.year + 1;
};

/**
 * Returns milliseconds remaining until the next January 1st 12:00:00 AM IST (UTC+05:30).
 * Used to schedule live midnight activation if a visitor is already on the site on Dec 31.
 */
export const getMsUntilNextNewYearMidnight = (customDate = null) => {
  const targetDate = getValidDate(customDate);
  const ist = getDateParts(targetDate, "Asia/Kolkata");
  const nextYear = ist.year + 1;
  // IST is permanently UTC+05:30 (no DST)
  const nextMidnightUtcMs = Date.parse(`${nextYear}-01-01T00:00:00+05:30`);
  return Math.max(0, nextMidnightUtcMs - targetDate.getTime());
};
