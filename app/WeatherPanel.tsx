"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { OFFICES, buildWeatherPayload, fetchFixedOffice } from "./weather-engine.mjs";

type WeatherLocation = {
  period: string; name: string; officeCode: string; areaCode: string; municipalCode: string;
  temperaturePointCode?: string; status: "available" | "outside-range" | "unavailable";
  icon: string | null; description: string | null; weatherCode?: string | null;
  maxTemp: number | null; minTemp: number | null; rainProbability: number | null;
  jmaPublishedAt: string | null; officialUrl: string;
};

type WeatherDay = { day: number; date: string; primary: string; locations: WeatherLocation[] };
type WeatherPayload = {
  source: string; fetchedAt: string; stale: boolean; staleOffices: string[]; failedOffices: string[];
  notice: string | null; days: WeatherDay[]; offline?: boolean;
};

type WeatherState = { payload: WeatherPayload | null; loading: boolean; error: boolean };
const WeatherContext = createContext<WeatherState>({ payload: null, loading: true, error: false });
const STORAGE_KEY = "nagoya-jma-weather-v1";
const IS_GITHUB_PAGES = process.env.NEXT_PUBLIC_GITHUB_PAGES === "true";

function isWeatherPayload(value: unknown): value is WeatherPayload {
  if (!value || typeof value !== "object") return false;
  const candidate = value as WeatherPayload;
  return typeof candidate.fetchedAt === "string" && Array.isArray(candidate.days) && candidate.days.length === 5;
}

async function loadWeather(signal: AbortSignal): Promise<unknown> {
  if (!IS_GITHUB_PAGES) {
    const response = await fetch("/api/weather", { headers: { accept: "application/json" }, cache: "no-store", signal });
    if (!response.ok) throw new Error("weather unavailable");
    return response.json();
  }

  const results = await Promise.all(Object.keys(OFFICES).map((officeCode) => fetchFixedOffice(officeCode, { timeoutMs: 8000 })));
  const officePayloads = Object.fromEntries(results.filter((item) => item.payload).map((item) => [item.officeCode, item.payload]));
  const staleOffices = results.filter((item) => item.stale).map((item) => item.officeCode);
  const failedOffices = results.filter((item) => item.failed).map((item) => item.officeCode);
  return buildWeatherPayload(officePayloads, { fetchedAt: new Date().toISOString(), staleOffices, failedOffices });
}

export function WeatherProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<WeatherState>({ payload: null, loading: true, error: false });

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 12000);
    loadWeather(controller.signal)
      .then((value: unknown) => {
        if (!isWeatherPayload(value)) throw new Error("weather schema invalid");
        if (value.failedOffices.length < 3) localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
        setState({ payload: value, loading: false, error: false });
      })
      .catch(() => {
        try {
          const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") as unknown;
          if (isWeatherPayload(stored)) {
            setState({ payload: { ...stored, stale: true, offline: true, notice: "資料暫時未更新" }, loading: false, error: true });
            return;
          }
        } catch {
          // Continue to the explicit unavailable state.
        }
        setState({ payload: null, loading: false, error: true });
      })
      .finally(() => window.clearTimeout(timer));
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, []);

  return <WeatherContext.Provider value={state}>{children}</WeatherContext.Provider>;
}

function formatDate(date: string) {
  const [, month, day] = date.split("-");
  return `${Number(month)}/${Number(day)}`;
}

function formatTime(value: string | null, timeZone: string) {
  if (!value) return "尚未提供";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "尚未提供";
  return new Intl.DateTimeFormat("zh-TW", { timeZone, month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).format(date);
}

function WeatherUnavailable({ loading = false }: { loading?: boolean }) {
  return <div className="weather-empty"><b>{loading ? "正在讀取日本氣象廳資料" : "日本氣象廳資料目前無法取得，請開啟官方天氣頁確認。"}</b></div>;
}

function ForecastValues({ location }: { location: WeatherLocation }) {
  if (location.status === "outside-range") return <div className="forecast-pending"><b>尚未進入日本氣象廳預報範圍</b><small>預計於出發前約一週開始提供實際預報。</small></div>;
  if (location.status === "unavailable") return <div className="forecast-pending"><b>日本氣象廳資料目前無法取得</b><small>請開啟官方天氣頁確認。</small></div>;
  return <div className="forecast-values"><span className="weather-icon" aria-hidden="true">{location.icon}</span><div><b>{location.description}</b><small>最高 {location.maxTemp === null ? "尚未提供" : `${location.maxTemp}°`} · 最低 {location.minTemp === null ? "尚未提供" : `${location.minTemp}°`}</small><small>降雨機率 {location.rainProbability === null ? "尚未提供" : `${location.rainProbability}%`}</small></div></div>;
}

export function JourneyWeather({ onSelectDay }: { onSelectDay: (day: number) => void }) {
  const { payload, loading } = useContext(WeatherContext);
  return <section className="journey-weather">
    <div className="weather-section-head"><div><span>JMA OFFICIAL FORECAST</span><h2>旅程天氣</h2></div><a href="https://www.jma.go.jp/bosai/forecast/" target="_blank" rel="noopener noreferrer">日本氣象廳 ↗</a></div>
    {payload?.notice && <p className="weather-notice">{payload.offline ? "目前離線，" : ""}{payload.notice}；以下保留上次成功資料與時間。</p>}
    {!payload ? <WeatherUnavailable loading={loading}/> : <div className="weather-summary-list">{payload.days.map((day) => {
      const location = day.locations[0];
      return <button key={day.day} onClick={() => onSelectDay(day.day)} aria-label={`查看 Day ${day.day} ${day.primary}天氣`}>
        <div className="weather-day"><b>D{day.day}</b><small>{formatDate(day.date)}</small></div>
        <div className="weather-place"><b>{day.primary}</b><ForecastValues location={location}/><small>JMA 發布 {formatTime(location.jmaPublishedAt, "Asia/Tokyo")} · 網站更新 {formatTime(payload?.fetchedAt ?? null, "Asia/Taipei")}</small></div>
        <i>›</i>
      </button>;
    })}</div>}
  </section>;
}

export function DayWeather({ dayId }: { dayId: number }) {
  const { payload, loading } = useContext(WeatherContext);
  const day = useMemo(() => payload?.days.find((item) => item.day === dayId), [payload, dayId]);
  return <section className="day-weather">
    <div className="weather-section-head"><div><span>JMA OFFICIAL FORECAST</span><h2>當天天氣</h2></div></div>
    {payload?.notice && <p className="weather-notice">{payload.offline ? "目前離線，" : ""}{payload.notice}；以下保留上次成功資料與時間。</p>}
    {!day ? <WeatherUnavailable loading={loading}/> : <div className={`day-weather-grid count-${day.locations.length}`}>{day.locations.map((location) => <article key={`${location.period}-${location.name}`}>
      <div className="weather-card-title"><span>{location.period}</span><h3>{location.name}</h3></div>
      <ForecastValues location={location}/>
      <dl><div><dt>JMA 發布</dt><dd>{formatTime(location.jmaPublishedAt, "Asia/Tokyo")}（日本時間）</dd></div><div><dt>網站取得</dt><dd>{formatTime(payload?.fetchedAt ?? null, "Asia/Taipei")}（台灣時間）</dd></div></dl>
      <a className="button secondary" href={location.officialUrl} target="_blank" rel="noopener noreferrer">查看日本氣象廳 <span>↗</span></a>
    </article>)}</div>}
  </section>;
}
