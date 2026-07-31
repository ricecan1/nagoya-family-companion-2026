export const JMA_BASE = "https://www.jma.go.jp/bosai/forecast/data/forecast";

export const OFFICES = {
  "230000": { name: "愛知縣", forecastAreaCode: "230010", weeklyAreaCode: "230000", shortTempCode: "51106", weeklyTempCode: "51106" },
  "240000": { name: "三重縣", forecastAreaCode: "240010", weeklyAreaCode: "240000", shortTempCode: "53061", weeklyTempCode: "53133" },
  "250000": { name: "滋賀縣", forecastAreaCode: "250010", weeklyAreaCode: "250000", shortTempCode: "60216", weeklyTempCode: "60131" },
};

export const TRIP_DAYS = [
  { day: 1, date: "2026-08-09", primary: "中部國際機場／常滑", locations: [
    { period: "晚間", name: "中部國際機場／常滑", officeCode: "230000", municipalCode: "2321600" },
  ] },
  { day: 2, date: "2026-08-10", primary: "鈴鹿", locations: [
    { period: "全日", name: "鈴鹿", officeCode: "240000", municipalCode: "2420700", shortTempCode: "53061" },
  ] },
  { day: 3, date: "2026-08-11", primary: "甲賀／伊賀／名古屋", locations: [
    { period: "上午", name: "甲賀", officeCode: "250000", municipalCode: "2520900", shortTempCode: "60216" },
    { period: "下午", name: "伊賀", officeCode: "240000", municipalCode: "2421600", shortTempCode: "53112" },
    { period: "晚間", name: "名古屋", officeCode: "230000", municipalCode: "2310000", shortTempCode: "51106" },
  ] },
  { day: 4, date: "2026-08-12", primary: "LEGOLAND Japan／名古屋港區", locations: [
    { period: "全日", name: "LEGOLAND Japan／名古屋港區", officeCode: "230000", municipalCode: "2310000", shortTempCode: "51106" },
  ] },
  { day: 5, date: "2026-08-13", primary: "長島／南知多／中部國際機場", locations: [
    { period: "上午", name: "長島／桑名", officeCode: "240000", municipalCode: "2420500", shortTempCode: "53061" },
    { period: "下午", name: "南知多", officeCode: "230000", municipalCode: "2344500", shortTempCode: "51106" },
    { period: "晚間", name: "中部國際機場／常滑", officeCode: "230000", municipalCode: "2321600", shortTempCode: "51106" },
  ] },
];

export function jmaOfficialUrl(officeCode) {
  return `https://www.jma.go.jp/bosai/forecast/#area_type=offices&area_code=${officeCode}`;
}

export function validateJmaPayload(value) {
  if (!Array.isArray(value) || value.length < 2) return false;
  return value.every((entry) => entry && typeof entry === "object" && typeof entry.reportDatetime === "string" && Array.isArray(entry.timeSeries));
}

/**
 * @param {string} officeCode
 * @param {{
 *   fetcher?: typeof fetch,
 *   readFallback?: (officeCode: string) => Promise<{fetchedAt:string,payload:unknown}|null>,
 *   saveSuccess?: (officeCode: string, value: {fetchedAt:string,payload:unknown}) => Promise<void>,
 *   timeoutMs?: number,
 *   now?: () => Date
 * }} options
 */
export async function fetchFixedOffice(officeCode, {
  fetcher = fetch,
  readFallback = async () => null,
  saveSuccess = async () => {},
  timeoutMs = 8000,
  now = () => new Date(),
} = {}) {
  if (!Object.hasOwn(OFFICES, officeCode)) throw new Error("Unsupported JMA office code");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetcher(`${JMA_BASE}/${officeCode}.json`, { headers: { accept: "application/json" }, signal: controller.signal });
    if (!response.ok) throw new Error("JMA response not successful");
    const payload = await response.json();
    if (!validateJmaPayload(payload)) throw new Error("JMA response schema invalid");
    const value = { fetchedAt: now().toISOString(), payload };
    await saveSuccess(officeCode, value);
    return { officeCode, payload, stale: false, failed: false };
  } catch {
    const fallback = await readFallback(officeCode);
    if (fallback && validateJmaPayload(fallback.payload)) return { officeCode, payload: fallback.payload, stale: true, failed: false };
    return { officeCode, payload: null, stale: false, failed: true };
  } finally {
    clearTimeout(timer);
  }
}

