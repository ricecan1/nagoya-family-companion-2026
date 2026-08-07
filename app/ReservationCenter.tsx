"use client";

import { useEffect, useMemo, useState } from "react";

type ReservationStatus = "unopened" | "pending" | "completed" | "not-needed" | "unavailable";

type CalendarEvent = {
  title: string;
  localStart: string;
  localEnd: string;
  utcStart: string;
  utcEnd: string;
  timeZone: "Asia/Taipei" | "Asia/Tokyo";
  timeZoneLabel: "台灣時間" | "日本時間";
  displayTime: string;
  description: string;
  location: string;
  alarmMinutes: number;
};

type ReservationItem = {
  id: string;
  day: string;
  date: string;
  title: string;
  location: string;
  typeLabel: string;
  actionTime: string;
  instruction: string;
  alert?: string;
  checkedOn?: string;
  defaultStatus: ReservationStatus;
  priority: number;
  actionSort: number;
  calendar: CalendarEvent;
  officialLinks: { href: string; label: string; primary?: boolean }[];
  details?: { label: string; value: string }[];
  children?: { title: string; text: string }[];
};

const STATUS_STORAGE_KEY = "nagoya-reservation-status-v2";

const statusMeta: Record<ReservationStatus, { label: string; icon: string }> = {
  unopened: { label: "尚未開放", icon: "◷" },
  pending: { label: "待處理", icon: "!" },
  completed: { label: "已完成", icon: "✓" },
  "not-needed": { label: "不需預約", icon: "○" },
  unavailable: { label: "已額滿／未取得", icon: "×" },
};

