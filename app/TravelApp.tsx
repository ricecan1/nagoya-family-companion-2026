"use client";

import { useEffect, useMemo, useState } from "react";

type Stop = { name: string; meta: string; image: string; rating: string; child: string; family: string; queue: string; detail: string; map?: string; official?: string; fixed?: boolean };
type Day = { id: number; date: string; title: string; area: string; hero: string; next: string; meeting: string; highlights: string[]; buy: string; eat: string; spend: string; route: string[]; stops: Stop[]; shopping: [number,string][]; dining: {name:string; note:string}[]; notes: string[]; maps: {name:string; url:string}[]; official?: string; officialMaps?: {name:string; url:string; note:string}[]; checklist: string[] };

const gm = (q: string) => `https://www.google.com/maps/search/?api=1&hl=zh-TW&query=${encodeURIComponent(q)}`;

const days: Day[] = [
  { id:1,date:"8/9 SUN",title:"名古屋中部國際機→機場飯店~機場便利商店自由購買晚餐",area:"中部國際機場 → Comfort Hotel",hero:"/images/day1/comfort_exterior.jpg",next:"抵達後跟緊領隊集合",meeting:"依領隊公告",highlights:["完成入境與取行李","買好 D2 水與補給","回飯店整理明日小包"],buy:"水、早餐後備與 D2 隨身補給",eat:"機場快速非牛餐／便利商店",spend:"約 ¥1,000–2,000／人",route:["中部國際機場入境・取行李","團體集合","機場飯店入住","機場便利商店自由購買晚餐","整理 D2 小包"],
    stops:[
      {name:"中部國際機場 T1｜中部国際空港 第1ターミナル",meta:"45–75 分鐘",image:"/images/day1/comfort_access_map.jpg",rating:"★★★★★",child:"適合",family:"適合",queue:"依入境人流",detail:"先完成入境、行李與團體集合。不要在未確認集合時間前分散購物。",map:gm("中部國際機場 第一航廈 中部国際空港 第1ターミナル")},
      {name:"Comfort Hotel 中部國際機場｜コンフォートホテル中部国際空港",meta:"入住後 20–30 分鐘整理",image:"/images/day1/comfort_exterior.jpg",rating:"★★★★",child:"適合",family:"適合",queue:"不需排隊",detail:"隔日早餐 06:00 起。先把 D2 水、帽子、防曬與行動電源裝進小包。",map:gm("Comfort Hotel 中部國際機場 コンフォートホテル中部国際空港")}
    ],shopping:[[5,"D2 飲水與隨身補給"],[4,"機場限定小點心"],[3,"臨時缺少的旅行用品"]],dining:[{name:"機場快速非牛餐",note:"最適合 D1；不需預約，以不耽誤集合為原則。"},{name:"Lawson／FamilyMart",note:"晚到最穩定；先生可自行確認成分，避開牛肉便當。"}],notes:["餐廳是否來得及，以實際抵達及集合時間為準。","20:45 後建議分工或直接便利商店。"],maps:[{name:"中部國際機場 T1｜中部国際空港 第1ターミナル",url:gm("中部國際機場 第一航廈 中部国際空港 第1ターミナル")},{name:"Comfort Hotel｜コンフォートホテル中部国際空港",url:gm("Comfort Hotel 中部國際機場 コンフォートホテル中部国際空港")},{name:"Lawson｜ローソン 中部国際空港店",url:gm("Lawson ローソン 中部国際空港 第1ターミナル")},{name:"FamilyMart｜ファミリーマート セントレア店",url:gm("FamilyMart ファミリーマート セントレア アクセスプラザ")}],checklist:["跟領隊確認集合點","買水與 D2 補給","充好手機與行動電源","準備 D2 小包"] },
  { id:2,date:"8/10 MON",title:"晨喚 / 鈴鹿賽車場樂園(一日票通行證) / 永旺夢樂城鈴鹿",area:"鈴鹿賽車場樂園 → 永旺夢樂城鈴鹿 → Suzuka Hotel",hero:"/images/suzuka/circuit_challenger.jpg",next:"Circuit Challenger 若已預約，提前 20 分鐘報到",meeting:"遊覽車集合前 20 分鐘回程",highlights:["Dream R 女兒駕駛","Circuit Challenger 全家體驗","AEON 五店精準購物"],buy:"合力他命 EX、百草丸、扭蛋",eat:"園內快速餐／AEON 順路非牛餐",spend:"Challenger 2 車 ¥4,000＋購物",route:["鈴鹿賽車場樂園","Dream R → 操作型設施","Circuit Challenger 預約","快速午餐／室內備案","永旺夢樂城鈴鹿","Suzuka Circuit Hotel"],
    stops:[
      {name:"Dream R｜夢想卡丁-R",meta:"約 15 分鐘＋排隊",image:"/images/suzuka/dream_r.jpg",rating:"★★★★★",child:"126cm 可依現場規定",family:"輪流體驗",queue:"值得，最多約 45 分鐘",detail:"開園優先。讓喜歡開車的女兒先完成核心體驗；若會影響 Challenger 預約就立即離開。",map:gm("鈴鹿賽車場樂園 鈴鹿サーキットパーク")},
      {name:"Acro Bike／Moto Fighter",meta:"二選一 15–25 分鐘",image:"/images/suzuka/acro_bike.jpg",rating:"★★★★",child:"適合 9 歲",family:"可分組",queue:"有時間再排",detail:"兩項擇一即可，保留時間給全家共同體驗。"},
      {name:"Circuit Challenger｜サーキットチャレンジャー",meta:"約 30–45 分鐘含報到",image:"/images/suzuka/circuit_challenger.jpg",rating:"★★★★★",child:"適合",family:"最適合全家",queue:"固定預約優先",detail:"若已預約，時間不可被其他排隊拖延；兩車預算 ¥4,000，提前 20 分鐘報到。",map:gm("賽道挑戰者 サーキットチャレンジャー 鈴鹿"),fixed:true},
      {name:"永旺夢樂城鈴鹿｜イオンモール鈴鹿",meta:"30／60／90 分鐘版本",image:"/images/aeon/alinamin_ex_plus.webp",rating:"★★★★★",child:"扭蛋很適合",family:"可分工",queue:"不用排設施",detail:"先藥妝與扭蛋，再依剩餘時間選 Loft、無印、mont-bell、MEGA SPORTS；集合前保留 15 分鐘。",map:gm("永旺夢樂城鈴鹿 イオンモール鈴鹿")}
    ],shopping:[[5,"合力他命 EX、百草丸、扭蛋"],[4,"mont-bell 折傘、CEZANNE、吉伊卡哇書籍"],[3,"無印旅行小物、MEGA SPORTS"]],dining:[{name:"鈴鹿園內快速餐",note:"最適合 D2；不需預約，以動線與非牛選項優先。"},{name:"AEON 美食區",note:"僅停留時間足夠才吃，保留購物與 15 分鐘回程。"}],notes:["女兒身高 126cm，仍以現場量測與當日規則為準。","不安排刺激雲霄飛車。","Challenger 若已預約屬固定活動，不可移動。"],maps:[{name:"鈴鹿賽車場樂園｜鈴鹿サーキットパーク",url:gm("鈴鹿賽車場樂園 鈴鹿サーキットパーク")},{name:"賽道挑戰者｜サーキットチャレンジャー",url:gm("賽道挑戰者 サーキットチャレンジャー 鈴鹿")},{name:"永旺夢樂城鈴鹿｜イオンモール鈴鹿",url:gm("永旺夢樂城鈴鹿 イオンモール鈴鹿")},{name:"鈴鹿賽車場飯店｜鈴鹿サーキットホテル",url:gm("鈴鹿賽車場飯店 鈴鹿サーキットホテル")}],official:"/maps/suzuka_official_zh.pdf",officialMaps:[{name:"鈴鹿官方繁中園區圖",url:"/maps/suzuka_official_zh.pdf",note:"官方繁體中文版"},{name:"AEON 官方樓層圖",url:"https://suzuka.aeonmall.jp/floormap",note:"官方互動圖為日文；本站另有繁中路線圖"}],checklist:["確認 Challenger 預約時間","先完成 Dream R","集合前 20 分鐘往出口","AEON 集合前保留 15 分鐘","SPA 女兒跟媽媽"] },
  { id:3,date:"8/11 TUE",title:"晨喚 / 甲賀之里,忍術村 / 伊賀流忍者博物館 / 上野城",area:"甲賀之里忍術村 → 伊賀流忍者博物館 → 上野城",hero:"/images/day3/iga_ninja_show.jpg",next:"先確認伊賀忍者秀場次",meeting:"依領隊公告；每段預留回程",highlights:["甲賀忍者修行","伊賀忍者秀","登城與忍者小物"],buy:"伊賀限定忍者小物",eat:"味噌煮込みうどん／手羽先",spend:"表演 3 人 ¥1,800（若團費未含）",route:["甲賀之里忍術村","伊賀流忍者博物館","館內忍者秀（補充活動）","上野城","Hilton 附近晚餐（自由時間補充）"],
    stops:[
      {name:"甲賀之里忍術村｜甲賀の里 忍術村",meta:"45／75／100 分鐘版本",image:"/maps/koka_official_facilities_header.jpg",rating:"★★★★",child:"很適合",family:"適合",queue:"視團體時間",detail:"先完成核心忍者修行；手裏劍體驗約 ¥500，時間短時省略散步支線。",map:gm("甲賀之里忍術村 甲賀の里 忍術村"),official:"/maps/koka_official_site_map.jpg"},
      {name:"伊賀流忍者博物館｜伊賀流忍者博物館",meta:"45–60 分鐘",image:"/images/day3/iga_ninja_house.jpg",rating:"★★★★★",child:"很適合",family:"適合",queue:"值得",detail:"先依表演時間決定博物館與城的順序，避免錯過忍者秀。",map:gm("伊賀流忍者博物館")},
      {name:"忍者秀",meta:"約 30 分鐘",image:"/images/day3/iga_ninja_show.jpg",rating:"★★★★★",child:"很適合",family:"適合",queue:"值得，先看場次",detail:"研究時參考場次 10:45／11:45／13:30／15:00；當日仍以現場公告為準。",fixed:true},
      {name:"上野城｜伊賀上野城",meta:"30–45 分鐘",image:"/images/day3/iga_museum_shop.jpg",rating:"★★★★",child:"適合",family:"適合",queue:"有時間再進",detail:"PDF 主順序為博物館後前往上野城；忍者秀是館內補充活動。",map:gm("上野城 伊賀上野城")}
    ],shopping:[[5,"伊賀小型限定忍者商品"],[4,"忍者 T-shirt／書籤／圖書"],[3,"甲賀小紀念品"]],dining:[{name:"山本屋本店 味噌煮込みうどん",note:"最適合 D3 Hilton 附近；不硬性預約，點餐時確認湯底是否含牛。"},{name:"世界の山ちゃん 手羽先",note:"最適合 D3 晚到備案；抵達時間確定後再決定是否預約，共食菜確認牛肉。"}],notes:["忍者秀場次屬可能變動資訊，以當日官方公告為準。","登城階梯與步行量較多，體力不足先保留秀與博物館。"],maps:[{name:"甲賀之里忍術村｜甲賀の里 忍術村",url:gm("甲賀之里忍術村 甲賀の里 忍術村")},{name:"伊賀流忍者博物館",url:gm("伊賀流忍者博物館")},{name:"上野城｜伊賀上野城",url:gm("上野城 伊賀上野城")},{name:"名古屋希爾頓｜ヒルトン名古屋",url:gm("名古屋希爾頓 ヒルトン名古屋")}],official:"/maps/iga_city_ninja_route_official.pdf",checklist:["先拍下當日忍者秀時間","確認團費是否含表演","表演前 15 分鐘回場地","晚餐確認非牛選項"] },
  { id:4,date:"8/12 WED",title:"晨喚 / 名古屋 LEGO 樂園 / 名古屋市科學館",area:"名古屋 LEGO 樂園 → 名古屋市科學館",hero:"/images/legoland/summer_2026.webp",next:"開園第一站 Driving School",meeting:"集合前至少 25 分鐘往出口",highlights:["Driving School 開園直衝","室內 Submarine＋Lost Kingdom","Factory Brick 與 Big Shop"],buy:"Factory Brick、Minifigure、日本限定",eat:"Factory Sandwich 快速午餐",spend:"午餐約 ¥950／項；Workshop 免費",route:["名古屋 LEGO 樂園","Driving School → Submarine → Lost Kingdom","Factory Tour → Big Shop","名古屋市科學館"],
    stops:[
      {name:"駕駛學校｜ドライビング・スクール",meta:"20–45 分鐘",image:"/images/legoland/driving_school.webp",rating:"★★★★★",child:"9 歲最適合",family:"家長觀賞拍照",queue:"值得，第一站",detail:"開園直接前往。這是女兒核心設施，不先購物、不先拍長時間照片。",map:gm("駕駛學校 ドライビング・スクール 名古屋樂高樂園 レゴランド・ジャパン")},
      {name:"Coast Guard HQ",meta:"15–30 分鐘",image:"/images/legoland/coast_guard.webp",rating:"★★★★",child:"適合",family:"適合",queue:"≤20 分才排",detail:"若顯示超過 20 分鐘，直接前往 Submarine，下午有空再回補。"},
      {name:"Submarine Adventure",meta:"20–40 分鐘",image:"/images/legoland/submarine.webp",rating:"★★★★★",child:"很適合",family:"很適合",queue:"值得",detail:"室內、全家共同體驗，是炎熱或下雨時的核心保留項。"},
      {name:"Lost Kingdom Adventure",meta:"20–40 分鐘",image:"/images/legoland/lost_kingdom.webp",rating:"★★★★★",child:"很適合",family:"很適合",queue:"值得",detail:"互動射擊型，無刺激雲霄飛車壓力。"},
      {name:"LEGO Factory Tour",meta:"20–30 分鐘",image:"/images/legoland/factory_tour.webp",rating:"★★★★★",child:"很適合",family:"適合",queue:"值得",detail:"安排在午後並領 Factory Brick；之後銜接 Big Shop，避免提著戰利品玩整天。"},
      {name:"名古屋市科學館｜名古屋市科学館",meta:"依團體停留",image:"/maps/nagoya_science_official_floor_overview.jpg",rating:"★★★★",child:"適合",family:"適合",queue:"團體主線",detail:"保留體力，依旅行團集合時間選重點樓層。",map:gm("名古屋市科學館 名古屋市科学館"),official:"/maps/nagoya_science_official_floor_overview.jpg"}
    ],shopping:[[5,"Factory Brick、Minifigure"],[4,"夏季服飾、姓名刻印商品"],[3,"Bluey／一般盒組"]],dining:[{name:"Factory Sandwich",note:"最適合 D4；約 ¥950，快速吃、不影響設施動線。"},{name:"園內其他餐廳",note:"只有排隊短且停留時間充裕才改坐下吃。"}],notes:["黃金週／暑期高人流，以當日等待時間彈性跳過。","Workshop 只在停留約 5 小時且已成功預約時納入。","集合前需預留 25 分鐘＋購物時間。"],maps:[{name:"名古屋樂高樂園｜レゴランド・ジャパン",url:gm("名古屋樂高樂園 レゴランド・ジャパン")},{name:"名古屋市科學館｜名古屋市科学館",url:gm("名古屋市科學館 名古屋市科学館")},{name:"名古屋希爾頓｜ヒルトン名古屋",url:gm("名古屋希爾頓 ヒルトン名古屋")}],official:"/maps/legoland_official_20260710_jp.webp",officialMaps:[{name:"LEGOLAND 官方園區圖",url:"/maps/legoland_official_20260710_jp.webp",note:"官方日文版；本站另有繁中路線圖"}],checklist:["開園直衝 Driving School","Coast Guard 超過 20 分就跳過","先完成兩個室內核心設施","領 Factory Brick","集合前 25 分鐘往出口"] },
  { id:5,date:"8/13 THU",title:"晨喚 / 長島三井 OUTLET / 南知多海濱樂園 / 中部名古屋國際機場",area:"長島三井 OUTLET → 南知多海濱樂園 → 中部名古屋國際機場",hero:"/images/day5/penguin_photo.jpg",next:"13:50 企鵝拍照（不可移動）",meeting:"16:43 開始返回；17:00 集合",highlights:["兩小時精準找 MK 大包","企鵝拍照＋摸海豚","莉卡娃娃屋必保留"],buy:"MK 大包、包款備案、海洋限定小物",eat:"早餐吃飽，不安排 Outlet 坐下吃",spend:"固定體驗全家 ¥2,500＋購物",route:["長島三井 OUTLET（10:00–12:00）","南知多海濱樂園（13:30–17:00）","園內固定活動與玩具王國為補充動線","中部名古屋國際機場"],
    stops:[
      {name:"Michael Kors 女裝｜マイケル・コース",meta:"10:00–10:40",image:"/images/day5/michael_kors_store.jpg",rating:"★★★★★",child:"可陪同",family:"可分工",queue:"第一站直達",detail:"直接詢問大包、可放旅行用品的容量與折扣；若無合適款，不要停留過久。",map:gm("Michael Kors 女裝 マイケル・コース 三井 OUTLET PARK 爵士之夢長島 ジャズドリーム長島")},
      {name:"LeSportsac／ACE",meta:"10:40–11:10",image:"/images/day5/lesportsac_store.png",rating:"★★★★",child:"可陪同",family:"可分工",queue:"MK 後備案",detail:"園區未確認有 Kipling 官方店，以 LeSportsac、ACE 作猴子包功能型替代。"},
      {name:"企鵝拍照",meta:"13:50 固定｜¥1,000／組",image:"/images/day5/penguin_photo.jpg",rating:"★★★★★",child:"很適合",family:"全家合照",queue:"已預約優先",detail:"不可移動。13:30 抵達後先去活動區，不先逛商店。",fixed:true},
      {name:"摸海豚",meta:"14:15 固定｜¥500／人",image:"/images/day5/dolphin_touch.jpg",rating:"★★★★★",child:"很適合",family:"全家參加",queue:"已預約優先",detail:"不可移動。企鵝拍照後直接依園區動線前往海豚活動區。",fixed:true},
      {name:"莉卡娃娃屋",meta:"約 30–45 分鐘",image:"/images/day5/licca_house.jpg",rating:"★★★★★",child:"很適合",family:"適合",queue:"必保留",detail:"建議 14:45 前後進入；小孩不愛幼兒玩具，因此玩具王國只保留莉卡與適齡內容。"},
      {name:"海豚秀／水族館｜イルカショー",meta:"剩餘時間彈性安排",image:"/images/day5/dolphin_show.jpg",rating:"★★★★",child:"適合",family:"適合",queue:"看當日場次",detail:"只有官方當日有合適的午後場次才排；延誤時依序刪除 Treasure、部分水族館與購物，不刪莉卡。",map:gm("南知多海濱樂園 南知多ビーチランド おもちゃ王国")}
    ],shopping:[[5,"Michael Kors 大包"],[4,"LeSportsac／ACE、Beachland 文具"],[3,"服裝、mont-bell、托特包"]],dining:[{name:"Outlet 不坐下吃午餐",note:"早餐吃飽，僅買可帶走的小點或飲料；12:00 準時離開。"},{name:"機場晚餐／輕食",note:"最適合 D5，但以 19:55 航班與團體流程為準。"}],notes:["10:00–12:00 只有兩小時，11:35 停止瀏覽、11:50 回集合點。","13:50 與 14:15 已預約，不可重排。","16:43 必須開始往集合點，17:00 全員到齊。"],maps:[{name:"三井 OUTLET PARK 爵士之夢長島｜ジャズドリーム長島",url:gm("三井 OUTLET PARK 爵士之夢長島 三井アウトレットパーク ジャズドリーム長島")},{name:"Michael Kors 女裝｜マイケル・コース",url:gm("Michael Kors 女裝 マイケル・コース 三井 OUTLET PARK 爵士之夢長島 ジャズドリーム長島")},{name:"南知多海濱樂園・玩具王國｜南知多ビーチランド・おもちゃ王国",url:gm("南知多海濱樂園 南知多ビーチランド おもちゃ王国")},{name:"中部國際機場｜中部国際空港 セントレア",url:gm("中部國際機場 中部国際空港 セントレア")}],official:"/maps/minamichita_official.png",officialMaps:[{name:"Jazz Dream 官方繁中樓層指南",url:"/maps/jazz_dream_official.pdf",note:"官方 PDF 含繁體中文頁面"},{name:"南知多 Beachland 官方園區圖",url:"/maps/minamichita_official.png",note:"官方日文版；本站另有繁中路線圖"},{name:"南知多玩具王國官方園區圖",url:"/maps/minamichita_official.png",note:"與 Beachland 共用官方園區圖"}],checklist:["10:00 直衝 MK","11:35 停止逛店","13:50 企鵝拍照","14:15 摸海豚","莉卡娃娃屋","16:43 開始返回集合點"] }
];

