// Prayer times, worked out on the phone. Location never leaves it.
export const NAMES = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
const SL = "Asia/Colombo", SA = "Asia/Riyadh", DAY = 86400000;
export const CITIES = {
  Batticaloa: [7.717, 81.7, SL], Colombo: [6.927, 79.861, SL], Kandy: [7.291, 80.637, SL], Galle: [6.053, 80.221, SL], Jaffna: [9.661, 80.025, SL], Trincomalee: [8.587, 81.215, SL], Akkaraipattu: [7.218, 81.854, SL], Ampara: [7.297, 81.682, SL], Anuradhapura: [8.311, 80.404, SL], Badulla: [6.99, 81.056, SL], Beruwala: [6.479, 79.983, SL], Eravur: [7.778, 81.604, SL], Hambantota: [6.124, 81.119, SL], Kalmunai: [7.409, 81.835, SL], Kattankudy: [7.675, 81.73, SL], Kurunegala: [7.486, 80.362, SL], Mannar: [8.981, 79.904, SL], Matale: [7.468, 80.624, SL], Matara: [5.955, 80.555, SL], Negombo: [7.209, 79.838, SL], "Nuwara Eliya": [6.95, 80.789, SL], Polonnaruwa: [7.94, 81.0, SL], Puttalam: [8.036, 79.828, SL], Ratnapura: [6.683, 80.399, SL], Vavuniya: [8.751, 80.497, SL],
  Makkah: [21.423, 39.826, SA], Madinah: [24.467, 39.611, SA], Riyadh: [24.713, 46.675, SA], Dubai: [25.205, 55.271, "Asia/Dubai"], Doha: [25.285, 51.531, "Asia/Qatar"], "Kuwait City": [29.376, 47.977, "Asia/Kuwait"], Muscat: [23.588, 58.383, "Asia/Muscat"], Gaza: [31.5, 34.467, "Asia/Gaza"], Khartoum: [15.5, 32.56, "Africa/Khartoum"], Cairo: [30.044, 31.236, "Africa/Cairo"], Istanbul: [41.008, 28.978, "Europe/Istanbul"], London: [51.507, -0.128, "Europe/London"], Paris: [48.857, 2.352, "Europe/Paris"], Chennai: [13.083, 80.27, "Asia/Kolkata"], Dhaka: [23.81, 90.412, "Asia/Dhaka"], Karachi: [24.861, 67.01, "Asia/Karachi"], "Malé": [4.175, 73.509, "Indian/Maldives"], "Kuala Lumpur": [3.139, 101.687, "Asia/Kuala_Lumpur"], Singapore: [1.352, 103.82, "Asia/Singapore"], Melbourne: [-37.814, 144.963, "Australia/Melbourne"], Sydney: [-33.869, 151.209, "Australia/Sydney"], Toronto: [43.653, -79.383, "America/Toronto"], "New York": [40.713, -74.006, "America/New_York"],
};
export const phoneZone = () => { const z = Intl.DateTimeFormat().resolvedOptions().timeZone; return z === "Asia/Calcutta" ? "Asia/Kolkata" : z; };
export const cityPlace = name => { const [lat, lng, zone] = CITIES[name]; return { name, lat, lng, zone }; };
export const guessPlace = () => cityPlace(Object.keys(CITIES).find(n => CITIES[n][2] === phoneZone()) ?? "Batticaloa");
const R = Math.PI / 180, sin = a => Math.sin(a * R), cos = a => Math.cos(a * R);
export const gpsPlace = (lat, lng) => {   // named after the nearest city within 25 km
  let best = null, near = 25;
  for (const [n, [a, b]] of Object.entries(CITIES)) { const km = 111.2 * Math.hypot(a - lat, (b - lng) * cos(lat)); if (km < near) { near = km; best = n; } }
  return { name: best ? "Near " + best : "Your location", lat, lng, zone: phoneZone(), gps: true };
};
export const dayOf = (ms, zone) => {   // whole days since 1970, by the calendar of the place
  const p = {}; for (const { type, value } of new Intl.DateTimeFormat("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(new Date(ms))) p[type] = +value;
  return Date.UTC(p.year, p.month - 1, p.day) / DAY;
};
export const weekday = day => new Date(day * DAY).getUTCDay();   // 0 is Sunday
export const sayDay = (day, o = { weekday: "short" }) => new Intl.DateTimeFormat("en-GB", { ...o, timeZone: "UTC" }).format(new Date(day * DAY));
// Sun 18 degrees down for Fajr and Isha. asr: 1 Shafi'i, 2 Hanafi
export const sunOf = (place, day, asr = 1) => {
  const D = day + 0.5 - place.lng / 360 - 10957.5, g = 357.529 + 0.98560028 * D, q = 280.459 + 0.98564736 * D;
  const L = q + 1.915 * sin(g) + 0.02 * sin(2 * g), e = 23.439 - 0.00000036 * D;
  const ra = Math.atan2(cos(e) * sin(L), cos(L)) / R, decl = Math.asin(sin(e) * sin(L)) / R;
  const eqt = ((q - ra) % 360 + 540) % 360 - 180, noon = 12 - eqt / 15 - place.lng / 15;
  const away = low => Math.acos(Math.min(1, Math.max(-1, (-sin(low) - sin(place.lat) * sin(decl)) / (cos(place.lat) * cos(decl))))) / R / 15;
  const shadow = -Math.atan(1 / (asr + Math.tan(Math.abs(place.lat - decl) * R))) / R, set = away(0.833);
  const dusk = low => Math.min(away(low), set + (24 - 2 * set) * low / 60);   // far north in summer: a share of the night
  const up = h => Math.ceil((day * DAY + h * 3600000) / 60000) * 60000;
  return { times: [noon - dusk(18), noon, noon + away(shadow), noon + set, noon + dusk(18)].map(up), sunrise: up(noon - set) - 60000 };
};
// The day of prayers runs from Fajr to Fajr, so Isha can still be ticked after midnight.
export const nowAt = (ms, place, asr) => {
  let day = dayOf(ms, place.zone); if (ms < sunOf(place, day, asr).times[0]) day--;
  const { times, sunrise } = sunOf(place, day, asr), tomorrow = sunOf(place, day + 1, asr).times[0], cur = times.filter(t => t <= ms).length - 1;
  return { day, times, sunrise, tomorrow, cur, over: cur === 0 && ms >= sunrise, until: cur === 0 ? sunrise : cur === 4 ? tomorrow : times[cur + 1] };
};
export const clock = (ms, zone) => new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "2-digit" }).format(new Date(ms)).replace(/\s/g, " ");
// A calendar file with an alert at each prayer of the next days.
export const calendar = (place, from, days, asr, link) => {
  const z = ms => new Date(ms).toISOString().replace(/[-:]|\.\d+/g, ""), out = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//PrayGang//EN", "X-WR-CALNAME:PrayGang"];
  for (let d = from; d < from + days; d++) sunOf(place, d, asr).times.forEach((t, i) => t > Date.now() && out.push("BEGIN:VEVENT", `UID:${d}-${i}@praygang`, "DTSTAMP:" + z(Date.now()), "DTSTART:" + z(t), "DTEND:" + z(t + 600000), `SUMMARY:${NAMES[i]}: going to pray?`, "URL:" + link, "TRANSP:TRANSPARENT", "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${NAMES[i]}: going to pray?`, "TRIGGER:PT0M", "END:VALARM", "END:VEVENT"));
  return [...out, "END:VCALENDAR", ""].join("\r\n");
};
