import assert from "node:assert/strict";
import test from "node:test";
import { OFFICES, TRIP_DAYS, buildWeatherPayload, cacheTtlSeconds, fetchFixedOffice, translateWeather, validateJmaPayload } from "../app/weather-engine.mjs";

const tripDates = TRIP_DAYS.map((day) => `${day.date}T00:00:00+09:00`);

function mockJma(officeCode) {
  const office = OFFICES[officeCode];
  const reportDatetime = "2026-08-08T17:00:00+09:00";
  const shortTempCodes = officeCode === "240000" ? ["53061", "53112", "53133"] : [office.shortTempCode];
  return [
    { reportDatetime, timeSeries: [
      { timeDefines: tripDates.slice(0, 3), areas: [{ area: { name: "area", code: office.forecastAreaCode }, weatherCodes: ["100", "111", "202"], weathers: ["晴れ", "晴れ　後　くもり", "くもり　時々　雨"] }] },
      { timeDefines: tripDates.slice(0, 3), areas: [{ area: { name: "area", code: office.forecastAreaCode }, pops: ["10", "20", "60"] }] },
      { timeDefines: tripDates.slice(0, 3), areas: shortTempCodes.map((code) => ({ area: { name: "temp", code }, temps: ["27", "35", "29"] })) },
    ] },
    { reportDatetime, timeSeries: [
      { timeDefines: tripDates, areas: [{ area: { name: "prefecture", code: office.weeklyAreaCode }, weatherCodes: ["100", "101", "200", "201", "202"], pops: ["10", "20", "30", "40", "50"] }] },
      { timeDefines: tripDates, areas: [{ area: { name: "temp", code: office.weeklyTempCode }, tempsMin: ["26", "25", "24", "25", "26"], tempsMax: ["36", "35", "34", "35", "36"] }] },
    ] },
  ];
}

test("validates and normalizes JMA forecast data for all five travel days", () => {
  const offices = Object.fromEntries(Object.keys(OFFICES).map((code) => [code, mockJma(code)]));
  const payload = buildWeatherPayload(offices, { fetchedAt: "2026-08-08T09:00:00.000Z" });
  assert.equal(payload.days.length, 5);
  assert.equal(payload.days[2].locations.length, 3);
  assert.deepEqual(payload.days[2].locations.map((location) => location.name), ["甲賀", "伊賀", "名古屋"]);
  assert.equal(payload.days[0].locations[0].description, "晴");
  assert.equal(payload.days[1].locations[0].description, "晴轉多雲");
  assert.equal(payload.days[2].locations[0].description, "多雲時有雨");
  assert.equal(payload.days[4].locations[0].officeCode, "240000");
  assert.equal(payload.days[4].locations[1].officeCode, "230000");
  assert.equal(payload.days[4].locations[2].municipalCode, "2321600");
});

test("shows the explicit out-of-range state without synthetic weather", () => {
  const shortOnly = mockJma("230000");
  for (const entry of shortOnly) for (const series of entry.timeSeries) series.timeDefines = series.timeDefines.map(() => "2026-08-01T00:00:00+09:00");
  const payload = buildWeatherPayload({ "230000": shortOnly });
  const location = payload.days[0].locations[0];
  assert.equal(location.status, "outside-range");
  assert.equal(location.icon, null);
  assert.equal(location.description, null);
  assert.equal(location.maxTemp, null);
  assert.equal(location.rainProbability, null);
});

test("handles normal response, HTTP error, timeout, malformed data and last-success fallback", async () => {
  const valid = mockJma("230000");
  const saved = [];
  const normal = await fetchFixedOffice("230000", {
    fetcher: async () => new Response(JSON.stringify(valid), { status: 200 }),
    saveSuccess: async (_code, value) => saved.push(value),
  });
  assert.equal(normal.failed, false);
  assert.equal(saved.length, 1);

  const fallback = { fetchedAt: "2026-08-08T08:00:00.000Z", payload: valid };
  for (const fetcher of [
    async () => new Response("error", { status: 503 }),
    async () => new Response(JSON.stringify({ unexpected: true }), { status: 200 }),
    async (_url, { signal }) => new Promise((_resolve, reject) => signal.addEventListener("abort", () => reject(new Error("aborted")), { once: true })),
  ]) {
    const result = await fetchFixedOffice("230000", { fetcher, readFallback: async () => fallback, timeoutMs: 5 });
    assert.equal(result.stale, true);
    assert.equal(result.failed, false);
  }

  const noFallback = await fetchFixedOffice("230000", { fetcher: async () => { throw new Error("offline"); } });
  assert.equal(noFallback.failed, true);
  assert.equal(noFallback.payload, null);
});

test("rejects arbitrary office codes and validates translations and cache schedule", async () => {
  await assert.rejects(() => fetchFixedOffice("999999"), /Unsupported JMA office code/);
  assert.equal(validateJmaPayload({}), false);
  assert.equal(translateWeather("晴れ　時々　くもり", "101"), "晴時多雲");
  assert.equal(translateWeather("くもり　後　雨", "212"), "多雲轉雨");
  assert.equal(cacheTtlSeconds(new Date("2026-07-31T00:00:00+09:00")), 21600);
  assert.equal(cacheTtlSeconds(new Date("2026-08-04T00:00:00+09:00")), 3600);
  assert.equal(cacheTtlSeconds(new Date("2026-08-10T00:00:00+09:00")), 1800);
});