const mapGroups = days.flatMap(d => d.maps.map(m => ({...m, day:d.id})));

function getTokyoTripState(){
  const parts=new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
  const pick=(type:string)=>parts.find(part=>part.type===type)?.value||"";
  const iso=`${pick("year")}-${pick("month")}-${pick("day")}`;
  const tripDates=["2026-08-09","2026-08-10","2026-08-11","2026-08-12","2026-08-13"];
  const autoIndex=tripDates.indexOf(iso);
  const todayAtTokyo=new Date(`${iso}T00:00:00+09:00`).getTime();
  const departure=new Date("2026-08-09T00:00:00+09:00").getTime();
  return {iso,phase:autoIndex>=0?"trip":todayAtTokyo<departure?"before":"after",autoDay:autoIndex>=0?autoIndex+1:null,countdown:Math.max(0,Math.ceil((departure-todayAtTokyo)/86400000))};
}

type RouteVenue={id:string;title:string;official:string;mapImage?:string;secondImage?:string;full:string[];short:string[];meta:string;points?:{label:string;x:number;y:number;kind?:string}[]};
const routeVenues:RouteVenue[]=[
  {id:"suzuka",title:"鈴鹿賽車場樂園",official:"/maps/suzuka_official_zh.pdf",mapImage:"/maps/suzuka_route_base.png",meta:"官方繁中圖＋本站家庭旁註｜集合前 20 分鐘撤退",full:["正門／集合點","15 夢想卡丁-R","31 摩托賽車戰士","餐廳／洗手間","22 霧城疾馳","28 賽道挑戰者","16 節能競賽-1","正門商店","返回集合點"],short:["正門","15 夢想卡丁-R","28 賽道挑戰者","餐廳／洗手間","正門商店","返回集合點"],points:[{label:"起點／集合",x:51,y:67,kind:"meet"},{label:"② Dream R",x:65,y:47},{label:"③ Moto",x:78,y:60},{label:"餐廳・廁所",x:55,y:56,kind:"utility"},{label:"⑤ Smog",x:62,y:31},{label:"⑥ Challenger",x:79,y:36},{label:"商店",x:52,y:70,kind:"shop"}]},
  {id:"aeon",title:"AEON Mall Suzuka",official:"https://suzuka.aeonmall.jp/floormap",meta:"官方店號繁中旁註｜30／60／90 分單圈；集合前 15 分鐘撤退",full:["現場入口","1F mont-bell 34","1F Loft 48","1F MEGA SPORTS 51","上 2F","2F MUJI 244","2F 未來屋 247","2F Dream Capsule 260","1F Drug／H&BC","洗手間","返回集合入口"],short:["現場入口","1F Drug／H&BC","最近的 Loft 48 或 mont-bell 34","2F Dream Capsule 260（順路才加）","洗手間","返回集合入口"]},
  {id:"legoland",title:"LEGOLAND Japan",official:"/maps/legoland_official_20260710_jp.webp",mapImage:"/maps/legoland_official_20260710_jp.webp",meta:"官方日文圖＋本站繁中旁註｜集合前 25 分鐘撤退",full:["入口／集合點","16 Driving School","18 Coast Guard（≤20分）","Miniland 快拍","11 Submarine","9 Lost Kingdom","快速午餐／洗手間","1 Factory Tour","3 Big Shop","返回集合點"],short:["入口","16 Driving School","11 Submarine","9 Lost Kingdom","1 Factory Tour","3 Big Shop","返回集合點"],points:[{label:"①入口／集合",x:32,y:77,kind:"meet"},{label:"② Driving",x:48,y:32},{label:"③ Coast Guard",x:50,y:41},{label:"④ Submarine",x:61,y:52},{label:"⑤ Lost Kingdom",x:53,y:49},{label:"餐廳・廁所",x:40,y:42,kind:"utility"},{label:"⑧ Factory",x:32,y:73},{label:"⑨ Big Shop",x:36,y:72,kind:"shop"}]},
  {id:"outlet",title:"Jazz Dream Nagashima Outlet",official:"/maps/jazz_dream_official.pdf",mapImage:"/maps/jazz_dream_multilingual_1f.png",secondImage:"/maps/jazz_dream_multilingual_2f.png",meta:"官方繁中樓層指南＋本站任務旁註｜11:35 停止逛店、11:50 集合",full:["現場入口／集合點","1F MK 1310-1","未買到：Kate Spade → Furla → Coach","上 2F","LeSportsac 2490a","ACE 11200","mont-bell 2240","LEGO Store 2540","洗手間","11:35 撤退","11:50 集合"],short:["入口","1F MK 1310-1","2F LeSportsac 或 ACE 二選一","洗手間","11:35 撤退","11:50 集合"],points:[{label:"入口／集合",x:8,y:40,kind:"meet"},{label:"② Michael Kors",x:45,y:28},{label:"Kate Spade",x:55,y:22,kind:"shop"},{label:"Furla",x:52,y:21,kind:"shop"},{label:"Coach",x:52,y:37,kind:"shop"},{label:"洗手間",x:22,y:31,kind:"utility"}]},
  {id:"beachland",title:"南知多 Beachland",official:"/maps/minamichita_official.png",mapImage:"/maps/minamichita_official.png",meta:"官方共通園區圖＋本站繁中旁註｜13:50、14:15 固定不可移動",full:["正門／集合點","13:50 Penguin Pool","14:15 Dolphin Interaction Pool","玩具王國 Licca House","Dolphin Stadium（有晚場才去）","Marine Hall","Whale Shop","洗手間","16:43 撤退","17:00 集合"],short:["正門","13:50 企鵝拍照","14:15 摸海豚","Licca House","Whale Shop／洗手間","16:43 撤退","17:00 集合"],points:[{label:"①正門／集合",x:36,y:89,kind:"meet"},{label:"②企鵝池",x:44,y:42},{label:"③海豚互動池",x:37,y:33},{label:"④ Licca",x:62,y:37},{label:"⑥海豚劇場",x:17,y:40},{label:"⑦ Marine Hall",x:41,y:57},{label:"⑧ Whale Shop",x:30,y:87,kind:"shop"},{label:"洗手間",x:36,y:78,kind:"utility"}]},
  {id:"toy",title:"南知多玩具王國",official:"/maps/minamichita_official.png",mapImage:"/maps/minamichita_official.png",meta:"與 Beachland 共用官方圖｜只保留 9 歲適齡內容",full:["Beachland 海豚互動池","Licca House","玩具王國 Information","Treasure／寶石二選一","洗手間","返回 Beachland 主線","16:43 撤退"],short:["海豚互動池","Licca House","洗手間","返回 Beachland","16:43 撤退"],points:[{label:"起點：海豚池",x:37,y:33},{label:"② Licca House",x:62,y:37},{label:"③ Information",x:66,y:10,kind:"shop"},{label:"洗手間",x:56,y:23,kind:"utility"},{label:"返回 Beachland",x:45,y:44,kind:"meet"}]}
];
const venueByDay:Record<number,string[]>={2:["suzuka","aeon"],4:["legoland"],5:["outlet","beachland","toy"]};

