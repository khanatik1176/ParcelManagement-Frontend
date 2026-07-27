const ACCESS_KEY = "pm_access_token";
const REFRESH_KEY = "pm_refresh_token";
const AUTH_COOKIE = "pm_authenticated";
const ROLE_COOKIE = "pm_role";

function setCookie(name: string, value: string, days = 7) {
  const maxAge = days * 24 * 60 * 60;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

function clearCookie(name: string) {
  document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
}

export const tokenStorage = {
  getAccess(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(ACCESS_KEY);
  },
  getRefresh(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(REFRESH_KEY);
  },
  setTokens(access: string, refresh: string, roleCode?: string | null) {
    localStorage.setItem(ACCESS_KEY, access);
    localStorage.setItem(REFRESH_KEY, refresh);
    setCookie(AUTH_COOKIE, "1");
    if (roleCode) {
      setCookie(ROLE_COOKIE, roleCode);
    }
  },
  setRole(roleCode: string | null) {
    if (roleCode) {
      setCookie(ROLE_COOKIE, roleCode);
    } else {
      clearCookie(ROLE_COOKIE);
    }
  },
  clear() {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    clearCookie(AUTH_COOKIE);
    clearCookie(ROLE_COOKIE);
  },
};
