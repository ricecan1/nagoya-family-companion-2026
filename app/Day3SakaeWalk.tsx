"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Map as LeafletMap, Marker } from "leaflet";

type PlaceId = "hilton" | "parco" | "loft" | "okafuji";
type LandmarkId = "sakae" | "yabacho" | "matsuzakaya" | "sakaechika" | "donki" | "capsule" | "maruei" | "misonoza";
type MapPointId = PlaceId | LandmarkId;
type MapPoint = {
  id: MapPointId;
  label: string;
  name: string;
  lat: number;
  lng: number;
  time: string;
  move: string;
  summary: string;
  address: string;
  routeNumber?: string;
  landmark?: boolean;
};

const routePlaces: MapPoint[] = [
  { id:"hilton",label:"HILTON",name:"名古屋希爾頓｜Hilton Nagoya",lat:35.16755,lng:136.89451,time:"17:30–17:50",move:"辦理入住、放行李；17:50 從飯店門口搭計程車",summary:"晚間正式路線的起點；晚餐後步行或搭計程車返回。",address:"愛知県名古屋市中区栄1-3-3",routeNumber:"1" },
  { id:"parco",label:"PARCO",name:"名古屋 PARCO 東館／Chiikawa Land",lat:35.163556,lng:136.908091,time:"18:10–18:50",move:"Hilton 搭計程車約 10–15 分",summary:"只逛 Chiikawa Land，以角色商品與拍照為主，不安排 PARCO 全館逛街。",address:"愛知県名古屋市中区栄3-29-1 名古屋PARCO 東館3F",routeNumber:"2" },
  { id:"loft",label:"LOFT",name:"榮 Loft｜栄ロフト",lat:35.168528,lng:136.906309,time:"19:05–19:25",move:"PARCO 步行約 10–12 分／約 850 公尺",summary:"重點採買文具、角色商品與生活雜貨；若飯店出發延誤，可縮短停留但不刪除此站。",address:"愛知県名古屋市中区栄3-4-5 SAKAE NOVA 3–6F",routeNumber:"3" },
  { id:"okafuji",label:"OKAFUJI",name:"Okafuji／鰻う おか冨士",lat:35.16726,lng:136.89704,time:"20:00 晚餐",move:"Loft 步行約 15–20 分／約 1 公里；累了可改搭計程車",summary:"20:00 鰻魚三吃；位於御園座 Tower 1F。晚餐後步行約 5 分鐘或搭計程車回 Hilton。",address:"愛知県名古屋市中区栄1-6-15 御園座タワー1F",routeNumber:"4" },
];

const landmarks: MapPoint[] = [
  { id:"sakae",label:"榮站",name:"榮站",lat:35.17064,lng:136.90842,time:"方向地標",move:"不列入 Day 3 路線",summary:"只協助辨認榮區方向。",address:"名古屋市營地下鐵 榮站",landmark:true },
  { id:"yabacho",label:"矢場町站",name:"矢場町站",lat:35.16386,lng:136.90821,time:"方向地標",move:"靠近 PARCO",summary:"只協助辨認 PARCO／松坂屋方向。",address:"名古屋市營地下鐵 矢場町站",landmark:true },
  { id:"matsuzakaya",label:"松坂屋",name:"松坂屋名古屋店",lat:35.16453,lng:136.90734,time:"方向地標",move:"不列入 Day 3 路線",summary:"大型百貨地標，不安排停留。",address:"愛知県名古屋市中区栄3-16-1",landmark:true },
  { id:"sakaechika",label:"榮地下街",name:"Sakaechika／榮地下街",lat:35.16935,lng:136.90645,time:"方向地標",move:"不列入 Day 3 路線",summary:"只協助辨認榮站地下通道，不安排停留。",address:"名古屋市中区栄3丁目",landmark:true },
  { id:"donki",label:"唐吉訶德",name:"唐吉訶德 榮本店",lat:35.17082,lng:136.90663,time:"Day 4 行程",move:"不列入 Day 3 路線",summary:"Day 4 再由導遊帶逛；今晚不前往。",address:"愛知県名古屋市中区錦3-17-15",landmark:true },
  { id:"capsule",label:"扭蛋店",name:"榮區扭蛋店",lat:35.16988,lng:136.9061,time:"Day 4 行程",move:"不列入 Day 3 路線",summary:"Day 4 再由導遊帶逛；今晚不前往。",address:"榮商圈方向地標",landmark:true },
  { id:"maruei",label:"MARUEI",name:"MARUEI Galleria",lat:35.16837,lng:136.905178,time:"方向地標",move:"不列入 Day 3 路線",summary:"大型地標，不安排停留。",address:"愛知県名古屋市中区栄3-3-1",landmark:true },
  { id:"misonoza",label:"御園座",name:"御園座／御園座 Tower",lat:35.16724,lng:136.89704,time:"Okafuji 定位地標",move:"Okafuji 位於 Tower 1F",summary:"只用來辨認餐廳位置。",address:"愛知県名古屋市中区栄1-6-15",landmark:true },
];