const products=[
  {name:"合利他命 EX Plus",jp:"アリナミンEXプラス",image:"/images/aeon/alinamin_ex_plus.webp",day:"D2",store:"AEON 1F Drug／H&BC",price:"依錠數與現場售價",rating:5,map:gm("永旺藥局鈴鹿店 イオン薬局鈴鹿店")},
  {name:"御岳百草丸",jp:"長野県製薬 御岳百草丸",image:"/images/aeon/hyakuso_maru.webp",day:"D2",store:"AEON 1F Drug／H&BC",price:"依包裝與錠數",rating:5,map:gm("永旺藥局鈴鹿店 イオン薬局鈴鹿店")},
  {name:"遮陽旅行傘 55",jp:"トラベル サンブロックアンブレラ 55",image:"/images/aeon/montbell_travel_sunblock_umbrella_55.jpg",day:"D2",store:"mont-bell 1F [34]",price:"約 ¥6,200",rating:4,map:gm("mont-bell イオンモール鈴鹿店")},
  {name:"ReFa 愛心梳",jp:"ReFa HEART COMB Aira",image:"/images/aeon/refa_heart_comb_aira.jpg",day:"D2",store:"Loft 1F [48]",price:"約 ¥2,970",rating:4,map:gm("鈴鹿ロフト イオンモール鈴鹿")},
  {name:"CEZANNE 01 打亮",jp:"トーンフィルターハイライト 01",image:"/images/aeon/cezanne_tone_filter_01.png",day:"D2",store:"Loft 1F [48]",price:"約 ¥693",rating:4,map:gm("鈴鹿ロフト イオンモール鈴鹿")},
  {name:"MUJI 旅行掛勾",jp:"トラベルバッグハンガー",image:"/images/aeon/muji_travel_bag_hanger.jpg",day:"D2",store:"無印良品 2F [244]",price:"以現場標價為準",rating:3,map:gm("無印良品 イオンモール鈴鹿")},
  {name:"2026 夏季限定 T-shirt",jp:"LEGOLAND Japan 限定Tシャツ",image:"/images/legoland/summer_tshirt.webp",day:"D4",store:"LEGOLAND 園內指定商店",price:"兒童約 ¥3,500–4,500",rating:4,map:gm("名古屋樂高樂園大商店 ビッグ・ショップ レゴランド・ジャパン")},
  {name:"Factory Brick",jp:"LEGO Factory Tour 限定ブリック",image:"/images/legoland/factory_tour.webp",day:"D4",store:"LEGO Factory Tour",price:"參加者免費領取",rating:5,map:gm("樂高工廠導覽 LEGO Factory Tour レゴランド・ジャパン")},
  {name:"Michael Kors 大包",jp:"MICHAEL KORS Women",image:"/images/day5/michael_kors_store.jpg",day:"D5",store:"South 1F 1310-1",price:"依 Outlet 當日折扣",rating:5,map:gm("Michael Kors 女裝 マイケル・コース 三井 OUTLET PARK 爵士之夢長島 ジャズドリーム長島")},
  {name:"輕量機能包",jp:"LeSportsac／ACE BAGS & LUGGAGE",image:"/images/day5/lesportsac_store.png",day:"D5",store:"South 2F 2490a／11200",price:"依款式與折扣",rating:4,map:gm("LeSportsac 輕量機能包 レスポートサック 三井 OUTLET PARK 爵士之夢長島 ジャズドリーム長島")}
];