const reservationItems: ReservationItem[] = [
  {
    id: "chiikawaland-nagoya",
    day: "Day 3",
    date: "2026/08/11（二）",
    title: "PARCO Chiikawaland 入店整理券",
    location: "名古屋 PARCO 東館 3F｜ちいかわらんど",
    typeLabel: "事前入店預約／整理券",
    actionTime: "2026/08/07 20:00｜台灣時間｜再次確認公告",
    instruction: "名古屋 PARCO 的 Chiikawaland 在混雜期間可能實施事前入店預約。出發前需再次確認 8/11 是否為預約制；如已開放，請由官方頁面申請。",
    alert: "截至 2026/08/05，官方尚未公布 8/11 為預約制；目前不可視為一定需要整理券。",
    checkedOn: "官方頁面查核：2026/08/05",
    defaultStatus: "unopened",
    priority: 1,
    actionSort: Date.parse("2026-08-07T20:00:00+08:00"),
    calendar: {
      title: "確認 Chiikawaland 8/11 入店整理券",
      localStart: "20260807T200000",
      localEnd: "20260807T201500",
      utcStart: "20260807T120000Z",
      utcEnd: "20260807T121500Z",
      timeZone: "Asia/Taipei",
      timeZoneLabel: "台灣時間",
      displayTime: "2026/08/07 20:00（台灣時間）",
      description: "再次確認名古屋 PARCO Chiikawaland 8/11 是否已公布事前入店預約；如已開放，由官方頁面申請。官方預約網址：https://chiikawa-info.jp/chiikawaland/nagoya/",
      location: "台灣｜線上確認",
      alarmMinutes: 10,
    },
    officialLinks: [
      { href: "https://chiikawa-info.jp/chiikawaland/nagoya/", label: "確認／申請整理券（官方網站）", primary: true },
      { href: "https://nagoya.parco.jp/shop/detail/?cd=028146", label: "查看 PARCO 店舖資訊（官方網站）" },
    ],
    details: [
      { label: "既有行程", value: "8/11 18:10–18:50｜不可改動" },
      { label: "處理方式", value: "先查官方公告；只有開放時才線上申請" },
    ],
  },
  {
    id: "legoland-workshop",
    day: "Day 4",
    date: "2026/08/12（三）",
    title: "LEGOLAND Workshop 當日預約",
    location: "LEGOLAND Japan",
    typeLabel: "當日線上預約",
    actionTime: "2026/08/12 07:55｜日本時間｜08:00 開放",
    instruction: "LEGOLAND Workshop 採完全網路預約制，入園當日上午 8:00 開放預約。需由代表人填寫 Email，依實際參加人數預約。前一晚 22:00 後先看官方公布的 8/12 場次。",
    alert: "既有 09:00–15:00 主線中的 Splash Battle（水花大戰）官方未要求預約，因此不另新增卡片。",
    checkedOn: "官方頁面查核：2026/08/05",
    defaultStatus: "pending",
    priority: 3,
    actionSort: Date.parse("2026-08-12T07:55:00+09:00"),
    calendar: {
      title: "預約 LEGOLAND Workshop",
      localStart: "20260812T075500",
      localEnd: "20260812T081500",
      utcStart: "20260811T225500Z",
      utcEnd: "20260811T231500Z",
      timeZone: "Asia/Tokyo",
      timeZoneLabel: "日本時間",
      displayTime: "2026/08/12 07:55（日本時間）",
      description: "08:00 官方網站開放當日 Workshop 預約，先確認想參加的場次與人數。官方 Workshop 頁面：https://www.legoland.jp/resort-guide/legoland/workshop/",
      location: "日本｜LEGOLAND Japan 線上預約",
      alarmMinutes: 0,
    },
    officialLinks: [
      { href: "https://www.legoland.jp/resort-guide/legoland/workshop/", label: "預約 Workshop（官方網站）", primary: true },
      { href: "https://www.legoland.jp/resort-guide/legoland/workshop/", label: "查看 Workshop 一覽（官方網站）" },
    ],
    details: [
      { label: "開放時間", value: "當日 08:00｜日本時間" },
      { label: "預約資料", value: "代表人 Email＋實際參加人數" },
    ],
    children: [
      { title: "8/12 可確認的限定 Workshop", text: "Character Workshop・Summer Building 於 8/11–8/13 舉行；與一般 Workshop 一起在本卡處理，不重複建卡。" },
      { title: "其他夏季活動查核", text: "Water Maze II、Splash Pad 雖為 08:00 當日預約制，但不在目前既有 Day 4 路線，因此不加入預約清單。" },
    ],
  },
  {
    id: "science-cold-lab",
    day: "Day 4",
    date: "2026/08/12（三）",
    title: "名古屋市科學館｜極寒實驗室整理券",
    location: "名古屋市科學館｜理工館 5F 極寒實驗室旁",
    typeLabel: "現場領取整理券",
    actionTime: "抵達後立即｜日本時間｜15:00 最後一輪已開始發券",
    instruction: "極寒實驗室採現場整理券制，不是線上預約。整理券在極寒實驗室旁依指定時間先到先得發放。每人需領取一張，代表者不能一次代領全家份數。",
    alert: "8/12 是暑假期間的平日。官方最新頁面列開館時、13:00、15:00 發券；原行程 15:00 才離開 LEGOLAND，抵達時最後一輪可能已開始或額滿，請全家直接前往 5F。",
    checkedOn: "官方網頁查核：2026/08/05（未沿用舊年度 PDF）",
    defaultStatus: "pending",
    priority: 4,
    actionSort: Date.parse("2026-08-12T15:00:00+09:00"),
    calendar: {
      title: "抵達科學館後先領極寒實驗室整理券",
      localStart: "20260812T150000",
      localEnd: "20260812T151500",
      utcStart: "20260812T060000Z",
      utcEnd: "20260812T061500Z",
      timeZone: "Asia/Tokyo",
      timeZoneLabel: "日本時間",
      displayTime: "2026/08/12 15:00（日本時間；沿用既有 LEGOLAND 集合離園節點）",
      description: "原行程未列科學館確切抵達時刻，因此不推算車程；於既有 15:00 LEGOLAND 集合離園節點提醒。抵達後全家先到理工館 5F 極寒實驗室旁領券。每人需親自領一張，先到先得。官方時刻表：https://www.ncsm.city.nagoya.jp/visit/visitors_guide/schedule.html",
      location: "名古屋市科學館｜理工館 5F 極寒實驗室旁",
      alarmMinutes: 10,
    },
    officialLinks: [
      { href: "https://www.ncsm.city.nagoya.jp/visit/visitors_guide/schedule.html", label: "查看官方整理券時段（官方網站）", primary: true },
      { href: "https://www.ncsm.city.nagoya.jp/visit/exhibition_guide/largeexhibition.html", label: "查看大型展示說明（官方網站）" },
    ],
    details: [
      { label: "當日屬性", value: "平日＋學校暑假期間" },
      { label: "當日發券", value: "開館時／13:00／15:00｜先到先得" },
      { label: "最後可爭取", value: "15:00 發 15:30／16:00／16:30 場次" },
      { label: "原行程基準", value: "15:00 LEGOLAND 集合離園；科學館抵達時刻依團體" },
    ],
  },
  {
    id: "penguin",
    day: "Day 5",
    date: "2026/08/13（四）",
    title: "企鵝拍照",
    location: "南知多 Beachland｜企鵝區",
    typeLabel: "已訂位／現場報到",
    actionTime: "2026/08/13 13:35｜日本時間｜提早抵達",
    instruction: "既有預約為 13:50。13:30 入園後直接前往企鵝區，建議 13:35 前抵達活動區。完成現場活動後，再由使用者將狀態切換為已完成。",
    defaultStatus: "pending",
    priority: 4,
    actionSort: Date.parse("2026-08-13T13:35:00+09:00"),
    calendar: {
      title: "Day 5 企鵝拍照",
      localStart: "20260813T135000",
      localEnd: "20260813T141000",
      utcStart: "20260813T045000Z",
      utcEnd: "20260813T051000Z",
      timeZone: "Asia/Tokyo",
      timeZoneLabel: "日本時間",
      displayTime: "2026/08/13 13:50（日本時間）",
      description: "企鵝拍照已訂位；13:35 前抵達活動區。官方網站：https://beachland.jp/",
      location: "南知多 Beachland｜企鵝區",
      alarmMinutes: 15,
    },
    officialLinks: [{ href: "https://beachland.jp/", label: "開啟 Beachland 官方網站", primary: true }],
    details: [{ label: "既有訂位", value: "13:50｜¥1,000／組" }],
  },
  {
    id: "dolphin",
    day: "Day 5",
    date: "2026/08/13（四）",
    title: "摸海豚",
    location: "南知多 Beachland｜海豚互動區",
    typeLabel: "已訂位／現場報到",
    actionTime: "2026/08/13 14:05｜日本時間｜企鵝活動後移動",
    instruction: "既有預約為 14:15。企鵝拍照後直接前往海豚互動區，不先逛商店。完成現場活動後，再由使用者將狀態切換為已完成。",
    defaultStatus: "pending",
    priority: 4,
    actionSort: Date.parse("2026-08-13T14:05:00+09:00"),
    calendar: {
      title: "Day 5 摸海豚",
      localStart: "20260813T141500",
      localEnd: "20260813T144000",
      utcStart: "20260813T051500Z",
      utcEnd: "20260813T054000Z",
      timeZone: "Asia/Tokyo",
      timeZoneLabel: "日本時間",
      displayTime: "2026/08/13 14:15（日本時間）",
      description: "摸海豚已訂位；企鵝拍照後直接移動，不先逛商店。官方網站：https://beachland.jp/",
      location: "南知多 Beachland｜海豚互動區",
      alarmMinutes: 10,
    },
    officialLinks: [{ href: "https://beachland.jp/", label: "開啟 Beachland 官方網站", primary: true }],
    details: [{ label: "既有訂位", value: "14:15｜¥500／人" }],
  },
];

