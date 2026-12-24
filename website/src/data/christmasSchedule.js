/**
 * Date schedule & responsive snowfall helpers for Winter Snowfall & Christmas Wishes.
 * Uses Indian Standard Time (IST / Asia/Kolkata) as primary with local timezone fallback.
 */

export const MAX_BURST_FLAKES = 90;

/**
 * Returns the target snowflake count scaled smoothly for every screen width,
 * from compact phones (320px) to tablets, desktops, and ultrawide/4K displays.
 */
export const getSnowflakeCount = (width, prefersReducedMotion = false) => {
  const safeWidth = Number.isFinite(width) && width > 0 ? width : 1024;
  if (prefersReducedMotion) {
    return safeWidth < 640 ? 12 : 18;
  }
  if (safeWidth < 400) return 28;
  if (safeWidth < 640) return 42;
  if (safeWidth < 1024) return 64;
  if (safeWidth < 1600) return 84;
  if (safeWidth < 2200) return 110;
  return 136;
};

/**
 * Returns burst flurry flake count scaled to viewport width.
 */
export const getFlakeBurstCount = (width) => {
  const safeWidth = Number.isFinite(width) && width > 0 ? width : 1024;
  if (safeWidth < 480) return 18;
  if (safeWidth < 1024) return 26;
  return 34;
};

const safeGetStorageItem = (key) => {
  try {
    return typeof localStorage !== "undefined" ? localStorage.getItem(key) : null;
  } catch {
    // Handle SecurityError in private browsing / sandboxed iframes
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
      month: parseInt(parts.find((p) => p.type === "month")?.value || "0", 10),
      day: parseInt(parts.find((p) => p.type === "day")?.value || "0", 10)
    };
  } catch {
    return {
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
 * Returns true if the given date falls strictly between December 23 and December 25 (inclusive).
 * Supports manual preview overrides via ?christmas=true / ?preview=christmas / ?christmas=false
 * or localStorage ("force_christmas").
 */
export const isChristmasWishSeason = (customDate = null) => {
  if (typeof window !== "undefined") {
    const params = getQueryParams();
    const christmasParam = params?.get("christmas");
    if (christmasParam === "false" || christmasParam === "0") {
      return false;
    }
    if (
      christmasParam === "true" ||
      christmasParam === "1" ||
      params?.get("preview") === "christmas"
    ) {
      return true;
    }
    if (safeGetStorageItem("force_christmas") === "true") {
      return true;
    }
  }

  const targetDate = getValidDate(customDate);
  const ist = getDateParts(targetDate, "Asia/Kolkata");
  const local = getDateParts(targetDate, undefined);

  const isInRange = ({ month, day }) => month === 12 && day >= 23 && day <= 25;
  return isInRange(ist) || isInRange(local);
};

/**
 * Returns true during the winter season (December 1 to January 31) for the gentle snowfall effect.
 * Also enabled whenever Christmas wish/preview mode is active, or via ?snow=true / ?winter=true.
 * Supports explicit opt-out via ?snow=false or ?winter=false.
 */
export const isWinterSeason = (customDate = null) => {
  if (typeof window !== "undefined") {
    const params = getQueryParams();
    const snowParam = params?.get("snow");
    const winterParam = params?.get("winter");
    if (
      snowParam === "false" ||
      snowParam === "0" ||
      winterParam === "false" ||
      winterParam === "0"
    ) {
      return false;
    }
    if (
      snowParam === "true" ||
      snowParam === "1" ||
      winterParam === "true" ||
      winterParam === "1" ||
      params?.get("preview") === "winter"
    ) {
      return true;
    }
    if (safeGetStorageItem("force_winter") === "true") {
      return true;
    }
  }

  // Always show snowfall if Christmas wish is active (including preview mode)
  if (isChristmasWishSeason(customDate)) {
    return true;
  }

  const targetDate = getValidDate(customDate);
  const ist = getDateParts(targetDate, "Asia/Kolkata");
  const local = getDateParts(targetDate, undefined);

  const isWinterMonth = ({ month }) => month === 12 || month === 1;
  return isWinterMonth(ist) || isWinterMonth(local);
};