const diningCards=[
  {name:"機場快速非牛餐／便利商店",dish:"飯糰、雞肉、沙拉、優格",day:"D1",price:"約 ¥700–1,500",queue:"通常短；入境尖峰依現場",reserve:"不需預約",image:"/images/day1/comfort_breakfast.jpg",map:gm("中部国際空港 第1ターミナル レストラン")},
  {name:"Putti Town Kitchen",dish:"grilled chicken／pork 或兒童餐",day:"D2",price:"依現場菜單",queue:"11:15 前或 13:30 後較穩",reserve:"不需預約",image:"/images/suzuka/dream_r.jpg",map:gm("鈴鹿賽車場 Putti Town Kitchen プッチタウンキッチン 鈴鹿サーキット")},
  {name:"山本屋本店 廣小路伏見店",dish:"味噌煮込みうどん；確認牛肉／牛高湯",day:"D3",price:"約 ¥1,500–2,500",queue:"晚餐時段可能排隊",reserve:"不先綁定",image:"/images/hotels/hilton_nagoya.jpg",map:gm("山本屋本店 廣小路伏見店 広小路伏見店")},
  {name:"世界的山將 納屋橋店",dish:"幻の手羽先與非牛共食菜",day:"D3",price:"約 ¥2,000–3,500／人",queue:"晚餐尖峰可能等候",reserve:"抵達時間確定後再訂",image:"/images/hotels/hilton_nagoya.jpg",map:gm("世界的山將 納屋橋店 世界の山ちゃん 納屋橋店")},
  {name:"Factory Sandwich Co.",dish:"vegetarian sandwich／summer chicken sandwich",day:"D4",price:"約 ¥950 起",queue:"午餐尖峰可能排隊",reserve:"不需預約",image:"/images/legoland/summer_2026.webp",map:gm("Factory Sandwich Co. レゴランド・ジャパン")},
  {name:"D5 快速小食／機場輕食",dish:"早餐吃飽；Outlet 不坐下吃",day:"D5",price:"約 ¥500–1,500",queue:"依機場安檢與店家",reserve:"不需預約",image:"/images/day5/penguin_photo.jpg",map:gm("中部国際空港 レストラン")}
];