const WEATHER_BY_CODE = {
  100: "晴", 101: "晴時多雲", 102: "晴時有雨", 103: "晴時有雨或雪", 104: "晴時有雪", 105: "晴時有雪或雨",
  106: "晴時有雨", 107: "晴時有雨或雪", 108: "晴時有雨或雷雨", 110: "晴轉多雲", 111: "晴轉多雲", 112: "晴轉雨",
  113: "晴轉雨", 114: "晴轉雨", 115: "晴轉雪", 116: "晴轉雨或雪", 117: "晴轉雪或雨", 118: "晴轉雨或雷雨",
  119: "晴間有雨", 120: "晴，早晚有雨", 121: "晴，早晨有雨", 122: "晴，傍晚有雨", 123: "晴，山區有雷雨", 124: "晴，局部有雨或雷雨",
  125: "晴，午後有雷雨", 126: "晴轉雨", 127: "晴轉雨", 128: "晴轉雨", 130: "清晨有霧後晴", 131: "晴，清晨有霧", 132: "晴時多雲",
  140: "晴時有雨或雷雨", 160: "晴時有雪或雨", 170: "晴時有雪或雨", 181: "晴轉雪或雨",
  200: "多雲", 201: "多雲時晴", 202: "多雲時有雨", 203: "多雲時有雨或雪", 204: "多雲時有雪", 205: "多雲時有雪或雨",
  206: "多雲時有雨", 207: "多雲時有雨或雪", 208: "多雲時有雨或雷雨", 209: "多雲，局部有霧", 210: "多雲轉晴", 211: "多雲轉晴",
  212: "多雲轉雨", 213: "多雲轉雨", 214: "多雲轉雨", 215: "多雲轉雪", 216: "多雲轉雨或雪", 217: "多雲轉雪或雨", 218: "多雲轉雨或雷雨",
  219: "多雲，局部有雨", 220: "多雲，早晚有雨", 221: "多雲，早晨有雨", 222: "多雲，傍晚有雨", 223: "多雲時晴", 224: "多雲，局部有雨或雷雨",
  225: "多雲，午後有雷雨", 226: "多雲轉雨", 228: "多雲轉雨", 231: "多雲時晴", 240: "多雲時有雨或雷雨", 250: "多雲時有雪或雨", 260: "多雲時有雪或雨", 270: "多雲轉雪或雨", 281: "多雲轉雪或雨",
  300: "雨", 301: "雨時晴", 302: "雨時止，偶有多雲", 303: "雨時有雪", 304: "雨或雪", 306: "大雨", 308: "雨時有雷雨", 309: "雨時有雪",
  311: "雨轉晴", 313: "雨轉多雲", 314: "雨轉雪", 315: "雨轉雪", 316: "雨或雪轉晴", 317: "雨或雪轉多雲", 320: "早晚有雨", 321: "早晨有雨後晴", 322: "雨，傍晚轉晴", 323: "雨轉晴", 324: "雨轉晴", 325: "雨轉晴", 326: "雨或雪轉晴", 328: "雨轉多雲", 329: "雨轉多雲", 340: "有雪或雨", 350: "雨時有雷雨",
  400: "雪", 401: "雪時晴", 402: "雪時止，偶有多雲", 403: "雪時有雨", 405: "大雪", 406: "風雪", 407: "暴風雪", 409: "雪時有雨", 411: "雪轉晴", 413: "雪轉多雲", 414: "雪轉雨", 420: "早晚有雪", 421: "早晨有雪後晴", 422: "雪，傍晚轉晴", 423: "雪轉雨", 425: "雪轉雨", 426: "雪轉雨", 427: "雪轉雨", 450: "雪時有雷雨",
};

