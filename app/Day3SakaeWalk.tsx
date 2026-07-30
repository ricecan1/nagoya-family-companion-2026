"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { LayerGroup, Map as LeafletMap, Marker } from "leaflet";

type Filter = "今日路線" | "文具／小物" | "IP／角色" | "女兒想逛" | "媽媽想逛" | "MUJI" | "旅行用品" | "晚餐" | "全部";
type PlaceId = "hilton" | "loft" | "parco" | "hands" | "maruei" | "okafuji" | "norisuke" | "seven" | "iga" | "koka" | "refa" | "bic";
type Place = {
  id: PlaceId;
  label: string;
  name: string;
  lat: number;
  lng: number;
  time: string;
  walk: string;
  summary: string;
  floors: string[];
  categories: Filter[];
  backup?: boolean;
  supplemental?: boolean;
};

const filters: Filter[] = ["今日路線", "文具／小物", "IP／角色", "女兒想逛", "媽媽想逛", "MUJI", "旅行用品", "晚餐", "全部"];

const places: Place[] = [
  { id:"hilton",label:"HILTON",name:"Hilton Nagoya｜名古屋希爾頓",lat:35.16864,lng:136.89528,time:"15:00–15:30",walk:"散策起點",summary:"入住、整理隨身物品後出發。",floors:["1F 大廳集合"],categories:["今日路線"] },
  { id:"loft",label:"LOFT",name:"榮 LOFT｜栄ロフト",lat:35.16893,lng:136.90653,time:"15:55–17:10",walk:"Hilton 起步約 20–25 分",summary:"美容、生活、文具與角色小物依樓層由下往上逛。",floors:["3F｜美容健康雜貨、日系保養、美容工具","4F｜生活雜貨、旅行用品、收納用品","5F｜日本文具、貼紙、手帳、筆記本","6F｜角色商品、趣味雜貨、快閃商品、女兒喜歡的小物"],categories:["今日路線","文具／小物","IP／角色","女兒想逛","媽媽想逛","旅行用品"] },
  { id:"parco",label:"PARCO",name:"名古屋 PARCO｜名古屋パルコ",lat:35.16381,lng:136.9086,time:"17:20–18:30",walk:"LOFT 起步約 8–10 分",summary:"只逛小物、文創、IP 與角色類商品。",floors:["東館 2F｜Pokémon Center Nagoya","東館 3F｜KIDDY LAND、ちいかわらんど","東館 4F｜IP 商品、角色雜貨、快閃店"],categories:["今日路線","文具／小物","IP／角色","女兒想逛"] },
  { id:"hands",label:"HANDS",name:"Hands 名古屋松坂屋店｜ハンズ名古屋松坂屋店",lat:35.16661,lng:136.90783,time:"18:35–19:10",walk:"PARCO 起步約 5 分",summary:"只安排南館 B1，不繞行松坂屋其他樓層。",floors:["南館 B1｜文具、貼紙與卡片、趣味雜貨","南館 B1｜旅行收納、防磨腳用品、夏季降溫用品","南館 B1｜護手霜與足部用品、美容工具","南館 B1｜便攜刮鬍刀、手機與日用小物"],categories:["今日路線","文具／小物","媽媽想逛","旅行用品"] },
  { id:"maruei",label:"MUJI",name:"MARUEI Galleria／MUJI",lat:35.16956,lng:136.90518,time:"19:20–19:45",walk:"Hands 起步約 10 分",summary:"全程只安排這一次，19:45 準時離開前往已預約晚餐。",floors:["2F MUJI｜文具、零食、旅行收納、日用品、臨時補給"],categories:["今日路線","文具／小物","媽媽想逛","MUJI","旅行用品"] },
  { id:"okafuji",label:"OKAFUJI",name:"鰻う おか冨士",lat:35.1677,lng:136.89986,time:"20:00–約 21:00",walk:"MARUEI 起步約 8–10 分",summary:"20:00 已預約，正式主方案。用餐後步行約 6–8 分鐘回 Hilton。",floors:["晚餐主方案｜預約 20:00","預算參考｜約 ¥5,640 起"],categories:["今日路線","晚餐"] },
  { id:"norisuke",label:"NORISUKE（備選）",name:"鰻のノリスケ",lat:35.1696,lng:136.9052,time:"20:00 備選",walk:"位於 MARUEI Galleria",summary:"僅在主方案無法成行時使用；不取代已預約的 おか冨士。",floors:["MARUEI Galleria 3F","預算參考｜約 ¥3,300–3,960"],categories:["晚餐"],backup:true },
  { id:"seven",label:"7-ELEVEN",name:"Hilton 周邊 7-ELEVEN",lat:35.16837,lng:136.89748,time:"回飯店後／順路補給",walk:"Hilton 周邊",summary:"保留原網站列出的便利商店食品購買地點。",floors:["食品貨架／冷凍櫃／杯麵貨架"],categories:["文具／小物"],supplemental:true },
  { id:"iga",label:"IGA SHOP",name:"伊賀流忍者博物館 Museum Shop 忍",lat:34.77188,lng:136.12916,time:"Day 3 白天主行程",walk:"伊賀流忍者博物館內",summary:"保留原網站的伊賀忍者商品購買位置。",floors:["Museum Shop 忍／景點商店"],categories:["文具／小物","IP／角色","女兒想逛"],supplemental:true },
  { id:"koka",label:"KOKA SHOP",name:"甲賀之里忍術村 村內売店",lat:34.92001,lng:136.20781,time:"Day 3 白天主行程",walk:"甲賀之里忍術村內",summary:"保留原網站的甲賀小紀念品購買位置。",floors:["村內売店"],categories:["文具／小物","IP／角色","女兒想逛"],supplemental:true },
  { id:"refa",label:"REFA",name:"JR 名古屋高島屋 ReFa",lat:35.17086,lng:136.88213,time:"另行採買",walk:"名古屋站",summary:"保留原網站指定的 ReFa 購買地點。",floors:["3F ReFa"],categories:["媽媽想逛"],supplemental:true },
  { id:"bic",label:"BIC",name:"Bic Camera 名古屋站西店",lat:35.17032,lng:136.8794,time:"另行採買",walk:"名古屋站西口",summary:"保留原網站指定的 Panasonic 吹風機購買地點。",floors:["館內美容家電區｜依現場樓層指南"],categories:["媽媽想逛","旅行用品"],supplemental:true },
];

