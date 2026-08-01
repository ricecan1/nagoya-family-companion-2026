"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { LayerGroup, Map as LeafletMap, Marker } from "leaflet";

type Filter = "今日路線" | "文具／小物" | "IP／角色" | "女兒想逛" | "媽媽想逛" | "MUJI" | "旅行用品" | "晚餐" | "全部";
type PlaceId = "hilton" | "drug" | "loft" | "parco" | "hands" | "maruei" | "okafuji" | "norisuke";
type Place = {
  id: PlaceId;
  label: string;
  name: string;
  lat: number;
  lng: number;
  time: string;
  walk: string;
  summary: string;
  address: string;
  floors: string[];
  categories: Filter[];
  routeNumber?: string;
  directUrl?: string;
  backup?: boolean;
};

const filters: Filter[] = ["今日路線", "文具／小物", "IP／角色", "女兒想逛", "媽媽想逛", "MUJI", "旅行用品", "晚餐", "全部"];

const places: Place[] = [
  { id:"hilton",label:"HILTON",name:"Hilton Nagoya｜名古屋希爾頓",lat:35.16755,lng:136.89451,time:"15:30 出發",walk:"散策起點／晚餐後返回",summary:"入住、整理隨身物品後出發；約 21:00 從 おか冨士 步行返回。",address:"愛知県名古屋市中区栄1-3-3",floors:["1F 大廳集合"],categories:["今日路線"],routeNumber:"1／7" },
  { id:"drug",label:"藥妝必買",name:"藥 Matsumoto Kiyoshi 榮 Skyle 店｜薬 マツモトキヨシ 栄スカイル店",lat:35.16872,lng:136.90574,time:"16:00–16:20（併入 LOFT 時段）",walk:"Hilton 起步約 20–25 分；買完同棟搭電梯至 LOFT 約 1–2 分",summary:"先找爸媽指定的ロートジーb與リペアワン ナイトケアリップ；出示附件照片、日文名稱與 JAN。兩項分店庫存都需現場確認。",address:"愛知県名古屋市中区栄3-4-5 栄スカイルB2F",floors:["B2F｜藥 マツモトキヨシ","榮站／榮町站｜Sakaechika 7 號出口；地下街 C 通道直連","營業｜10:00–20:00","備用｜ココカラファイン 名古屋栄店（PARCO 東館步行約 3 分）"],categories:["今日路線","媽媽想逛","旅行用品"],routeNumber:"2A" },
  { id:"loft",label:"LOFT",name:"榮 LOFT｜栄ロフト",lat:35.168528,lng:136.906309,time:"15:55–17:10（含 B2 藥妝 20 分）",walk:"Matsumoto Kiyoshi 同棟 B2 搭電梯至 3–6F 約 1–2 分",summary:"美容、生活、文具與角色小物依樓層由下往上逛；爸媽藥妝採買包含在原自由購物時段內。",address:"愛知県名古屋市中区栄3-4-5 SAKAE NOVA 3–6F",floors:["3F｜美容健康雜貨、日系保養、美容工具","4F｜生活雜貨、旅行用品、收納用品","5F｜日本文具、貼紙、手帳、筆記本","6F｜角色商品、趣味雜貨、快閃商品、女兒喜歡的小物"],categories:["今日路線","文具／小物","IP／角色","女兒想逛","媽媽想逛","旅行用品"],routeNumber:"2B" },
  { id:"parco",label:"PARCO",name:"名古屋 PARCO 東館｜名古屋パルコ東館",lat:35.163556,lng:136.908091,time:"17:20–18:30",walk:"LOFT 起步約 8–12 分",summary:"標記位於東館，只逛小物、文創、IP 與角色類商品。",address:"愛知県名古屋市中区栄3-29-1",floors:["東館 2F｜Pokémon Center Nagoya","東館 3F｜KIDDY LAND、ちいかわらんど","東館 4F｜IP 商品、角色雜貨、快閃店"],categories:["今日路線","文具／小物","IP／角色","女兒想逛"],routeNumber:"3" },
  { id:"hands",label:"HANDS",name:"Hands 名古屋松坂屋店｜ハンズ名古屋松坂屋店",lat:35.16454,lng:136.90787,time:"18:35–19:10",walk:"PARCO 起步約 5–7 分",summary:"標記位於松坂屋南館；只安排南館 B1，不繞行其他樓層。",address:"愛知県名古屋市中区栄3-16-1 松坂屋名古屋店 南館B1",floors:["南館 B1｜文具、貼紙與卡片、趣味雜貨","南館 B1｜旅行收納、防磨腳用品、夏季降溫用品","南館 B1｜護手霜與足部用品、美容工具","南館 B1｜便攜刮鬍刀、手機與日用小物"],categories:["今日路線","文具／小物","媽媽想逛","旅行用品"],routeNumber:"4" },
  { id:"maruei",label:"MUJI",name:"MARUEI Galleria／MUJI",lat:35.16837,lng:136.905178,time:"19:20–19:45",walk:"Hands 起步約 10–12 分",summary:"全程只安排這一次，19:45 準時離開前往已預約晚餐。",address:"愛知県名古屋市中区栄3-3-1",floors:["2F MUJI｜文具、零食、旅行收納、日用品、臨時補給","19:45｜準時離開，直接步行前往御園座塔 1F"],categories:["今日路線","文具／小物","媽媽想逛","MUJI","旅行用品"],routeNumber:"5" },
  { id:"okafuji",label:"OKAFUJI",name:"鰻う おか冨士",lat:35.16726,lng:136.89704,time:"約 19:55 抵達｜20:00–21:00 晚餐",walk:"MARUEI 起步約 10–12 分；Hilton 約 6–8 分",summary:"20:00 已預約，正式主方案。約 21:00 離開後步行回 Hilton。",address:"日本〒460-0008 愛知県名古屋市中区栄1-6-15 御園座タワー1F",floors:["晚餐主方案｜預約 20:00","地址｜栄1-6-15 御園座タワー1F","回飯店｜約 21:00 離開，步行回 Hilton"],categories:["今日路線","晚餐"],routeNumber:"6",directUrl:"https://maps.app.goo.gl/KsgkFxJnqt7v3smB8" },
  { id:"norisuke",label:"NORISUKE（備選）",name:"鰻のノリスケ",lat:35.16837,lng:136.905178,time:"晚餐備選",walk:"MARUEI Galleria 館內 3F",summary:"只出現在晚餐備選分類，不列入主路線。",address:"愛知県名古屋市中区栄3-3-1 MARUEI Galleria 3F",floors:["位置｜MARUEI Galleria 3F","提醒｜不是目前已預約的主方案"],categories:["晚餐"],backup:true },
];