function Stars({n}:{n:number}) { return <span className="stars" aria-label={`${n} 星`}>{"★".repeat(n)}{"☆".repeat(5-n)}</span> }
function External({href,children,className=""}:{href:string;children:React.ReactNode;className?:string}) { return <a className={`button ${className}`} href={href} target="_blank" rel="noreferrer">{children}<span>↗</span></a> }

export default function TravelApp(){
  const [tab,setTab] = useState("today");
  const [dayId,setDayId] = useState(1);
  const [checked,setChecked] = useState<Record<string,boolean>>({});
  const [expanded,setExpanded] = useState<string|null>(null);
  const [rate,setRate] = useState(0.22);
  const [showReplan,setShowReplan] = useState(false);
  const [now,setNow] = useState("13:30");
  const [meeting,setMeeting] = useState("17:00");
  const [wait,setWait] = useState(20);
  const [install,setInstall] = useState<any>(null);
  const [toast,setToast] = useState("");
  const [todayOverride,setTodayOverride] = useState<number|null>(null);
  const day = days.find(d=>d.id===dayId)!;
  const tripState=useMemo(()=>getTokyoTripState(),[]);

  useEffect(()=>{
    const saved=localStorage.getItem("nagoya-checks"); if(saved) setChecked(JSON.parse(saved));
    if("serviceWorker" in navigator){
      if(process.env.NODE_ENV==="production") navigator.serviceWorker.register("/sw.js").catch(()=>{});
      else {
        navigator.serviceWorker.getRegistrations().then(registrations=>registrations.forEach(registration=>registration.unregister())).catch(()=>{});
        if("caches" in window) caches.keys().then(keys=>keys.forEach(key=>caches.delete(key))).catch(()=>{});
      }
    }
    const h=(e:any)=>{e.preventDefault();setInstall(e)}; window.addEventListener("beforeinstallprompt",h); return()=>window.removeEventListener("beforeinstallprompt",h);
  },[]);
  useEffect(()=>{localStorage.setItem("nagoya-checks",JSON.stringify(checked))},[checked]);
  useEffect(()=>{ if(toast){const t=setTimeout(()=>setToast(""),2200);return()=>clearTimeout(t)} },[toast]);

  const switchDay=(id:number)=>{setDayId(id);setTab("day");window.scrollTo({top:0,behavior:"smooth"})};
  const toggle=(key:string)=>setChecked(v=>({...v,[key]:!v[key]}));
  const replan=useMemo(()=>{
    const [nh,nm]=now.split(":").map(Number), [mh,mm]=meeting.split(":").map(Number);
    const mins=(mh*60+mm)-(nh*60+nm); const buffer=dayId===5?17:dayId===4?25:dayId===2?20:15; const usable=mins-buffer;
    if(dayId===5) return {must:["13:50 企鵝拍照","14:15 摸海豚","莉卡娃娃屋","16:43 返回集合點"],optional:usable>110?["海豚秀／水族館","Whale Shop 快買"]:["水族館選一區"],omit:usable<80?["Treasure Land","商店慢逛","次要水族區"]:["幼齡玩具區"],latest:"16:43"};
    const left=day.stops.filter((_,i)=>!checked[`d${dayId}-s${i}`]);
    return {must:left.slice(0,Math.max(1,usable>150?3:2)).map(s=>s.name),optional:usable>100?left.slice(3,5).map(s=>s.name):left.slice(2,3).map(s=>s.name),omit:(usable<90?left.slice(2):left.slice(5)).map(s=>s.name),latest:`集合前 ${buffer} 分鐘開始返回`};
  },[now,meeting,wait,dayId,checked,day]);

  const nav=[{id:"today",icon:"⌂",label:"Today"},{id:"days",icon:"▦",label:"五日"},{id:"maps",icon:"⌖",label:"地圖"},{id:"shopping",icon:"◇",label:"購物"},{id:"more",icon:"•••",label:"更多"}];
  const today=days[(todayOverride??tripState.autoDay??1)-1];

  return <main>
    <header className="topbar"><div><span className="eyebrow">2026 NAGOYA</span><h1>Family Companion</h1></div><button className="round" onClick={async()=>{if(install){await install.prompt();setInstall(null)}else setToast("iPhone：分享 → 加入主畫面")}} aria-label="加入主畫面">＋</button></header>
    {tab==="today" && <section className="view">
      <div className="today-mode"><span>{tripState.phase==="before"?`日本時間・距離出發 ${tripState.countdown} 天`:tripState.phase==="trip"?(todayOverride?"手動 Today":"日本時間・自動 Today"):"旅程已結束"}</span>{todayOverride&&<button onClick={()=>setTodayOverride(null)}>恢復自動</button>}</div>
      <div className="today-switch" aria-label="手動切換 Today">{days.map(d=><button key={d.id} className={today.id===d.id?"active":""} onClick={()=>setTodayOverride(d.id)}>D{d.id}<small>{d.date.split(" ")[0]}</small></button>)}</div>
      <div className="today-hero" style={{backgroundImage:`linear-gradient(180deg,rgba(9,28,45,.08),rgba(9,28,45,.83)),url(${today.hero})`}}>
        <div className="hero-content"><span className="pill light">DAY {today.id} · {today.date.split(" ")[0]}</span><p>{tripState.phase==="before"?"TRIP COUNTDOWN":"TODAY IN JAPAN"}</p><h2 className="pdf-hero-title">{today.title}</h2><div className="hero-row"><span>{today.area}</span><span>日本時間</span></div></div>
      </div>
      <section className="next-card accent"><div className="time-badge"><b>{tripState.phase==="before"?tripState.countdown:today.id===5?"13:50":`D${today.id}`}</b><small>{tripState.phase==="before"?"天":today.id===5?"固定":"Today"}</small></div><div><span className="label">{tripState.phase==="before"?"距離 8/9 出發":"下一個活動"}</span><h3>{tripState.phase==="before"?"完整行程已準備好":today.next}</h3><p>{tripState.phase==="before"?"可先切換 Day1～Day5 查看與整理 Checklist":today.meeting}</p></div></section>
      <div className="count-grid"><section className="mini-card dark"><span>{tripState.phase==="before"?"出發日期":"集合／回程"}</span><strong>{tripState.phase==="before"?"8/9":today.id===5?"17:00":"依公告"}</strong><small>{today.meeting}</small></section><section className="mini-card weather"><span>今日天氣 · 預留</span><strong>—°</strong><small>體感 — · 降雨 —%</small></section></div>
      <div className="action-row"><External href={today.maps[0].url} className="primary">⌖ 開啟今日地圖</External><button className="button secondary" onClick={()=>{setDayId(today.id);setShowReplan(true);setTab("day")}}>↻ 重新排行程</button></div>
      <SectionTitle kicker="TODAY'S THREE" title="今天，只記得這三件事"/>
      <div className="must-list">{today.highlights.map((x,i)=><label key={x} className={checked[`today-${today.id}-${i}`]?"done":""}><input type="checkbox" checked={!!checked[`today-${today.id}-${i}`]} onChange={()=>toggle(`today-${today.id}-${i}`)}/><span className="number">0{i+1}</span><b>{x}</b></label>)}</div>
      <div className="buy-eat"><section><span>★★★★★ 今日必買</span><h3>{today.buy}</h3><p>依今日優先級執行</p></section><section><span>今日必吃</span><h3>{today.eat}</h3><p>不影響集合時間</p></section></div>
      {tripState.phase==="before"&&<><SectionTitle kicker="BEFORE DEPARTURE" title="完整行程總覽"/><div className="pretrip-overview">{days.map(d=><button key={d.id} onClick={()=>switchDay(d.id)}><span>D{d.id}<small>{d.date.split(" ")[0]}</small></span><div><b>{d.title}</b><p>{d.route.join(" → ")}</p></div><i>›</i></button>)}</div></>}
      <SectionTitle kicker="QUICK ACCESS" title="五天行程"/><div className="day-strip">{days.map(d=><button key={d.id} onClick={()=>switchDay(d.id)}><span>D{d.id}</span><b>{d.title}</b><small>{d.area.split(" → ")[0]}</small></button>)}</div>
    </section>}

    {tab==="days" && <section className="view pad-top"><SectionTitle kicker="THE JOURNEY" title="五天，一眼看懂"/><div className="journey">{days.map(d=><button key={d.id} onClick={()=>switchDay(d.id)} style={{backgroundImage:`linear-gradient(90deg,rgba(10,30,45,.88),rgba(10,30,45,.2)),url(${d.hero})`}}><span>DAY {d.id} · {d.date}</span><h2>{d.title}</h2><p>{d.area}</p><i>→</i></button>)}</div></section>}

    {tab==="day" && <DayView day={day} checked={checked} toggle={toggle} expanded={expanded} setExpanded={setExpanded} showReplan={showReplan} setShowReplan={setShowReplan} now={now} setNow={setNow} meeting={meeting} setMeeting={setMeeting} wait={wait} setWait={setWait} replan={replan}/>} 

    {tab==="maps" && <section className="view pad-top"><SectionTitle kicker="NAVIGATE" title="所有地點，直接出發"/><p className="intro">點一下即開啟 Google Maps 導航。官方園區圖則保留在各日攻略。</p><div className="map-list">{mapGroups.map((m,i)=><External key={`${m.day}-${i}`} href={m.url}><span className="map-day">D{m.day}</span><b>{m.name}</b></External>)}</div></section>}

    {tab==="shopping" && <section className="view pad-top"><SectionTitle kicker="SHOP SMART" title="不是逛完，是買對"/><div className="shopping-summary"><span>★★★★★</span><h2>這趟核心清單</h2><div className="tag-cloud"><b>MK 大包</b><b>合力他命 EX</b><b>百草丸</b><b>Factory Brick</b><b>Minifigure</b><b>扭蛋</b></div></div><div className="product-grid">{products.map(p=><ProductCard key={p.name} product={p}/>)}</div>{days.slice(1).map(d=><section className="shop-day" key={d.id}><div><span>D{d.id}</span><h3>{d.title}</h3></div>{d.shopping.map(([s,x])=><p key={x}><Stars n={s}/><b>{x}</b></p>)}</section>)}</section>}

    {tab==="more" && <section className="view pad-top"><SectionTitle kicker="TRIP TOOLS" title="旅行工具"/><section className="tool-card"><span>匯率換算 · 手動</span><div className="rate"><b>¥1 = NT$</b><input type="number" step="0.001" value={rate} onChange={e=>setRate(Number(e.target.value))}/></div><div className="conversion">{[1000,5000,10000].map(y=><p key={y}><span>¥{y.toLocaleString()}</span><b>NT${Math.round(y*rate).toLocaleString()}</b></p>)}</div><small>發布前可串接即時匯率；目前可依信用卡／換匯價格手動調整。</small></section><section className="tool-card"><span>天氣模組 · 預留</span><h2>溫度 —° · 體感 —°</h2><p>降雨機率 —% · 穿著提醒待即時資料</p><small>目前不連 API，不顯示猜測資料。</small></section><button className="install-card" onClick={async()=>{if(install){await install.prompt();setInstall(null)}else setToast("iPhone：點分享，再選「加入主畫面」")}}><span>＋</span><div><b>加入手機主畫面</b><small>像 App 一樣快速開啟</small></div><i>→</i></button><details className="legal"><summary>圖片與資料使用說明</summary><p>園區照片、地圖與品牌素材用於本家庭旅行 Companion 預覽。公開發布前應再次確認各官方素材的使用條款與標示需求。</p></details></section>}

    <nav className="bottom-nav">{nav.map(n=><button key={n.id} className={tab===n.id||(n.id==="days"&&tab==="day")?"active":""} onClick={()=>{setTab(n.id);window.scrollTo({top:0,behavior:"smooth"})}}><span>{n.icon}</span><small>{n.label}</small></button>)}</nav>
    {toast&&<div className="toast">{toast}</div>}
  </main>
}