function googleCalendarUrl(item: ReservationItem) {
  const event = item.calendar;
  const query = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${event.utcStart}/${event.utcEnd}`,
    ctz: event.timeZone,
    details: `${event.description}\n\n顯示時區：${event.timeZoneLabel}`,
    location: event.location,
  });
  return `https://calendar.google.com/calendar/render?${query.toString()}`;
}

function escapeIcsText(value: string) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function foldIcsLine(line: string) {
  const encoder = new TextEncoder();
  const folded: string[] = [];
  let current = "";
  let bytes = 0;

  for (const character of line) {
    const characterBytes = encoder.encode(character).length;
    if (bytes + characterBytes > 75 && current) {
      folded.push(current);
      current = ` ${character}`;
      bytes = 1 + characterBytes;
    } else {
      current += character;
      bytes += characterBytes;
    }
  }
  folded.push(current);
  return folded.join("\r\n");
}

function timeZoneLines(timeZone: CalendarEvent["timeZone"]) {
  const isTokyo = timeZone === "Asia/Tokyo";
  const offset = isTokyo ? "+0900" : "+0800";
  const name = isTokyo ? "JST" : "CST";
  return [
    "BEGIN:VTIMEZONE",
    `TZID:${timeZone}`,
    `X-LIC-LOCATION:${timeZone}`,
    "BEGIN:STANDARD",
    `TZOFFSETFROM:${offset}`,
    `TZOFFSETTO:${offset}`,
    `TZNAME:${name}`,
    "DTSTART:19700101T000000",
    "END:STANDARD",
    "END:VTIMEZONE",
  ];
}

