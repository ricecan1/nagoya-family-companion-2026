import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the Family Companion shell", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  assert.match(html, /2026 名古屋親子團｜Family Travel Companion/);
  assert.match(html, /名古屋親子團 Companion/);
  assert.match(html, /五天行程/);
});

test("keeps Day 3 walk native and preserves the fixed route order", async () => {
  const source = await readFile(new URL("../app/Day3SakaeWalk.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(source, /iframe|day3_sakae_specialty_walk_interactive_v7_okafuji\.html/);
  assert.match(source, /"hilton", "drug", "loft", "parco", "hands", "maruei", "okafuji", "hilton"/);
  assert.match(source, /directionsUrl\(\["maruei", "okafuji", "hilton"\]\)/);
  assert.match(source, /travelmode=walking/);
  assert.doesNotMatch(source, /optimize:true|optimize%3Atrue/);
  for (const label of ["HILTON","藥妝必買","LOFT","PARCO","HANDS","MUJI","OKAFUJI","NORISUKE（備選）"]) {
    assert.match(source, new RegExp(label.replace(/[（）]/g, "\\$&")));
  }
  for (const filter of ["今日路線","文具／小物","IP／角色","女兒想逛","媽媽想逛","MUJI","旅行用品","晚餐","全部"]) {
    assert.match(source, new RegExp(filter.replace("／", "\\／")));
  }
  assert.match(source, /地圖底圖目前無法載入/);
  assert.match(source, /完整時間路線、店家卡片、樓層 Guide 與 Google Maps 導航仍可正常使用/);
  assert.match(source, /mapFallback/);
  for (const coordinate of [
    "35.16755,lng:136.89451",
    "35.168528,lng:136.906309",
    "35.163556,lng:136.908091",
    "35.16454,lng:136.90787",
    "35.16837,lng:136.905178",
    "35.16726,lng:136.89704",
  ]) assert.match(source, new RegExp(coordinate.replace(".", "\\.")));
  assert.match(source, /https:\/\/maps\.app\.goo\.gl\/KsgkFxJnqt7v3smB8/);
  assert.match(source, /彩色線為停靠順序；實際道路與轉彎請使用 Google Maps 步行導航。/);
  assert.doesNotMatch(source, /35\.1677,lng:136\.89986|to_okafuji|return_hotel/);
  assert.doesNotMatch(source, /id:"(?:seven|iga|koka|refa|bic)"/);
});

test("integrates both parents picks into the standard Buying Guide cards", async () => {
  const source = await readFile(new URL("../app/TravelApp.tsx", import.meta.url), "utf8");
  const itinerary = await readFile(new URL("../app/ParentsMustBuy.tsx", import.meta.url), "utf8");
  for (const value of [
    "ROHTO 樂敦 Z! 藍色包裝眼藥水",
    "Repair ONE 夜間護唇膏",
    "低於 NT$209 才買",
    'tags:["爸媽指定","💊 藥妝"]',
    'tags:["爸媽指定","💄 保養"]',
    'id="parents-must-buy" className="must-buy-grid"',
  ]) assert.ok(source.includes(value), `missing ${value}`);
  assert.equal((source.match(/id:"rohto-zi-b"/g) || []).length, 1);
  assert.equal((source.match(/id:"repair-one-night-care"/g) || []).length, 1);
  assert.doesNotMatch(source, /ParentsMustBuySection/);
  assert.doesNotMatch(itinerary, /爸媽指定｜一定要買到|JAN Code|依查證日匯率估算|ParentsMustBuySection/);
  for (const image of ["rohto-zi-b.webp", "repair-one-night-care-lip.webp"]) {
    const bytes = await readFile(new URL(`../public/images/parents-must-buy/${image}`, import.meta.url));
    assert.ok(bytes.length > 50_000, `${image} should remain legible when enlarged`);
  }
});

test("uses exact uploaded route artwork and current official pages", async () => {
  const expected = new Map([
    ["assets/maps/suzuka-route-new.png","12102c8d2813f02e5b29265042f906da34da04007d774cae6988afe1906aa55a"],
    ["maps/koka_route.png","8b9065e04c3710216a9e7461a4577fc00698ecc150187aa82774cef3562b5b57"],
    ["maps/legoland_route_new.png","4e97c2bd3d23855182ec5c59bfd355a9b1d62935efff25046d58add2b774fd7f"],
    ["maps/mitsui_outlet_route.png","6ede6c1f36634bd683b5389aab71e5e3fb3d049920550f0467c5aa44b426bcd3"],
    ["maps/minamichita_route.png","6c5a7d14fda07e14fe32b3e9ad009df0052fab95b1568d5ad66fe78faae1ee28"],
  ]);
  for (const [name, expectedHash] of expected) {
    const bytes = await readFile(new URL(`../public/${name}`, import.meta.url));
    assert.equal(createHash("sha256").update(bytes).digest("hex"), expectedHash);
  }

  const suzukaPdf = await readFile(new URL("../public/assets/maps/suzuka-mp-guide-zh.pdf", import.meta.url));
  assert.equal(suzukaPdf.length, 4_887_426);
  assert.equal(createHash("sha256").update(suzukaPdf).digest("hex"), "ecb9f37d6ae7909ce94c6cf1a0df8e457add55e7d3a83e17d876e71e4d5b2c29");

  const source = await readFile(new URL("../app/TravelApp.tsx", import.meta.url), "utf8");
  for (const url of [
    "https://www.suzukacircuit.jp/park/",
    "https://koka.ninpou.jp/about.html",
    "https://www.legoland.jp/resort-guide/legoland/resort-map/",
    "https://mitsui-shopping-park.com/en/mop/nagashima/search/floor1f.html",
    "https://beachland.jp/access/",
  ]) assert.match(source, new RegExp(url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(source, /target="_blank" rel="noopener noreferrer"/);
  assert.match(source, /此為依官方地圖製作的建議路線；實際設施、開放時間與現場動線以園區公告為準。/);
  assert.match(source, /09:00–15:00 建議路線｜導遊確認不需購買 Pass｜15:00 集合離園/);
  assert.match(source, /查看原始樂園地圖/);
  assert.match(source, /點擊地圖可全螢幕開啟，並可用兩指放大縮小/);
  assert.match(source, /開啟鈴鹿官方完整 PDF 地圖/);
  assert.match(source, /https:\/\/platinumaps\.jp\/d\/suzukacircuit_park\?floor=G/);
  assert.match(source, /"3 測試飛行員","1 酷奇拉駕校","2 滴答電車"/);
  assert.match(source, /"26 本田賽車展覽館","27 賽車場摩天輪"/);
  assert.match(source, /28 賽道挑戰者未預約，不列入/);
  assert.doesNotMatch(source, /Circuit Challenger|Putti Town Kitchen|Moto Fighter/);
  assert.match(source, /venue\.id==="legoland"\|\|venue\.id==="suzuka"/);
  assert.match(source, /"駕駛學校","海岸巡邏總部","凱的空中射擊","水花大戰","失落王國","潛水艇探險","迷你大陸"/);
  assert.match(source, /"The Dragon","Dragon’s Apprentice","Flying NINJAGO","旋轉衝浪類設施"/);
  const officialLegoland = await readFile(new URL("../public/maps/legoland_parkmap_20260710_zh_hant.webp", import.meta.url));
  assert.equal(createHash("sha256").update(officialLegoland).digest("hex"), "0b614888541964d48b93caad22250cd279b42b048d45f56646b1f86c1bb6dc9c");
  const viewer = await readFile(new URL("../app/LegolandImageViewer.tsx", import.meta.url), "utf8");
  assert.match(viewer, /react-zoom-pan-pinch/);
  assert.match(viewer, /TransformWrapper/);
  assert.match(viewer, /centerOnInit/);
  assert.match(viewer, /document\.body\.style\.position = "fixed"/);
  const layout = await readFile(new URL("../app/layout.tsx", import.meta.url), "utf8");
  assert.match(layout, /apple-mobile-web-app-capable/);
});

test("adds JMA weather and official-only flight helpers without paid trackers", async () => {
  const source = await readFile(new URL("../app/TravelApp.tsx", import.meta.url), "utf8");
  const weather = await readFile(new URL("../app/WeatherPanel.tsx", import.meta.url), "utf8");
  const serviceWorker = await readFile(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.doesNotMatch(source, /flightaware|FlightAware/i);
  for (const label of ["複製航班號", "使用 iPhone 查看航班", "星宇航空官方航班動態", "桃園國際機場官方航班資訊", "中部國際機場官方航班資訊"]) assert.match(source, new RegExp(label));
  for (const hiddenField of ["Flight Status 航班狀態", "Departure Terminal 出發航廈", "Arrival Terminal 抵達航廈", "Check-in Counter 報到櫃檯", "Gate 登機門", "Boarding Time 登機時間", "Delay 延誤時間", "Baggage Carousel 行李轉盤", "Last Updated 最後更新", "尚未開放即時資料"]) assert.doesNotMatch(source, new RegExp(hiddenField));
  assert.match(source, /即時航班、航廈、櫃檯、登機門與行李轉盤資訊，請於出發當日透過航空公司或機場官方頁面確認。/);
  for (const url of [
    "https://www.starlux-airlines.com/zh-TW/flight-status",
    "https://www.taoyuan-airport.com/flight_depart",
    "https://www.taoyuan-airport.com/flight_arrival",
    "https://www.centrair.jp/tzh/flight/search/?da=D",
    "https://www.centrair.jp/tzh/flight/search/?da=A",
  ]) assert.match(source, new RegExp(url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(source, /已複製航班號，可貼到iPhone搜尋、Safari網址列、訊息或備忘錄查看航班資訊。/);
  assert.match(source, /不代表Family Companion與Apple備忘錄同步/);
  assert.match(weather, /尚未進入日本氣象廳預報範圍/);
  assert.match(weather, /預計於出發前約一週開始提供實際預報/);
  assert.match(weather, /日本氣象廳資料目前無法取得/);
  assert.match(serviceWorker, /url\.pathname==="\/api\/weather"/);
  assert.match(serviceWorker, /fetch\(event\.request\).*caches\.match/s);
});