const placeById = Object.fromEntries(places.map((place) => [place.id, place])) as Record<PlaceId, Place>;
const routeIds: PlaceId[] = ["hilton", "loft", "parco", "hands", "maruei", "okafuji", "hilton"];
const mapQuery = (place: Place) => `${place.name} ${place.lat},${place.lng}`;
const searchUrl = (place: Place) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery(place))}`;
const navigationUrl = (place: Place) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${place.lat},${place.lng}`)}&travelmode=walking`;
const directionsUrl = (ids: PlaceId[]) => {
  const list = ids.map((id) => placeById[id]);
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(`${list[0].lat},${list[0].lng}`)}&destination=${encodeURIComponent(`${list.at(-1)!.lat},${list.at(-1)!.lng}`)}&waypoints=${encodeURIComponent(list.slice(1,-1).map((place) => `${place.lat},${place.lng}`).join("|"))}&travelmode=walking`;
};

const fullWalkUrl = directionsUrl(routeIds);
const dinnerWalkUrl = directionsUrl(["maruei", "okafuji", "hilton"]);

const shoppingRows: { item: string; place: PlaceId; floor: string }[] = [
  { item:"伊賀限定忍者小物",place:"iga",floor:"Museum Shop 忍／景點商店" },
  { item:"伊賀小型限定忍者商品",place:"iga",floor:"Museum Shop 忍／景點商店" },
  { item:"忍者 T-shirt／書籤／圖書",place:"iga",floor:"Museum Shop 忍／景點商店" },
  { item:"甲賀小紀念品",place:"koka",floor:"村內売店" },
  { item:"Pocky 濃い深み抹茶",place:"seven",floor:"食品貨架" },
  { item:"アイスの実 濃いぶどう",place:"seven",floor:"冷凍櫃" },
  { item:"伊賀忍者小型文具／徽章",place:"iga",floor:"Museum Shop 忍" },
  { item:"蒙古タンメン中本 辛旨味噌",place:"seven",floor:"杯麵貨架" },
  { item:"ラーメン山岡家 新・醤油ラーメン",place:"seven",floor:"杯麵貨架" },
  { item:"ReFa BEAUTECH DRYER SE White Gold",place:"refa",floor:"3F ReFa" },
  { item:"Ionity EH-NE7N／EH-NE5N 吹風機",place:"bic",floor:"館內美容家電區" },
  { item:"攜帶式刮鬍刀 ES-RS10",place:"hands",floor:"南館 B1" },
];

