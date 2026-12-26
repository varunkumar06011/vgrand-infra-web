/** All gallery times are shown in Indian Standard Time, on the server and in the browser alike. */
const TZ = 'Asia/Kolkata';

const dayKey = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
const dayName = new Intl.DateTimeFormat('en-IN', { timeZone: TZ, weekday: 'long' });
const dateLong = new Intl.DateTimeFormat('en-IN', { timeZone: TZ, day: 'numeric', month: 'long', year: 'numeric' });
const clock = new Intl.DateTimeFormat('en-IN', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: true });

/** 2026-12-21 (IST calendar date) */
export const istDateKey = (iso: string) => dayKey.format(new Date(iso));
/** Monday */
export const istDay = (iso: string) => dayName.format(new Date(iso));
/** 21 December 2026 */
export const istDate = (iso: string) => dateLong.format(new Date(iso));
/** 02:35 pm */
export const istTime = (iso: string) => clock.format(new Date(iso)).toUpperCase();