export function translateWeather(text, code) {
  if (!text) return WEATHER_BY_CODE[Number(code)] || "請查看日本氣象廳";
  let value = String(text).replace(/[　\s]+/g, "");
  const exact = new Map([
    ["晴れ", "晴"], ["くもり", "多雲"], ["曇り", "多雲"], ["雨", "雨"], ["雪", "雪"],
    ["晴れ時々くもり", "晴時多雲"], ["くもり時々晴れ", "多雲時晴"], ["くもり時々雨", "多雲時有雨"],
    ["晴れ後くもり", "晴轉多雲"], ["くもり後雨", "多雲轉雨"], ["雨後くもり", "雨轉多雲"],
  ]);
  if (exact.has(value)) return exact.get(value);
  const replacements = [
    [/非常に激しく降る/g, "雨勢非常強"], [/激しく降る/g, "雨勢強"], [/雷を伴う/g, "伴隨雷雨"], [/所により/g, "局部地區"],
    [/朝晩/g, "早晚"], [/明け方/g, "清晨"], [/昼前/g, "中午前"], [/昼過ぎ/g, "午後"], [/夕方/g, "傍晚"], [/夜のはじめ頃/g, "入夜時"], [/夜/g, "夜間"],
    [/晴れ/g, "晴"], [/くもり|曇り/g, "多雲"], [/一時/g, "短暫"], [/時々/g, "時有"], [/後/g, "轉"], [/から/g, "起"], [/雨/g, "雨"], [/雪/g, "雪"], [/雷/g, "雷雨"], [/やむ/g, "停止"],
  ];
  for (const [pattern, replacement] of replacements) value = value.replace(pattern, replacement);
  return value || WEATHER_BY_CODE[Number(code)] || "請查看日本氣象廳";
}

export function weatherIcon(code) {
  const n = Number(code);
  if (n >= 400) return "❄️";
  if (n >= 300) return n === 350 ? "⛈️" : "🌧️";
  if (n >= 200) return [202,203,206,207,208,212,213,214,218,219,220,221,222,224,225,226,228,240,250,260,270,281].includes(n) ? "🌦️" : "☁️";
  return [102,103,106,107,108,112,113,114,118,119,120,121,122,124,125,126,127,128,140,160,170,181].includes(n) ? "🌦️" : n === 101 || n === 111 || n === 132 ? "🌤️" : "☀️";
}

function datePart(value) { return typeof value === "string" ? value.slice(0, 10) : ""; }
function findArea(series, code) { return series?.areas?.find((item) => item?.area?.code === code); }
function finiteNumbers(values) { return (values || []).map((value) => Number(value)).filter(Number.isFinite); }

