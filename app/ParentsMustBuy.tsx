"use client";

import { useState } from "react";
import MapLightbox from "./MapLightbox";

const mapSearch = (query: string) =>
  `https://www.google.com/maps/search/?api=1&hl=zh-TW&query=${encodeURIComponent(query)}`;
const walk = (origin: string, destination: string) =>
  `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&travelmode=walking`;

const mainStore = {
  shortName: "Matsumoto Kiyoshi 榮 Skyle 店",
  query: "薬 マツモトキヨシ 栄スカイル店 愛知県名古屋市中区栄3-4-5",
  address: "愛知県名古屋市中区栄3-4-5 栄スカイル B2F",
  hours: "10:00–20:00（8/11 星期二）",
  access: "地下鐵榮站／榮町站，走 Sakaechika 7 號出口；由地下街 C 通道直連 Skyle B2。",
};

const backupStore = {
  shortName: "Cocokara Fine 名古屋榮店",
  query: "ココカラファイン 名古屋栄店 愛知県名古屋市中区栄3-17-12",
  hours: "08:00–22:30（8/11 星期二）",
};

const mainMap = mapSearch(mainStore.query);
const backupMap = mapSearch(backupStore.query);
const hiltonToMain = walk("ヒルトン名古屋 愛知県名古屋市中区栄1-3-3", mainStore.query);
const mainToNext = walk(mainStore.query, "栄ロフト SAKAE NOVA 愛知県名古屋市中区栄3-4-5");

type ParentProduct = {
  id: "rohto-zi-b" | "repair-one-night-care";
  chinese: string;
  japanese: string;
  image: string;
  alt: string;
};

const products: ParentProduct[] = [
  {
    id: "rohto-zi-b",
    chinese: "ROHTO 樂敦 Z! 勁眼藥水",
    japanese: "ロートジーb",
    image: "/images/parents-must-buy/rohto-zi-b.webp",
    alt: "ROHTO 樂敦 Z 系列藍色包裝眼藥水，正面有大型白色 Z 驚嘆號",
  },
  {
    id: "repair-one-night-care",
    chinese: "Mentholatum Repair ONE 夜間護唇膏",
    japanese: "メンソレータム リペアワン ナイトケアリップ",
    image: "/images/parents-must-buy/repair-one-night-care-lip.webp",
    alt: "Mentholatum Repair ONE Night Care Lip 綠色夜間修護護唇膏",
  },
];

function SafeLink({ href, children, tone = "secondary" }: { href: string; children: React.ReactNode; tone?: "primary" | "secondary" }) {
  return <a className={`button ${tone}`} href={href} target="_blank" rel="noopener noreferrer">{children}<span>↗</span></a>;
}

function ProductThumb({ product, onOpen }: { product: ParentProduct; onOpen: () => void }) {
  return <button className="parents-product-thumb" onClick={onOpen} aria-label={`放大查看${product.chinese}附件照片`}>
    <img src={product.image} alt={product.alt} loading="lazy" />
    <span>點一下放大</span>
  </button>;
}

export function ParentsMustBuyItineraryCard({ onOpenList }: { onOpenList: () => void }) {
  const [lightbox, setLightbox] = useState<ParentProduct | null>(null);
  return <section className="parents-itinerary-card" aria-labelledby="parents-itinerary-title">
    <div className="parents-itinerary-head">
      <span>DAY 3 · SAKAE · 必買</span>
      <h2 id="parents-itinerary-title">爸媽交代｜藥妝必買</h2>
      <p><b>16:00–16:20</b>，直接併入榮 LOFT 15:55–17:10 的自由購物時段。</p>
    </div>
    <div className="parents-store-route">
      <div><small>上一站</small><b>Hilton Nagoya</b><span>步行約 20–25 分</span></div>
      <i>→</i>
      <div className="main"><small>主選店</small><b>{mainStore.shortName}</b><span>同棟 B2，買完搭電梯回 LOFT 3–6F 約 1–2 分</span></div>
    </div>
    <div className="parents-store-facts">
      <p><b>方向</b>{mainStore.access}</p>
      <p><b>營業</b>{mainStore.hours}</p>
      <p><b>地址</b>{mainStore.address}</p>
      <p><b>可信度</b><span className="stock-pill">連鎖通路有販售，分店庫存需現場確認</span></p>
    </div>
    <div className="parents-itinerary-products">
      {products.map((product) => <article key={product.id}>
        <ProductThumb product={product} onOpen={() => setLightbox(product)} />
        <div><span>{product.id === "rohto-zi-b" ? "眼藥水" : "夜間護唇"}</span><b>{product.japanese}</b><small>{product.id === "rohto-zi-b" ? "深藍外盒＋大型白色 Z!" : "薄荷綠軟管＋深紫 Night care lip"}</small></div>
      </article>)}
    </div>
    <div className="parents-backup"><b>主店缺貨備案</b><p>{backupStore.shortName}｜PARCO 東館步行約 3 分、至 Hands 約 2 分｜{backupStore.hours}</p><small>連鎖通路有販售，分店庫存需現場確認。</small></div>
    <strong className="parents-show-photo">到店請直接出示商品照片或日文名稱</strong>
    <div className="parents-route-actions">
      <SafeLink href={mainMap} tone="primary">主店開啟導航</SafeLink>
      <SafeLink href={backupMap}>備用店導航</SafeLink>
      <SafeLink href={hiltonToMain}>Hilton → 主店</SafeLink>
      <SafeLink href={mainToNext}>主店 → 榮 LOFT</SafeLink>
      <button className="button secondary" onClick={onOpenList}>查看必買清單 <span>→</span></button>
    </div>
    {lightbox && <MapLightbox src={lightbox.image} alt={lightbox.alt} title={lightbox.chinese} onClose={() => setLightbox(null)} />}
  </section>;
}