function SectionTitle({kicker,title}:{kicker:string;title:string}){return <div className="section-title"><span>{kicker}</span><h2>{title}</h2></div>}

function ProductCard({product}:{product:typeof products[number]}){return <article className="product-card"><img src={product.image} alt={`${product.name} 官方或既有研究圖片`}/><div><span className="product-day">{product.day}</span><Stars n={product.rating}/><h3>{product.name}</h3><p className="jp-name">{product.jp}</p><dl><div><dt>建議商店</dt><dd>{product.store}</dd></div><div><dt>大約價格</dt><dd>{product.price}</dd></div></dl><External href={product.map}>繁中 Google Maps</External><small>價格與庫存以旅行日現場為準</small></div></article>}

function DiningCard({item}:{item:typeof diningCards[number]}){return <article className="food-card"><img src={item.image} alt={`${item.name} 既有研究參考圖片`}/><div><span>{item.day} · 建議用餐</span><h3>{item.name}</h3><b>{item.dish}</b><dl><div><dt>價格</dt><dd>{item.price}</dd></div><div><dt>排隊</dt><dd>{item.queue}</dd></div><div><dt>預約</dt><dd>{item.reserve}</dd></div></dl><External href={item.map}>繁中 Google Maps</External><small>先生不吃牛：請確認牛肉與牛高湯。</small></div></article>}

