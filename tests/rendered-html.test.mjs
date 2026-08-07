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

test("keeps Day 3 evening map native and limits the formal route to four stops", async () => {
  const source = await readFile(new URL("../app/Day3SakaeWalk.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(source, /iframe|day3_sakae_specialty_walk_interactive_v7_okafuji\.html/);
  assert.match(source, /\["hilton", "parco", "loft", "okafuji"\]/);
  assert.match(source, /waypoints=.*名古屋PARCO 東館\|栄ロフト/);
  assert.doesNotMatch(source, /optimize:true|optimize%3Atrue/);
  for (const label of ["HILTON","PARCO","LOFT","OKAFUJI","榮站","矢場町站","松坂屋","榮地下街","唐吉訶德","扭蛋店","MARUEI","御園座"]) {
    assert.match(source, new RegExp(label.replace(/[（）]/g, "\\$&")));
  }
  assert.match(source, /touchZoom: true/);
  assert.match(source, /dragging: true/);
  assert.match(source, /淡色地標不列入站數、時間與總里程/);
  assert.match(source, /地圖底圖目前無法載入/);
  assert.match(source, /四站時間與 Google Maps 外部路線仍可正常使用/);
  assert.match(source, /mapFallback/);
  for (const coordinate of [
    "35.16755,lng:136.89451",
    "35.163556,lng:136.908091",
    "35.168528,lng:136.906309",
    "35.16726,lng:136.89704",
  ]) assert.match(source, new RegExp(coordinate.replace(".", "\\.")));
  assert.doesNotMatch(source, /id:"(?:drug|hands|norisuke)"|NORISUKE|藥妝必買/);
});

test("keeps the old Day 3 drugstore detour out of the itinerary", async () => {
  const source = await readFile(new URL("../app/TravelApp.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(source, /ParentsMustBuyItineraryCard/);
  assert.doesNotMatch(source, /壁面攀爬|城牆攀越|水蜘蛛|Chiikawa 拉麵/);
  assert.match(source, /Chiikawa Land＋Loft/);
  assert.match(source, /20:00 Okafuji 鰻魚三吃/);
  assert.match(source, /https:\/\/koka\.ninpou\.jp\//);
  assert.match(source, /查看官方園區地圖/);
  assert.match(source, /"入村／拍照","忍者修行體驗","野外舞台／表演區","手作忍具道場","食事處或茶屋小休","忍者屋敷／からくり體驗","紀念品區","出口返回"/);
});

test("integrates both parent-requested products into Shopping Guide and Day 3 picks", async () => {
  const source = await readFile(new URL("../app/TravelApp.tsx", import.meta.url), "utf8");
  const parents = source.slice(source.indexOf("const parentsMustBuys"), source.indexOf("const sourceMustBuys"));

  for (const expected of [
    'id:"rohto-zi-b"',
    'name:"ROHTO 樂敦 Z! 勁眼藥水／ロートジーb"',
    'brand:"ROHTO／樂敦"',
    'image:"/images/parents-must-buy/rohto-zi-b.webp"',
    'id:"repair-one-night-care"',
    'name:"Mentholatum Repair ONE 夜間護唇膏／メンソレータム リペアワン ナイトケアリップ"',
    'brand:"Mentholatum／曼秀雷敦"',
    'image:"/images/parents-must-buy/repair-one-night-care-lip.webp"',
  ]) assert.match(parents, new RegExp(expected.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));

  assert.equal((parents.match(/category:"💊 日本藥妝"/g) ?? []).length, 2);
  assert.equal((parents.match(/day:"D3"/g) ?? []).length, 2);
  assert.equal((parents.match(/tags:\["爸媽指定","⭐ 我的必買","💊 藥妝"\]/g) ?? []).length, 2);
  assert.equal((parents.match(/priority:true/g) ?? []).length, 2);
  assert.equal((parents.match(/map:sakaeSkyleDrug/g) ?? []).length, 2);
  assert.match(source, /const mustBuyItems:MustBuyItem\[\]=\[\.\.\.parentsMustBuys,\.\.\.legacyMustBuys,\.\.\.sourceMustBuys,\.\.\.souvenirMustBuys\]/);
  assert.match(source, /category==="⭐ 我的必買 Shopping List"\?items\.filter\(x=>x\.priority\):items\.filter\(x=>x\.category===category\)/);
  assert.match(source, /const all=mustBuyItems\.filter\(x=>x\.day===`D\$\{day\}`\)/);
  assert.match(source, /const list=\[\.\.\.all\.filter\(x=>x\.priority\),\.\.\.all\.filter\(x=>!x\.priority\)\]/);
  assert.match(source, /<DailyShoppingReminder day=\{day\.id\} checked=\{checked\} toggle=\{toggle\}\/>/);
  assert.doesNotMatch(source, /day\.id!==3&&<DailyShoppingReminder/);
  assert.match(source, /className=\{tag==="爸媽指定"\?"parents-badge":undefined\}/);
});

test("restores convenience-store and beauty-appliance categories and adds PELACK", async () => {
  const source = await readFile(new URL("../app/TravelApp.tsx", import.meta.url), "utf8");
  const products = source.slice(source.indexOf("const sourceMustBuys"), source.indexOf("const legacyMustBuys"));
  for (const expected of [
    'id:"pocky-matcha"',
    'id:"ice-no-mi"',
    'id:"mouko-tanmen"',
    'id:"yamaokaya-cup"',
    'id:"refa-dryer-se"',
    'id:"panasonic-dryer"',
    'id:"panasonic-shaver"',
    'id:"pelack-t-gran-cool"',
    'name:"ペラックT細粒クール 10包"',
    'image:img("pelack-t-gran-cool.png")',
  ]) assert.match(products, new RegExp(expected.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));

  assert.equal((products.match(/category:"🏪 超商限定"/g) ?? []).length, 4);
  assert.equal((products.match(/category:"⚡ 美容家電"/g) ?? []).length, 3);
  const productImage = await readFile(new URL("../public/images/must-buy/pelack-t-gran-cool.png", import.meta.url));
  assert.ok(productImage.length > 100_000);
});

test("uses exact uploaded route artwork and current official pages", async () => {
  const expected = new Map([
    ["assets/maps/suzuka-route-new.png","12102c8d2813f02e5b29265042f906da34da04007d774cae6988afe1906aa55a"],
    ["maps/koka_route.png","8b9065e04c3710216a9e7461a4577fc00698ecc150187aa82774cef3562b5b57"],
    ["maps/legoland_route_new.png","4e97c2bd3d23855182ec5c59bfd355a9b1d62935efff25046d58add2b774fd7f"],
    ["maps/mitsui_outlet_route_new.png","456451c3038baf68e3fd93a182da45d7f72f1b0ba67aaf26c758d320c21d7d45"],
    ["maps/minamichita_route_new.png","e0336e18677bb299e289b9f68a395e28f63e9347472b3a6abcc8288e435cf27a"],
    ["maps/minamichita_official.png","953417d3b59f9795eafe03090f035c83aa318f72751ab167a70a0cb384fc15a5"],
    ["maps/mitsui_outlet_official.pdf","9dee1035aabc97e656c520bc35c720ac3e03978b1baeed6d5a800b77cac1a1e0"],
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
    "https://koka.ninpou.jp/",
    "https://www.legoland.jp/resort-guide/legoland/resort-map/",
    "https://mitsui-shopping-park.com/mop/nagashima/english/",
    "https://beachland.jp/",
  ]) assert.match(source, new RegExp(url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(source, /target="_blank" rel="noopener noreferrer"/);
  for (const label of ["查看建議路線圖", "開啟官方地圖", "開啟官方樓層地圖", "Outlet 官方網站", "南知多官方網站"]) assert.match(source, new RegExp(label));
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
  assert.match(source, /venue\.id==="legoland"\|\|venue\.id==="suzuka"\|\|venue\.id==="koka"/);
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
  assert.doesNotMatch(layout, /maximumScale|userScalable/);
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