function createIcs(item: ReservationItem) {
  const event = item.calendar;
  const officialUrl = item.officialLinks[0]?.href;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "PRODID:-//Nagoya Family Companion 2026//Reservation Center//ZH-TW",
    `X-WR-CALNAME:${escapeIcsText(event.title)}`,
    `X-WR-TIMEZONE:${event.timeZone}`,
    ...timeZoneLines(event.timeZone),
    "BEGIN:VEVENT",
    `UID:${item.id}-2026@nagoya-family-companion`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z")}`,
    `DTSTART;TZID=${event.timeZone}:${event.localStart}`,
    `DTEND;TZID=${event.timeZone}:${event.localEnd}`,
    `SUMMARY:${escapeIcsText(event.title)}`,
    `DESCRIPTION:${escapeIcsText(`${event.description}\n顯示時區：${event.timeZoneLabel}`)}`,
    `LOCATION:${escapeIcsText(event.location)}`,
    ...(officialUrl ? [`URL:${officialUrl}`] : []),
    "BEGIN:VALARM",
    `TRIGGER:${event.alarmMinutes === 0 ? "PT0M" : `-PT${event.alarmMinutes}M`}`,
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcsText(event.title)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `${lines.map(foldIcsLine).join("\r\n")}\r\n`;
}

function downloadAppleCalendar(item: ReservationItem) {
  const blob = new Blob([createIcs(item)], { type: "text/calendar;charset=utf-8" });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = `${item.id}.ics`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

function OfficialLink({ href, label, primary = false }: { href: string; label: string; primary?: boolean }) {
  return <a className={`button ${primary ? "primary" : "secondary"}`} href={href} target="_blank" rel="noopener noreferrer">{label}<span>↗</span></a>;
}

function BookingBody({ item }: { item: ReservationItem }) {
  return <div className="booking-card-body">
    <p className="booking-instruction">{item.instruction}</p>
    {item.alert && <strong className="booking-alert">{item.alert}</strong>}
    <dl className="booking-facts">
      <div><dt>日期／Day</dt><dd>{item.date}｜{item.day}</dd></div>
      <div><dt>地點</dt><dd>{item.location}</dd></div>
      <div><dt>處理時間</dt><dd>{item.actionTime}</dd></div>
      <div><dt>加入行事曆</dt><dd>{item.calendar.displayTime}</dd></div>
      {item.details?.map(detail => <div key={detail.label}><dt>{detail.label}</dt><dd>{detail.value}</dd></div>)}
    </dl>
    {item.children && <div className="booking-subitems">{item.children.map(child => <section key={child.title}><b>{child.title}</b><p>{child.text}</p></section>)}</div>}
    <section className="booking-calendar" aria-label={`${item.title} 加入行事曆`}>
      <div><b>加入行事曆</b><small>事件時間已標示{item.calendar.timeZoneLabel}</small></div>
      <div className="booking-calendar-actions">
        <button type="button" className="button primary" onClick={() => downloadAppleCalendar(item)}>Apple Calendar（.ics）<span>↓</span></button>
        <a className="button secondary" href={googleCalendarUrl(item)} target="_blank" rel="noopener noreferrer">Google Calendar<span>↗</span></a>
      </div>
    </section>
    <div className="booking-official-links">{item.officialLinks.map(link => <OfficialLink key={`${item.id}-${link.label}`} {...link} />)}</div>
    {item.checkedOn && <small className="booking-checked">{item.checkedOn}</small>}
  </div>;
}

function ReservationCard({ item, status, onStatus }: { item: ReservationItem; status: ReservationStatus; onStatus: (status: ReservationStatus) => void }) {
  const [statusOpen, setStatusOpen] = useState(false);
  const meta = statusMeta[status];
  const body = <BookingBody item={item} />;
  return <article className={`booking-card status-${status}`} data-booking-id={item.id}>
    <header className="booking-card-head">
      <div className="booking-day"><b>{item.day}</b><span>{item.date.slice(5, 10)}</span></div>
      <div className="booking-title"><span className="booking-type">{item.typeLabel}</span><h3>{item.title}</h3><small>{item.location}</small></div>
      <div className="booking-status-wrap">
        <button type="button" className={`booking-status status-${status}`} aria-expanded={statusOpen} onClick={() => setStatusOpen(open => !open)}><span>{meta.icon}</span>{meta.label}<i>⌄</i></button>
        {statusOpen && <div className="booking-status-menu" role="menu" aria-label={`${item.title} 狀態`}>
          {(Object.keys(statusMeta) as ReservationStatus[]).map(value => <button type="button" role="menuitem" className={value === status ? "active" : ""} key={value} onClick={() => { onStatus(value); setStatusOpen(false); }}><span>{statusMeta[value].icon}</span>{statusMeta[value].label}</button>)}
        </div>}
      </div>
    </header>
    <div className="booking-action-time"><span>下一個處理時間</span><b>{item.actionTime}</b></div>
    {status === "completed" ? <details className="booking-completed"><summary>此項已完成｜展開查看行事曆與官方連結</summary>{body}</details> : body}
  </article>;
}

export default function ReservationCenter({ onOpenFlights }: { onOpenFlights: () => void }) {
  const defaults = useMemo(() => Object.fromEntries(reservationItems.map(item => [item.id, item.defaultStatus])) as Record<string, ReservationStatus>, []);
  const [statuses, setStatuses] = useState<Record<string, ReservationStatus>>(defaults);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STATUS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Record<string, unknown>;
        const valid = Object.fromEntries(Object.entries(parsed).filter(([, value]) => typeof value === "string" && value in statusMeta)) as Record<string, ReservationStatus>;
        setStatuses(current => ({ ...current, ...valid }));
      }
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem(STATUS_STORAGE_KEY, JSON.stringify(statuses)); } catch {}
  }, [hydrated, statuses]);

  const sortedItems = useMemo(() => [...reservationItems].sort((a, b) => {
    const aDone = statuses[a.id] === "completed" ? 1 : 0;
    const bDone = statuses[b.id] === "completed" ? 1 : 0;
    if (aDone !== bDone) return aDone - bDone;
    if (a.priority !== b.priority) return a.priority - b.priority;
    return a.actionSort - b.actionSort;
  }), [statuses]);

  return <section className="view pad-top reservation-center-v2 readable-tab">
    <div className="booking-page-head"><span>RESERVATION CENTER</span><h2>預約、當日登記與現場整理券</h2><p>依下一個需要採取行動的時間排序。狀態由你自行切換並保留在這支手機；「已完成」不會預先寫死。</p></div>
    <section className="reservation-flights"><div><span>航班提醒 · 無須另行預約</span><h3>JX838 8/9 14:55 ／ JX839 8/13 19:55</h3><p>航班狀態尚未開放；出發當日由 Flight Center 開啟指定航班查詢。</p></div><button className="button primary" onClick={onOpenFlights}>前往航班中心 <span>→</span></button></section>
    <div className="booking-timezone-key"><b>時區規則</b><span>台灣搶預約：台灣時間</span><span>日本當日處理：日本時間</span></div>
    <div className="booking-list">{sortedItems.map(item => <ReservationCard key={item.id} item={item} status={statuses[item.id] ?? item.defaultStatus} onStatus={status => setStatuses(current => ({ ...current, [item.id]: status }))} />)}</div>
    <section className="no-booking"><b>無須預約／無須購買 Pass</b><p>航班已按團體訂位資料顯示；鈴鹿一般遊樂設施、甲賀忍者修行、伊賀博物館個人參觀、LEGOLAND 既有主線的一般設施、Outlet／AEON 購物、Beachland 一般展區。</p><small>LEGOLAND 的 Water Maze II 與 Splash Pad 雖另有當日預約規則，但不在既有路線內，因此沒有加入卡片。</small></section>
  </section>;
}