function RouteMapSection({dayId}:{dayId:number}){const ids=venueByDay[dayId]||[];if(!ids.length)return null;return <><SectionTitle kicker="ROUTE MAPS" title="園區繁中路線圖"/><div className="venue-route-list">{ids.map(id=><VenueRoute key={id} venue={routeVenues.find(v=>v.id===id)!}/>)}</div></>}

function VenueRoute({venue}:{venue:RouteVenue}){const [mode,setMode]=useState<"full"|"short">("full");const steps=mode==="full"?venue.full:venue.short;return <article className="venue-route-card"><div className="venue-route-head"><div><span>本站繁中旁註 · 非園方發布</span><h3>{venue.title}</h3><p>{venue.meta}</p></div><External href={venue.official}>官方地圖</External></div><div className="route-toggle"><button className={mode==="full"?"active":""} onClick={()=>setMode("full")}>完整版</button><button className={mode==="short"?"active":""} onClick={()=>setMode("short")}>時間不足版</button></div>{venue.mapImage&&<div className="map-overlay"><img src={venue.mapImage} alt={`${venue.title} 官方園區圖`}/>{venue.points?.map((p,i)=><span key={`${p.label}-${i}`} className={`map-pin ${p.kind||""}`} style={{left:`${p.x}%`,top:`${p.y}%`}}>{p.label}</span>)}</div>}{venue.id==="aeon"&&<div className="aeon-schematic"><section><b>1F</b><span>南：mont-bell 34</span><span>西：Drug／H&amp;BC</span><span>北：Loft 48・MEGA 51</span><i>洗手間・上樓 ⇧</i></section><section><b>2F</b><span>北：MUJI 244</span><span>未來屋 247</span><span>Dream Capsule 260</span><i>回集合入口 ⇩</i></section></div>}{venue.secondImage&&<details className="second-floor"><summary>查看 Outlet 2F 官方繁中樓層圖</summary><img src={venue.secondImage} alt="Jazz Dream Outlet 2F 官方繁中樓層圖"/><p>LeSportsac 2490a · ACE 11200 · mont-bell 2240 · LEGO Store 2540</p></details>}<div className="route-flow" aria-label={`${venue.title}${mode==="full"?"完整版":"時間不足版"}路線`}>{steps.map((step,i)=><div key={`${step}-${i}`}><span>{i===0?"起":i===steps.length-1?"終":String(i+1).padStart(2,"0")}</span><b>{step}</b>{i<steps.length-1&&<i>→</i>}</div>)}</div><div className="route-legend"><span>● 景點／商店</span><span>◆ 餐廳／洗手間</span><span>◎ 集合點</span><span>↩ 最後撤退路線</span></div></article>}