const points = [...routePlaces, ...landmarks];
const pointById = Object.fromEntries(points.map((point) => [point.id, point])) as Record<MapPointId, MapPoint>;
const routeIds: PlaceId[] = ["hilton", "parco", "loft", "okafuji"];
const mapQuery = (point: MapPoint) => `${point.name} ${point.address}`;
const searchUrl = (point: MapPoint) => `https://www.google.com/maps/search/?api=1&hl=zh-TW&query=${encodeURIComponent(mapQuery(point))}`;
const fullRouteUrl = `https://www.google.com/maps/dir/?api=1&hl=zh-TW&origin=${encodeURIComponent("Hilton Nagoya")}&destination=${encodeURIComponent("鰻う おか冨士 御園座タワー")}&waypoints=${encodeURIComponent("名古屋PARCO 東館|栄ロフト")}`;

export function SakaeEveningEntry({ onOpen }: { onOpen: (focus?: PlaceId) => void }) {
  return (
    <section className="sakae-entry">
      <div className="sakae-entry-head">
        <span>DAY 3 · EVENING</span>
        <h2>今晚只完成三件事</h2>
        <ol>
          <li>Chiikawa Land</li>
          <li>Loft</li>
          <li>20:00 Okafuji 鰻魚三吃</li>
        </ol>
        <p>Day 4 再由導遊帶逛榮商圈、唐吉訶德與扭蛋店，今晚不重複趕行程。</p>
        <button className="button primary sakae-open" onClick={() => onOpen()}>開啟晚間互動地圖 <b>→</b></button>
      </div>
    </section>
  );
}