function readLocation(payload, dayDate, location) {
  const office = OFFICES[location.officeCode];
  const short = payload?.[0];
  const weekly = payload?.[1];
  const shortWeatherSeries = short?.timeSeries?.[0];
  const shortWeatherArea = findArea(shortWeatherSeries, office.forecastAreaCode);
  const shortWeatherIndex = shortWeatherSeries?.timeDefines?.findIndex((value) => datePart(value) === dayDate) ?? -1;

  const weeklyWeatherSeries = weekly?.timeSeries?.[0];
  const weeklyWeatherArea = findArea(weeklyWeatherSeries, office.weeklyAreaCode);
  const weeklyIndex = weeklyWeatherSeries?.timeDefines?.findIndex((value) => datePart(value) === dayDate) ?? -1;

  const weatherCode = shortWeatherIndex >= 0 ? shortWeatherArea?.weatherCodes?.[shortWeatherIndex] : weeklyIndex >= 0 ? weeklyWeatherArea?.weatherCodes?.[weeklyIndex] : undefined;
  const rawWeather = shortWeatherIndex >= 0 ? shortWeatherArea?.weathers?.[shortWeatherIndex] : undefined;

  const popSeries = short?.timeSeries?.[1];
  const popArea = findArea(popSeries, office.forecastAreaCode);
  const shortPops = finiteNumbers(popSeries?.timeDefines?.map((value, index) => datePart(value) === dayDate ? popArea?.pops?.[index] : undefined));
  const weeklyPop = weeklyIndex >= 0 ? Number(weeklyWeatherArea?.pops?.[weeklyIndex]) : Number.NaN;
  const pop = shortPops.length ? Math.max(...shortPops) : Number.isFinite(weeklyPop) ? weeklyPop : null;

  const shortTempSeries = short?.timeSeries?.[2];
  const shortTempArea = findArea(shortTempSeries, location.shortTempCode || office.shortTempCode);
  const shortTemps = finiteNumbers(shortTempSeries?.timeDefines?.map((value, index) => datePart(value) === dayDate ? shortTempArea?.temps?.[index] : undefined));
  const weeklyTempSeries = weekly?.timeSeries?.[1];
  const weeklyTempArea = findArea(weeklyTempSeries, office.weeklyTempCode);
  const weeklyTempIndex = weeklyTempSeries?.timeDefines?.findIndex((value) => datePart(value) === dayDate) ?? -1;
  const weeklyMin = weeklyTempIndex >= 0 ? Number(weeklyTempArea?.tempsMin?.[weeklyTempIndex]) : Number.NaN;
  const weeklyMax = weeklyTempIndex >= 0 ? Number(weeklyTempArea?.tempsMax?.[weeklyTempIndex]) : Number.NaN;
  const min = shortTemps.length >= 2 ? Math.min(...shortTemps) : Number.isFinite(weeklyMin) ? weeklyMin : null;
  const max = shortTemps.length >= 2 ? Math.max(...shortTemps) : Number.isFinite(weeklyMax) ? weeklyMax : null;

  const available = Boolean(weatherCode);
  return {
    period: location.period,
    name: location.name,
    officeCode: location.officeCode,
    areaCode: office.forecastAreaCode,
    municipalCode: location.municipalCode,
    temperaturePointCode: shortWeatherIndex >= 0 ? (location.shortTempCode || office.shortTempCode) : office.weeklyTempCode,
    status: available ? "available" : "outside-range",
    icon: available ? weatherIcon(weatherCode) : null,
    description: available ? translateWeather(rawWeather, weatherCode) : null,
    weatherCode: weatherCode || null,
    maxTemp: max,
    minTemp: min,
    rainProbability: pop,
    jmaPublishedAt: short?.reportDatetime || weekly?.reportDatetime || null,
    officialUrl: jmaOfficialUrl(location.officeCode),
  };
}

/**
 * @param {Record<string, unknown>} officePayloads
 * @param {{fetchedAt?:string,staleOffices?:string[],failedOffices?:string[]}} options
 */
export function buildWeatherPayload(officePayloads, { fetchedAt = new Date().toISOString(), staleOffices = [], failedOffices = [] } = {}) {
  const days = TRIP_DAYS.map((day) => {
    const locations = day.locations.map((location) => {
      const payload = officePayloads[location.officeCode];
      if (!payload) return {
        period: location.period, name: location.name, officeCode: location.officeCode,
        areaCode: OFFICES[location.officeCode].forecastAreaCode, municipalCode: location.municipalCode,
        status: "unavailable", icon: null, description: null, maxTemp: null, minTemp: null, rainProbability: null,
        jmaPublishedAt: null, officialUrl: jmaOfficialUrl(location.officeCode),
      };
      return readLocation(payload, day.date, location);
    });
    return { day: day.day, date: day.date, primary: day.primary, locations };
  });
  return {
    source: "日本氣象廳 JMA",
    fetchedAt,
    stale: staleOffices.length > 0,
    staleOffices,
    failedOffices,
    notice: staleOffices.length ? "資料暫時未更新" : failedOffices.length ? "部分日本氣象廳資料目前無法取得" : null,
    days,
  };
}

export function cacheTtlSeconds(now = new Date()) {
  const japanDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tokyo", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  if (japanDate >= "2026-08-09" && japanDate <= "2026-08-13") return 1800;
  const diffDays = Math.ceil((Date.parse("2026-08-09T00:00:00+09:00") - now.getTime()) / 86400000);
  return diffDays > 7 ? 21600 : 3600;
}