const placeById = Object.fromEntries(places.map((place) => [place.id, place])) as Record<PlaceId, Place>;
const routeIds: PlaceId[] = ["hilton", "drug", "loft", "parco", "hands", "maruei", "okafuji", "hilton"];
const mapQuery = (place: Place) => `${place.name} ${place.address}`;
const searchUrl = (place: Place) => place.directUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery(place))}`;
const navigationUrl = (place: Place) => place.directUrl || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${place.lat},${place.lng}`)}&travelmode=walking`;
const directionsUrl = (ids: PlaceId[]) => {
  const list = ids.map((id) => placeById[id]);
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(`${list[0].lat},${list[0].lng}`)}&destination=${encodeURIComponent(`${list.at(-1)!.lat},${list.at(-1)!.lng}`)}&waypoints=${encodeURIComponent(list.slice(1,-1).map((place) => `${place.lat},${place.lng}`).join("|"))}&travelmode=walking`;
};

const fullWalkUrl = directionsUrl(routeIds);
const dinnerWalkUrl = directionsUrl(["maruei", "okafuji", "hilton"]);

const shoppingRows: { item: string; placeName: string; floor: string; focus?: PlaceId }[] = [
  { item:"ロートジーb 12mL｜JAN 4987241150175",placeName:"Matsumoto Kiyoshi 榮 Skyle 店",floor:"Skyle B2F",focus:"drug" },
  { item:"リペアワン ナイトケアリップ 8g｜JAN 4987241194827",placeName:"Matsumoto Kiyoshi 榮 Skyle 店",floor:"Skyle B2F",focus:"drug" },
  { item:"伊賀限定忍者小物",placeName:"伊賀流忍者博物館 Museum Shop 忍",floor:"Museum Shop 忍／景點商店" },
  { item:"伊賀小型限定忍者商品",placeName:"伊賀流忍者博物館 Museum Shop 忍",floor:"Museum Shop 忍／景點商店" },
  { item:"忍者 T-shirt／書籤／圖書",placeName:"伊賀流忍者博物館 Museum Shop 忍",floor:"Museum Shop 忍／景點商店" },
  { item:"甲賀小紀念品",placeName:"甲賀之里忍術村 村內売店",floor:"村內売店" },
  { item:"Pocky 濃い深み抹茶",placeName:"Hilton 周邊 7-ELEVEN",floor:"食品貨架" },
  { item:"アイスの実 濃いぶどう",placeName:"Hilton 周邊 7-ELEVEN",floor:"冷凍櫃" },
  { item:"伊賀忍者小型文具／徽章",placeName:"伊賀流忍者博物館 Museum Shop 忍",floor:"Museum Shop 忍" },
  { item:"蒙古タンメン中本 辛旨味噌",placeName:"Hilton 周邊 7-ELEVEN",floor:"杯麵貨架" },
  { item:"ラーメン山岡家 新・醤油ラーメン",placeName:"Hilton 周邊 7-ELEVEN",floor:"杯麵貨架" },
  { item:"ReFa BEAUTECH DRYER SE White Gold",placeName:"JR 名古屋高島屋 ReFa",floor:"3F ReFa" },
  { item:"Ionity EH-NE7N／EH-NE5N 吹風機",placeName:"Bic Camera 名古屋站西店",floor:"5F 美容家電區" },
  { item:"攜帶式刮鬍刀 ES-RS10",placeName:"Hands 名古屋松坂屋店",floor:"南館 B1",focus:"hands" },
];