export function SakaeWalkOverlay({ focus, onBack }: { focus?: PlaceId; onBack: () => void }) {
  const mapElement = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markersRef = useRef(new Map<MapPointId, Marker>());
  const tileErrors = useRef(0);
  const skipInitialSelection = useRef(!focus);
  const forcedFallback = useRef(typeof window !== "undefined" && new URLSearchParams(window.location.search).get("mapFallback") === "1");
  const [selected, setSelected] = useState<MapPointId>(focus || "hilton");
  const [mapFailed, setMapFailed] = useState(forcedFallback.current);
  const [mapReady, setMapReady] = useState(false);
  const selectedPoint = useMemo(() => pointById[selected], [selected]);

  useEffect(() => {
    let cancelled = false;
    const markerStore = markersRef.current;
    if (forcedFallback.current || !mapElement.current) return;
    import("leaflet").then((L) => {
      if (cancelled || !mapElement.current) return;
      const map = L.map(mapElement.current, {
        zoomControl: true,
        attributionControl: true,
        minZoom: 3,
        maxZoom: 19,
        touchZoom: true,
        dragging: true,
        doubleClickZoom: true,
        scrollWheelZoom: true,
        boxZoom: false,
      });
      mapRef.current = map;
      const routeBounds = L.latLngBounds(routeIds.map((id) => [pointById[id].lat, pointById[id].lng] as [number,number]));
      map.fitBounds(routeBounds.pad(0.13), { animate: false });
      const tileLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "© OpenStreetMap contributors",
      });
      tileLayer.on("tileerror", () => {
        tileErrors.current += 1;
        if (tileErrors.current >= 4) setMapFailed(true);
      });
      tileLayer.addTo(map);
      L.polyline(["hilton","parco"].map((id) => [pointById[id as PlaceId].lat,pointById[id as PlaceId].lng]), { color:"#365f7d",weight:7,opacity:.93,dashArray:"12 8" }).addTo(map);
      L.polyline(["parco","loft","okafuji"].map((id) => [pointById[id as PlaceId].lat,pointById[id as PlaceId].lng]), { color:"#d67a2f",weight:7,opacity:.95 }).addTo(map);
      L.polyline(["okafuji","hilton"].map((id) => [pointById[id as PlaceId].lat,pointById[id as PlaceId].lng]), { color:"#2f7757",weight:6,opacity:.92,dashArray:"10 8" }).addTo(map);
      const markerLayer = L.layerGroup().addTo(map);
      points.forEach((point) => {
        const marker = L.marker([point.lat,point.lng], {
          icon: L.divIcon({
            className: `sakae-marker-shell sakae-marker-${point.id}`,
            html: `<span class="sakae-marker ${point.landmark ? "supplemental" : ""}">${point.routeNumber ? `<b>${point.routeNumber}</b>` : ""}${point.label}</span>`,
            iconSize: undefined,
            iconAnchor: [0, 18],
          }),
          title: point.name,
          keyboard: true,
          zIndexOffset: point.landmark ? 0 : 1000,
        });
        marker.on("click", () => setSelected(point.id));
        marker.addTo(markerLayer);
        markerStore.set(point.id, marker);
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
    if (!mapReady || !mapRef.current) return;
    if (skipInitialSelection.current) {
      skipInitialSelection.current = false;
      return;
    }
    const point = pointById[selected];
    mapRef.current.panTo([point.lat, point.lng], { animate: true });
  }, [mapReady, selected]);

  return (
    <section className="sakae-walk" aria-label="Day 3 晚間互動地圖">
      <header className="sakae-walk-header">
        <button className="sakae-back" onClick={onBack}>‹ <span>返回 Day 3</span></button>
        <div><span>DAY 3 · EVENING MAP</span><h1>Chiikawa Land・Loft・Okafuji</h1></div>
      </header>
      <div className="sakae-walk-body">
        <section className="sakae-route-summary">
          <span>4 個正式停靠點 · 20:00 已預約</span>
          <h2>Hilton → PARCO／Chiikawa Land → Loft → Okafuji</h2>
          <p>計程車約 2.2 公里＋步行約 1.85 公里；晚餐後 Okafuji → Hilton 約 350 公尺，可步行或搭計程車。只計算四個正式停靠點，淡色地標不列入站數、時間與總里程。</p>
          <div className="sakae-directions">
            <a className="button primary" href={fullRouteUrl} target="_blank" rel="noopener noreferrer">Google Maps 開啟四站路線 <span>↗</span></a>
          </div>
          <div className="sakae-route-legend"><b><i className="blue"/>計程車</b><b><i className="orange"/>正式步行路線</b><b><i className="green"/>回 Hilton</b><b><i className="gray"/>方向地標</b></div>
        </section>

        {mapFailed && <div className="sakae-map-warning"><b>地圖底圖目前無法載入</b><p>四站時間與 Google Maps 外部路線仍可正常使用。</p></div>}
        <div className={`sakae-map-wrap ${mapFailed?"failed":""}`}>
          <div ref={mapElement} className="sakae-map" aria-label="可雙指縮放、單指拖曳與點擊標記的 Day 3 晚間地圖"/>
        </div>

        <article className={`sakae-selected-card ${selectedPoint.landmark?"landmark":""}`}>
          <div className="sakae-card-head"><span>{selectedPoint.routeNumber || "地標"}</span><div><small>{selectedPoint.time}</small><h2>{selectedPoint.name}</h2><p>{selectedPoint.move}</p></div></div>
          <p>{selectedPoint.summary}</p>
          <p className="sakae-card-address"><b>位置：</b><a href={searchUrl(selectedPoint)} target="_blank" rel="noopener noreferrer">{selectedPoint.address} <span>↗</span></a></p>
        </article>

        <section className="sakae-timeline">
          <div><span>TIME ONLY</span><h2>今晚時間軸</h2></div>
          {routePlaces.map((place) => (
            <button key={place.id} onClick={() => setSelected(place.id)}><i>{place.routeNumber}</i><span><b>{place.time}</b><strong>{place.name}</strong><small>{place.move}</small></span></button>
          ))}
          <div className="sakae-delay-note"><b>若飯店延誤</b><p>縮短 Loft 停留；最低限度仍保留 Chiikawa Land、Loft 短停留與 20:00 Okafuji。</p></div>
        </section>
        <button className="button secondary sakae-bottom-back" onClick={onBack}>‹ 返回 Day 3</button>
      </div>
    </section>
  );
}

export type { PlaceId };
