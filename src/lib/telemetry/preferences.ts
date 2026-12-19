export const version = "2.0";
export const cookieVersion = "2.1";
export const changed = "portfolio-preferences-changed";
export function analyticsAllowed() {
  try {
    return (
      localStorage.getItem("pf_consent_status") === "accepted" &&
      localStorage.getItem("pf_cookie_version") === cookieVersion &&
      localStorage.getItem("pf_policy_version") === version
    );
  } catch {
    return false;
  }
}
export function subscribePreferences(update: () => void) {
  window.addEventListener(changed, update);
  window.addEventListener("storage", update);
  return () => {
    window.removeEventListener(changed, update);
    window.removeEventListener("storage", update);
  };
}
function generateUUID() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0,
      v = c == "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function getCookie(name: string) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(";").shift();
  return null;
}

function setCookie(name: string, value: string, maxAge: number) {
  document.cookie = `${name}=${value}; max-age=${maxAge}; path=/`;
}

export function prepareCookies() {
  if (!analyticsAllowed()) return;
  if (!getCookie("pf_vid"))
    setCookie("pf_vid", generateUUID(), 60 * 60 * 24 * 365);
  if (!getCookie("pf_sid")) setCookie("pf_sid", generateUUID(), 60 * 30);
}
export function hasVisitorCookie() {
  return Boolean(getCookie("pf_vid"));
}