export function SakaeEveningEntry({ onOpen }: { onOpen: (focus?: PlaceId) => void }) {
  return (
    <section className="sakae-entry">
      <div className="sakae-entry-head">
        <span>DAY 3 · EVENING WALK</span>
        <h2>榮區晚間自由活動</h2>
        <p>16:00–16:20 在 LOFT 同棟 B2 完成爸媽指定藥妝；19:45 離開 MARUEI，20:00 依預約前往鰻う おか冨士；鰻のノリスケ只保留為備選。</p>
        <button className="button primary sakae-open" onClick={() => onOpen()}>開啟榮區互動散策地圖 <b>→</b></button>
      </div>
      <div className="where-to-buy">
        <div><span>SHOPPING MATCH</span><h3>去哪裡買</h3><p>以下只整理本網站原有 Day 3 購物項目；榮區路線內的店家可直接開啟地圖定位，其餘原有購買地點仍完整保留於表中。</p></div>
        <div className="buy-table" role="table" aria-label="Day 3 去哪裡買">
          <div className="buy-row buy-head" role="row"><b>商品／需求</b><b>建議地點</b><b>樓層</b></div>
          {shoppingRows.map((row) => (
            <button className="buy-row" role="row" key={`${row.item}-${row.placeName}`} onClick={() => onOpen(row.focus)}>
              <span>{row.item}</span><span>{row.placeName}</span><span>{row.floor}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SakaeWalkOverlay({ focus, onBack }: { focus?: PlaceId; onBack: () => void }) {
  const mapElement = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerLayerRef = useRef<LayerGroup | null>(null);
  const markersRef = useRef(new Map<PlaceId, Marker>());
  const tileErrors = useRef(0);
  const skipInitialSelection = useRef(!focus);
  const forcedFallback = useRef(typeof window !== "undefined" && new URLSearchParams(window.location.search).get("mapFallback") === "1");
  const [filter, setFilter] = useState<Filter>(focus ? "全部" : "今日路線");
  const [selected, setSelected] = useState<PlaceId>(focus || "hilton");
  const [mapFailed, setMapFailed] = useState(forcedFallback.current);
  const [mapReady, setMapReady] = useState(false);

  const visiblePlaces = useMemo(() => places.filter((place) => filter === "全部" || place.categories.includes(filter)), [filter]);

  useEffect(() => {
    let cancelled = false;
    const markerStore = markersRef.current;
    if (forcedFallback.current) return;
    if (!mapElement.current) return;
    import("leaflet").then((L) => {
      if (cancelled || !mapElement.current) return;
      const map = L.map(mapElement.current, { zoomControl: true, attributionControl: true, minZoom: 3, maxZoom: 19 });
      mapRef.current = map;
      const routeBounds = L.latLngBounds(routeIds.slice(0,-1).map((id) => [placeById[id].lat, placeById[id].lng] as [number,number]));
      map.fitBounds(routeBounds.pad(0.16), { animate: false });
      const tileLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "© OpenStreetMap contributors",
      });
      tileLayer.on("tileerror", () => {
        tileErrors.current += 1;
        if (tileErrors.current >= 4) setMapFailed(true);
      });
      tileLayer.addTo(map);
      L.polyline(["hilton","drug","loft","parco","hands","maruei"].map((id) => [placeById[id as PlaceId].lat,placeById[id as PlaceId].lng]), { color:"#365f7d",weight:6,opacity:.92,dashArray:"10 8" }).addTo(map);
      L.polyline(["maruei","okafuji"].map((id) => [placeById[id as PlaceId].lat,placeById[id as PlaceId].lng]), { color:"#d67a2f",weight:7,opacity:.95 }).addTo(map);
      L.polyline(["okafuji","hilton"].map((id) => [placeById[id as PlaceId].lat,placeById[id as PlaceId].lng]), { color:"#2f7757",weight:6,opacity:.95,dashArray:"10 8" }).addTo(map);
      const markerLayer = L.layerGroup().addTo(map);
      markerLayerRef.current = markerLayer;
      places.forEach((place) => {
        const marker = L.marker([place.lat,place.lng], {
          icon: L.divIcon({
            className: `sakae-marker-shell sakae-marker-${place.id}`,
            html: `<span class="sakae-marker ${place.backup ? "backup" : ""}">${place.routeNumber ? `<b>${place.routeNumber}</b>` : ""}${place.label}</span>`,
            iconSize: undefined,
            iconAnchor: [0, 18],
          }),
          title: place.name,
        });
        marker.on("click", () => setSelected(place.id));
        markerStore.set(place.id, marker);
      });
      setMapReady(true);
    }).catch(() => setMapFailed(true));
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
      markerStore.clear();
    };
  }, []);

  useEffect(() => {
    if (!mapReady || !markerLayerRef.current) return;
    markerLayerRef.current.clearLayers();
    visiblePlaces.forEach((place) => {
      const marker = markersRef.current.get(place.id);
      if (marker) markerLayerRef.current!.addLayer(marker);
    });
  }, [mapReady, visiblePlaces]);

  useEffect(() => {
    if (!mapReady || !mapRef.current) return;
    if (skipInitialSelection.current) {
      skipInitialSelection.current = false;
      return;
    }
    const place = placeById[selected];
    const marker = markersRef.current.get(selected);
    if (marker && !markerLayerRef.current?.hasLayer(marker)) markerLayerRef.current?.addLayer(marker);
    mapRef.current.setView([place.lat, place.lng], Math.max(mapRef.current.getZoom(), 16), { animate: true });
    window.setTimeout(() => marker?.openTooltip(), 120);
  }, [mapReady, selected]);

  const selectedPlace = placeById[selected];

  return (
    <section className="sakae-walk" aria-label="Day 3 榮區互動散策地圖">
      <header className="sakae-walk-header">
        <button className="sakae-back" onClick={onBack}>‹ <span>返回 Day 3</span></button>
        <div><span>DAY 3 · SAKAE WALK</span><h1>榮區互動散策地圖</h1></div>
      </header>
      <div className="sakae-walk-body">
        <section className="sakae-route-summary">
          <span>正式主路線 · 20:00 已預約</span>
          <h2>Hilton → 爸媽藥妝 → LOFT → PARCO → Hands → MUJI → おか冨士 → Hilton</h2>
          <p>15:30 從 Hilton 出發；16:00–16:20 在 LOFT 同棟 B2 完成爸媽藥妝，時間已包含在原 LOFT 自由購物時段。19:45 離開 MARUEI Galleria／MUJI，約 19:55 抵達 おか冨士，20:00–21:00 晚餐後步行回 Hilton。NORISUKE 只作備選。</p>
          <div className="sakae-directions">
            <a className="button primary" href={fullWalkUrl} target="_blank" rel="noopener noreferrer">Google Maps 開啟完整散策 <span>↗</span></a>
            <a className="button secondary" href={dinnerWalkUrl} target="_blank" rel="noopener noreferrer">開啟晚餐與回飯店路線 <span>↗</span></a>
            <a className="button secondary" href="https://maps.app.goo.gl/KsgkFxJnqt7v3smB8" target="_blank" rel="noopener noreferrer">已訂餐廳 Google Maps <span>↗</span></a>
          </div>
          <div className="sakae-route-legend"><b><i className="blue"/>購物主線</b><b><i className="orange"/>前往晚餐</b><b><i className="green"/>回 Hilton</b></div>
          <p className="sakae-route-note">彩色線為停靠順序；實際道路與轉彎請使用 Google Maps 步行導航。</p>
        </section>

        <nav className="sakae-filters" aria-label="店家分類">
          {filters.map((item) => <button key={item} className={filter===item?"active":""} onClick={() => setFilter(item)}>{item}</button>)}
        </nav>

        {mapFailed && <div className="sakae-map-warning"><b>地圖底圖目前無法載入</b><p>完整時間路線、店家卡片、樓層 Guide 與 Google Maps 導航仍可正常使用。</p></div>}
        <div className={`sakae-map-wrap ${mapFailed?"failed":""}`}>
          <div ref={mapElement} className="sakae-map" aria-label="可縮放與拖曳的榮區地圖"/>
        </div>

        <article className={`sakae-selected-card ${selectedPlace.backup?"backup":""}`}>
          <div className="sakae-card-head"><span>{selectedPlace.label}</span><div><small>{selectedPlace.time}</small><h2>{selectedPlace.name}</h2><p>{selectedPlace.walk}</p></div></div>
          <p>{selectedPlace.summary}</p>
          <p className="sakae-card-address"><b>正確地址：</b><a href={searchUrl(selectedPlace)} target="_blank" rel="noopener noreferrer">{selectedPlace.address} <span>↗</span></a></p>
          <div className="floor-guide"><b>樓層 Guide</b>{selectedPlace.floors.map((floor) => <span key={floor}>{floor}</span>)}</div>
          <div className="sakae-card-actions">
            <a className="button primary" href={navigationUrl(selectedPlace)} target="_blank" rel="noopener noreferrer">Google Maps 步行導航 <span>↗</span></a>
            <a className="button secondary" href={searchUrl(selectedPlace)} target="_blank" rel="noopener noreferrer">查看店家地圖 <span>↗</span></a>
          </div>
        </article>

        <section className="sakae-timeline">
          <div><span>TIME PLAN</span><h2>完整時間路線</h2></div>
          {["hilton","drug","loft","parco","hands","maruei","okafuji"].map((id, index) => {
            const place = placeById[id as PlaceId];
            return <button key={id} onClick={() => setSelected(place.id)}><i>{String(index+1).padStart(2,"0")}</i><span><b>{place.time}</b><strong>{place.name}</strong><small>{place.walk}</small></span></button>;
          })}
          <button onClick={() => setSelected("hilton")}><i>08</i><span><b>約 21:00</b><strong>步行回 Hilton Nagoya</strong><small>おか冨士起步約 6–8 分</small></span></button>
        </section>

        <section className="sakae-place-grid">
          {visiblePlaces.map((place) => (
            <button key={place.id} className={selected===place.id?"active":""} onClick={() => setSelected(place.id)}>
              <span>{place.label}</span><b>{place.name}</b><small>{place.time} · {place.floors[0]}</small>
            </button>
          ))}
        </section>
        <button className="button secondary sakae-bottom-back" onClick={onBack}>‹ 返回 Day 3</button>
      </div>
    </section>
  );
}

export type { PlaceId };
