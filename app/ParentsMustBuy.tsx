"use client";

import { useState } from "react";
import MapLightbox from "./MapLightbox";

const VERIFIED_ON = "2026/08/01";
const JPY_TWD = 0.2076;
const JPY_LIMIT = Math.ceil(209 / JPY_TWD);

const mapSearch = (query: string) =>
  `https://www.google.com/maps/search/?api=1&hl=zh-TW&query=${encodeURIComponent(query)}`;
const walk = (origin: string, destination: string) =>
  `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&travelmode=walking`;

const mainStore = {
  name: "藥 Matsumoto Kiyoshi 榮 Skyle 店｜薬 マツモトキヨシ 栄スカイル店",
  shortName: "Matsumoto Kiyoshi 榮 Skyle 店",
  query: "薬 マツモトキヨシ 栄スカイル店 愛知県名古屋市中区栄3-4-5",
  address: "愛知県名古屋市中区栄3-4-5 栄スカイル B2F",
  hours: "10:00–20:00（8/11 星期二）",
  access: "地下鐵榮站／榮町站，走 Sakaechika 7 號出口；由地下街 C 通道直連 Skyle B2。",
  official: "https://www.matsukiyococokara-online.com/map/?kid=10001492",
};

const backupStore = {
  name: "Cocokara Fine 名古屋榮店｜ココカラファイン 名古屋栄店",
  shortName: "Cocokara Fine 名古屋榮店",
  query: "ココカラファイン 名古屋栄店 愛知県名古屋市中区栄3-17-12",
  address: "愛知県名古屋市中区栄3-17-12",
  hours: "08:00–22:30（8/11 星期二）",
  access: "PARCO 東館步行約 3 分；之後到 Hands 名古屋松坂屋店約 2 分。",
  official: "https://www.matsukiyococokara-online.com/map/?kid=20002220",
};

const mainMap = mapSearch(mainStore.query);
const backupMap = mapSearch(backupStore.query);
const hiltonToMain = walk("ヒルトン名古屋 愛知県名古屋市中区栄1-3-3", mainStore.query);
const mainToNext = walk(mainStore.query, "栄ロフト SAKAE NOVA 愛知県名古屋市中区栄3-4-5");

type ParentProduct = {
  id: "rohto-zi-b" | "repair-one-night-care";
  chinese: string;
  japanese: string;
  brand: string;
  spec: string;
  jan: string;
  image: string;
  alt: string;
  identify: string;
  price: string;
  jpyPrice: number;
  priceDecision: string;
  statusTone: "green" | "neutral";
  stock: string;
  official: string;
  retailer: string;
};