export function SakaeEveningEntry({ onOpen }: { onOpen: (focus?: PlaceId) => void }) {
  return (
    <section className="sakae-entry">
      <div className="sakae-entry-head">
        <span>DAY 3 · EVENING WALK</span>
        <h2>榮區晚間自由活動</h2>
        <p>19:45 離開 MARUEI，20:00 依預約前往鰻う おか冨士；鰻のノリスケ只保留為備選。</p>
        <button className="button primary sakae-open" onClick={() => onOpen()}>開啟榮區互動散策地圖 <b>→</b></button>
      </div>
      <div className="where-to-buy">
        <div><span>SHOPPING MATCH</span><h3>去哪裡買</h3><p>以下只整理本網站原有 Day 3 購物項目。點選任一列可開啟地圖並定位建議店家。</p></div>
        <div className="buy-table" role="table" aria-label="Day 3 去哪裡買">
          <div className="buy-row buy-head" role="row"><b>商品／需求</b><b>建議地點</b><b>樓層</b></div>
          {shoppingRows.map((row) => (
            <button className="buy-row" role="row" key={`${row.item}-${row.place}`} onClick={() => onOpen(row.place)}>
              <span>{row.item}</span><span>{placeById[row.place].name.split("｜")[0]}</span><span>{row.floor}</span>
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
      L.polyline(["hilton","loft","parco","hands","maruei"].map((id) => [placeById[id as PlaceId].lat,placeById[id as PlaceId].lng]), { color:"#365f7d",weight:6,opacity:.92,dashArray:"10 8" }).addTo(map);
      L.polyline(["maruei","okafuji"].map((id) => [placeById[id as PlaceId].lat,placeById[id as PlaceId].lng]), { color:"#d67a2f",weight:7,opacity:.95 }).addTo(map);
      L.polyline(["okafuji","hilton"].map((id) => [placeById[id as PlaceId].lat,placeById[id as PlaceId].lng]), { color:"#2f7757",weight:6,opacity:.95,dashArray:"10 8" }).addTo(map);
      const markerLayer = L.layerGroup().addTo(map);
      markerLayerRef.current = markerLayer;
      places.forEach((place) => {
        const marker = L.marker([place.lat,place.lng], {
          icon: L.divIcon({
            className: `sakae-marker-shell sakae-marker-${place.id}`,
            html: `<span class="sakae-marker ${place.backup ? "backup" : place.supplemental ? "supplemental" : ""}">${place.label}</span>`,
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
    mapRef.current.setView([place.lat, place.lng], place.supplemental ? 16 : Math.max(mapRef.current.getZoom(), 16), { animate: true });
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
          <h2>Hilton → LOFT → PARCO → Hands → MUJI → おか冨士 → Hilton</h2>
          <p>19:45 離開 MARUEI Galleria／MUJI，約 21:00 離開餐廳，步行約 6–8 分鐘回 Hilton。NORISUKE 只作備選。</p>
          <div className="sakae-directions">
            <a className="button primary" href={fullWalkUrl} target="_blank" rel="noopener noreferrer">Google Maps 開啟完整散策 <span>↗</span></a>
            <a className="button secondary" href={dinnerWalkUrl} target="_blank" rel="noopener noreferrer">開啟晚餐與回飯店路線 <span>↗</span></a>
          </div>
          <div className="sakae-route-legend"><b><i className="blue"/>購物主線</b><b><i className="orange"/>前往晚餐</b><b><i className="green"/>回 Hilton</b></div>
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
          <div className="floor-guide"><b>樓層 Guide</b>{selectedPlace.floors.map((floor) => <span key={floor}>{floor}</span>)}</div>
          <div className="sakae-card-actions">
            <a className="button primary" href={navigationUrl(selectedPlace)} target="_blank" rel="noopener noreferrer">Google Maps 步行導航 <span>↗</span></a>
            <a className="button secondary" href={searchUrl(selectedPlace)} target="_blank" rel="noopener noreferrer">查看店家地圖 <span>↗</span></a>
          </div>
        </article>

        <section className="sakae-timeline">
          <div><span>TIME PLAN</span><h2>完整時間路線</h2></div>
          {["hilton","loft","parco","hands","maruei","okafuji"].map((id, index) => {
            const place = placeById[id as PlaceId];
            return <button key={id} onClick={() => setSelected(place.id)}><i>{String(index+1).padStart(2,"0")}</i><span><b>{place.time}</b><strong>{place.name}</strong><small>{place.walk}</small></span></button>;
          })}
          <button onClick={() => setSelected("hilton")}><i>07</i><span><b>約 21:00</b><strong>步行回 Hilton Nagoya</strong><small>おか冨士起步約 6–8 分</small></span></button>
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