function DayView({day,checked,toggle,expanded,setExpanded,showReplan,setShowReplan,now,setNow,meeting,setMeeting,wait,setWait,replan}:{day:Day;checked:Record<string,boolean>;toggle:(k:string)=>void;expanded:string|null;setExpanded:(v:string|null)=>void;showReplan:boolean;setShowReplan:(v:boolean)=>void;now:string;setNow:(v:string)=>void;meeting:string;setMeeting:(v:string)=>void;wait:number;setWait:(v:number)=>void;replan:{must:string[];optional:string[];omit:string[];latest:string}}){
  return <section className="day-page">
    <div className="day-hero" style={{backgroundImage:`linear-gradient(180deg,rgba(8,26,42,.05),rgba(8,26,42,.86)),url(${day.hero})`}}><button className="back" onClick={()=>history.back()} aria-label="返回">‹</button><div><span className="pill light">DAY {day.id} · {day.date}</span><h2>{day.title}</h2><p>{day.area}</p></div></div>
    <div className="day-body">
      <div className="dashboard"><section><span>下一個活動</span><b>{day.next}</b></section><section><span>集合</span><b>{day.meeting}</b></section><section><span>預估花費</span><b>{day.spend}</b></section><section><span>天氣 · 預留</span><b>—° · 降雨 —%</b></section></div>
      <div className="action-row"><External href={day.maps[0].url} className="primary">⌖ 今日 Google Maps</External><button className="button secondary" onClick={()=>setShowReplan(!showReplan)}>↻ 實際時間重排</button></div>
      {showReplan&&<section className="replan"><div className="replan-head"><div><span>TRIP RESCUE</span><h2>現在來得及玩什麼？</h2></div><button onClick={()=>setShowReplan(false)}>×</button></div><div className="form-grid"><label>現在時間<input type="time" value={now} onChange={e=>setNow(e.target.value)}/></label><label>最晚集合<input type="time" value={meeting} onChange={e=>setMeeting(e.target.value)}/></label><label className="wide">主要設施等待時間 <b>{wait} 分</b><input type="range" min="0" max="120" step="5" value={wait} onChange={e=>setWait(Number(e.target.value))}/></label></div><div className="plan-output"><PlanCol type="keep" title="必須保留" items={replan.must}/><PlanCol type="maybe" title="有時間再做" items={replan.optional}/><PlanCol type="skip" title="建議省略" items={replan.omit}/></div><p className="latest">最晚返回：<b>{replan.latest}</b></p></section>}
      <SectionTitle kicker="TOP THREE" title="今日三件必做"/><div className="must-list compact">{day.highlights.map((x,i)=><label key={x} className={checked[`d${day.id}-h${i}`]?"done":""}><input type="checkbox" checked={!!checked[`d${day.id}-h${i}`]} onChange={()=>toggle(`d${day.id}-h${i}`)}/><span className="number">0{i+1}</span><b>{x}</b></label>)}</div>
      <SectionTitle kicker="BEST ROUTE" title="PDF 原始順序＋補充動線"/><div className="route"><div className="route-line"/>{day.route.map((r,i)=><div key={r}><span>{i+1}</span><p><b>{r}</b>{i===0&&<small>PDF 主行程起點</small>}</p></div>)}</div>
      <RouteMapSection dayId={day.id}/>
      <SectionTitle kicker="PLACES" title="景點與設施"/><div className="stop-list">{day.stops.map((s,i)=>{const key=`d${day.id}-s${i}`,open=expanded===key;return <article className="stop-card" key={s.name}><img src={s.image} alt={s.name}/><div className="stop-content"><div className="stop-top"><div><Stars n={s.rating.length}/><h3>{s.name}</h3><p>{s.meta}</p></div><label className="check-circle"><input type="checkbox" checked={!!checked[key]} onChange={()=>toggle(key)}/><span>✓</span></label></div><div className="fit"><span>9歲：{s.child}</span><span>全家：{s.family}</span><span>排隊：{s.queue}</span></div><button className="expand" onClick={()=>setExpanded(open?null:key)}>{open?"收起":"看攻略"}<span>{open?"−":"＋"}</span></button>{open&&<div className="detail"><p>{s.detail}</p><div className="detail-actions">{s.map&&<External href={s.map}>Google Maps</External>}{s.official&&<External href={s.official}>官方地圖</External>}</div></div>}</div></article>})}</div>
      {(day.officialMaps?.length||day.official)&&<section className="official-map"><div><span>OFFICIAL MAP</span><h2>Google Maps／官方圖／中文路線圖互相對照</h2><p>Google Maps 找入口；園內看官方圖；實際順序看上方繁中旁註。</p></div><div className="official-links">{day.officialMaps?.map(m=><div key={m.name}><External href={m.url}>{m.name}</External><small>{m.note}</small></div>)||<External href={day.official!} className="primary">開啟官方地圖</External>}</div></section>}
      <SectionTitle kicker="SHOPPING" title="今日購物優先級"/><section className="rank-list">{day.shopping.map(([s,x])=><div key={x}><Stars n={s}/><b>{x}</b><small>{s===5?"必買":s===4?"值得買":"有時間再買"}</small></div>)}</section>{products.some(p=>p.day===`D${day.id}`)&&<div className="product-grid">{products.filter(p=>p.day===`D${day.id}`).map(p=><ProductCard key={p.name} product={p}/>)}</div>}
      <SectionTitle kicker="LOCAL FOOD" title="這趟真正吃得到"/><div className="food-grid">{diningCards.filter(x=>x.day===`D${day.id}`).map(x=><DiningCard key={x.name} item={x}/>)}</div><details className="notes dining-notes"><summary>用餐備案與特殊情況 <span>＋</span></summary>{day.dining.map(x=><p key={x.name}><b>{x.name}</b>：{x.note}</p>)}</details>
      <SectionTitle kicker="CHECK BEFORE LEAVING" title="今日 Checklist"/><div className="checklist">{day.checklist.map((x,i)=>{const k=`d${day.id}-c${i}`;return <label key={x} className={checked[k]?"done":""}><input type="checkbox" checked={!!checked[k]} onChange={()=>toggle(k)}/><span>✓</span><b>{x}</b></label>})}</div>
      <details className="notes"><summary>今日注意事項與特殊情況 <span>＋</span></summary>{day.notes.map(n=><p key={n}>• {n}</p>)}</details>
      <SectionTitle kicker="NAVIGATE" title="今日所有地圖"/><div className="map-list">{day.maps.map(m=><External key={m.name} href={m.url}><span className="map-day">⌖</span><b>{m.name}</b></External>)}</div>
    </div>
  </section>
}

function PlanCol({type,title,items}:{type:string;title:string;items:string[]}){return <section className={type}><span>{type==="keep"?"✓":type==="maybe"?"＋":"−"}</span><div><b>{title}</b>{items.length?items.map(x=><p key={x}>{x}</p>):<p>目前沒有</p>}</div></section>}