const products: ParentProduct[] = [
  {
    id: "rohto-zi-b",
    chinese: "ROHTO 樂敦 Z! 勁眼藥水",
    japanese: "ロートジーb",
    brand: "ロート製薬｜ロートジー",
    spec: "12mL｜第2類医薬品｜裸眼／硬式隱形眼鏡適用",
    jan: "4987241150175",
    image: "/images/parents-must-buy/rohto-zi-b.webp",
    alt: "ROHTO 樂敦 Z 系列藍色包裝眼藥水，正面有大型白色 Z 驚嘆號",
    identify: "深藍水花外盒、大型白色「Z!」、ROHTO；附件為中文包裝，到店請以日文品名與 JAN 核對日本現行包裝。不要拿 Contact b 或 Pro d。",
    price: "ROHTO 希望小売含稅 ¥605；Matsukiyo 線上含稅 ¥418",
    jpyPrice: 418,
    priceDecision: `低於約 ¥${JPY_LIMIT.toLocaleString()} 可買`,
    statusTone: "green",
    stock: "店舖取貨可選。通路商品頁提供店取功能；尚未選定主店完成即時庫存驗證，到店前仍應再查或現場確認。",
    official: "https://jp.rohto.com/zi/eyedrop-b/",
    retailer: "https://www.matsukiyococokara-online.com/store/catalog/product/view/id/4987241150175",
  },
  {
    id: "repair-one-night-care",
    chinese: "Mentholatum Repair ONE 夜間護唇膏",
    japanese: "メンソレータム リペアワン ナイトケアリップ",
    brand: "ロート製薬｜メンソレータム Repair ONE",
    spec: "8g｜化粧品｜チューブ型リップエッセンス",
    jan: "4987241194827",
    image: "/images/parents-must-buy/repair-one-night-care-lip.webp",
    alt: "Mentholatum Repair ONE Night Care Lip 綠色夜間修護護唇膏",
    identify: "薄荷綠軟管、深紫 Night care lip 標籤、金色飾帶；外卡有「夜の集中浸透保湿」「縦ジワ密封処方」。",
    price: "ROHTO 開放價格；Matsukiyo 線上含稅 ¥770",
    jpyPrice: 770,
    priceDecision: "未設定價格上限；確認品名、8g 與 JAN 再買",
    statusTone: "neutral",
    stock: "連鎖通路有販售，分店庫存需現場確認。Matsukiyo 商品頁目前不支援此品店取，不能據此宣稱主店有貨。",
    official: "https://jp.rohto.com/repairone/night-care/",
    retailer: "https://www.matsukiyococokara-online.com/store/catalog/product/view/id/4987241194827",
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

function ParentProductCard({ product, checked, toggle, onOpen }: { product: ParentProduct; checked: boolean; toggle: () => void; onOpen: () => void }) {
  const twd = Math.round(product.jpyPrice * JPY_TWD);
  return <article className={`parents-product-card ${checked ? "purchased" : ""}`}>
    <ProductThumb product={product} onOpen={onOpen} />
    <div className="parents-product-body">
      <div className="parents-card-kicker"><span>{product.id === "rohto-zi-b" ? "PRICE LIMIT · MUST BUY" : "NIGHT CARE · MUST BUY"}</span><b>8/11 D3 · 16:00–16:20</b></div>
      <h3>{product.chinese}</h3>
      <p className="parents-japanese">{product.japanese}</p>
      {product.id === "rohto-zi-b" && <strong className="parents-price-order">爸媽交代：低於 NT$209 才買</strong>}
      <dl>
        <div><dt>品牌／系列</dt><dd>{product.brand}</dd></div>
        <div><dt>容量／規格</dt><dd>{product.spec}</dd></div>
        <div><dt>JAN Code</dt><dd><code>{product.jan}</code></dd></div>
        <div><dt>包裝辨識</dt><dd>{product.identify}</dd></div>
        <div><dt>日本參考含稅價</dt><dd>{product.price}</dd></div>
        <div><dt>台幣估算</dt><dd>以 Matsukiyo 線上價估算約 NT${twd}（¥1 = NT${JPY_TWD}）</dd></div>
        <div><dt>購買判斷</dt><dd><span className={`price-status ${product.statusTone}`}>{product.priceDecision}</span>{product.id === "rohto-zi-b" && <small>低於爸媽指定價，可買</small>}</dd></div>
        <div><dt>首選店家</dt><dd>{mainStore.shortName}｜{mainStore.hours}</dd></div>
        <div><dt>備用店家</dt><dd>{backupStore.shortName}｜{backupStore.hours}</dd></div>
        <div><dt>安排購買</dt><dd>2026/08/11 Day 3｜16:00–16:20，榮 LOFT 同棟 B2</dd></div>
        <div><dt>庫存狀態</dt><dd>{product.stock}</dd></div>
        <div><dt>最後查證</dt><dd>{VERIFIED_ON}</dd></div>
      </dl>
      {product.id === "rohto-zi-b" && <div className="parents-rate-note"><b>依查證日匯率估算：NT$209 ÷ {JPY_TWD} = 約 ¥1,007</b><span>所以現場標價須低於約 ¥1,007；實際刷卡金額仍依發卡銀行匯率為準。</span></div>}
      <div className="parents-card-actions">
        <SafeLink href={mainMap} tone="primary">Google Maps 導航</SafeLink>
        <SafeLink href={mainStore.official}>店家官方頁面</SafeLink>
        <SafeLink href={product.official}>商品官方頁面</SafeLink>
        <SafeLink href={product.retailer}>通路商品／店取</SafeLink>
      </div>
      <label className={`parents-bought-check ${checked ? "done" : ""}`}>
        <input type="checkbox" checked={checked} onChange={toggle} />
        <span>{checked ? "✓" : ""}</span><b>{checked ? "已買到" : "已買到（點此勾選）"}</b>
      </label>
    </div>
  </article>;
}

export function ParentsMustBuySection({ checked, toggle }: { checked: Record<string, boolean>; toggle: (key: string) => void }) {
  const [lightbox, setLightbox] = useState<ParentProduct | null>(null);
  return <section id="parents-must-buy" className="parents-must-buy" aria-labelledby="parents-must-buy-title">
    <div className="parents-section-head">
      <span>PARENTS' PRIORITY · 2 ITEMS</span>
      <h2 id="parents-must-buy-title">爸媽指定｜一定要買到</h2>
      <p>看到請先確認品名與包裝，眼藥水低於 NT$209 再買。</p>
      <div><b>主選｜{mainStore.shortName}</b><span>{mainStore.address}｜{mainStore.hours}</span><small>{mainStore.access}</small></div>
    </div>
    <div className="parents-product-grid">
      {products.map((product) => <ParentProductCard key={product.id} product={product} checked={!!checked[`parents-buy-${product.id}`]} toggle={() => toggle(`parents-buy-${product.id}`)} onOpen={() => setLightbox(product)} />)}
    </div>
    <section className="parents-store-backup">
      <div><span>BACKUP STORE</span><h3>{backupStore.name}</h3><p>{backupStore.address}｜{backupStore.hours}</p><small>{backupStore.access}</small></div>
      <div><SafeLink href={backupMap}>備用店導航</SafeLink><SafeLink href={backupStore.official}>備用店官方頁</SafeLink></div>
    </section>
    <p className="parents-source-note">資料來源：ROHTO 官方、Matsumoto Kiyoshi／Cocokara Fine 官方商品與店舖頁面、Skyle／Sakaechika 官方、臺灣銀行牌告匯率、Google Maps；最後查證：{VERIFIED_ON}</p>
    <p className="parents-source-note">價格與庫存可能隨時變動。本站未取得分店即時現貨證據，不會把連鎖販售寫成分店有貨。</p>
    {lightbox && <MapLightbox src={lightbox.image} alt={lightbox.alt} title={lightbox.chinese} onClose={() => setLightbox(null)} />}
  </section>;
}
