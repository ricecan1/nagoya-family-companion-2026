"use client";

import { useEffect, useMemo, useState } from "react";
import MapLightbox from "./MapLightbox";
import LegolandImageViewer from "./LegolandImageViewer";
import { SakaeEveningEntry, SakaeWalkOverlay, type PlaceId } from "./Day3SakaeWalk";
import { ParentsMustBuyItineraryCard } from "./ParentsMustBuy";
import { DayWeather, JourneyWeather } from "./WeatherPanel";

type Stop = { name: string; meta: string; image: string; rating: string; child: string; family: string; queue: string; detail: string; facts?:{label:string;value:string}[]; warning?:string; map?: string; official?: string; fixed?: boolean };
type Day = { id: number; date: string; title: string; area: string; hero: string; next: string; meeting: string; highlights: string[]; buy: string; eat: string; spend: string; lodging:{origin:string;night:string;transfer:string}; route: string[]; stops: Stop[]; shopping: [number,string][]; dining: {name:string; note:string}[]; notes: string[]; maps: {name:string; url:string}[]; official?: string; officialMaps?: {name:string; url:string; note:string}[]; checklist: string[] };

const gm = (q: string) => `https://www.google.com/maps/search/?api=1&hl=zh-TW&query=${encodeURIComponent(q)}`;

const days: Day[] = [
  { id:1,date:"8/9 SUN",title:"名古屋中部國際機→機場飯店~機場便利商店自由購買晚餐",area:"中部國際機場 → Comfort Hotel",hero:"/images/day1/comfort_exterior.jpg",next:"抵達後跟緊領隊集合",meeting:"依領隊公告",highlights:["完成入境與取行李","買好 D2 水與補給","回飯店整理明日小包"],buy:"水、早餐後備與 D2 隨身補給",eat:"機場快速非牛餐／便利商店",spend:"約 ¥1,000–2,000／人",lodging:{origin:"中部國際機場",night:"Comfort 中部國際空港飯店（或同級）",transfer:"機場步行連通／依領隊帶隊"},route:["中部國際機場入境・取行李","團體集合","機場飯店入住","機場便利商店自由購買晚餐","整理 D2 小包"],
    stops:[
      {name:"中部國際機場 T1｜中部国際空港 第1ターミナル",meta:"45–75 分鐘",image:"/images/day1/comfort_access_map.jpg",rating:"★★★★★",child:"適合",family:"適合",queue:"依入境人流",detail:"先完成入境、行李與團體集合。不要在未確認集合時間前分散購物。",map:gm("中部國際機場 第一航廈 中部国際空港 第1ターミナル")},
      {name:"Comfort Hotel 中部國際機場｜コンフォートホテル中部国際空港",meta:"入住後 20–30 分鐘整理",image:"/images/day1/comfort_exterior.jpg",rating:"★★★★",child:"適合",family:"適合",queue:"不需排隊",detail:"隔日早餐 06:00 起。先把 D2 水、帽子、防曬與行動電源裝進小包。",map:gm("Comfort Hotel 中部國際機場 コンフォートホテル中部国際空港")}
    ],shopping:[[5,"D2 飲水與隨身補給"],[4,"機場限定小點心"],[3,"臨時缺少的旅行用品"]],dining:[{name:"機場快速非牛餐",note:"最適合 D1；不需預約，以不耽誤集合為原則。"},{name:"Lawson／FamilyMart",note:"晚到最穩定；先生可自行確認成分，避開牛肉便當。"}],notes:["餐廳是否來得及，以實際抵達及集合時間為準。","20:45 後建議分工或直接便利商店。"],maps:[{name:"中部國際機場 T1｜中部国際空港 第1ターミナル",url:gm("中部國際機場 第一航廈 中部国際空港 第1ターミナル")},{name:"Comfort Hotel｜コンフォートホテル中部国際空港",url:gm("Comfort Hotel 中部國際機場 コンフォートホテル中部国際空港")},{name:"Lawson｜ローソン 中部国際空港店",url:gm("Lawson ローソン 中部国際空港 第1ターミナル")},{name:"FamilyMart｜ファミリーマート セントレア店",url:gm("FamilyMart ファミリーマート セントレア アクセスプラザ")}],checklist:["跟領隊確認集合點","買水與 D2 補給","充好手機與行動電源","準備 D2 小包"] },
  { id:2,date:"8/10 MON",title:"晨喚 / 鈴鹿賽道樂園 / 永旺夢樂城鈴鹿",area:"Comfort 中部國際空港 → 鈴鹿賽道樂園（10:00 入園｜16:30 離園）→ 永旺夢樂城鈴鹿 → Suzuka Circuit Hotel",hero:"/images/suzuka/circuit_challenger.jpg",next:"10:00 大門／遊客服務中心入園",meeting:"10:00 入園｜16:30 離園",highlights:["Putti Town 親子低刺激設施","The Dining Circuit 午餐＋室內冷氣休息","本田賽車展覽館＋賽車場摩天輪"],buy:"合力他命 EX、百草丸、扭蛋",eat:"The Dining Circuit 午餐／AEON 順路非牛餐",spend:"園內餐飲與 AEON 購物依實際選擇",lodging:{origin:"Comfort 中部國際空港飯店（D1 住宿）",night:"Suzuka Circuit Hotel（或同級）",transfer:"團體遊覽車約 80–100 分；以當日交通與領隊公告為準"},route:["10:00–10:15 大門／遊客服務中心","10:15–11:20 Putti Town","11:20–11:40 小小城鎮駕照中心","11:40–12:30 Mobi Park","12:30–13:25 The Dining Circuit","13:30–14:15 Moto Field","14:25–15:20 GP Field","15:30–16:00 Adventure Village｜時間足夠才前往","16:00–16:30 商店／洗手間／集合離園"],
    stops:[
      {name:"1｜10:00–10:15 大門／遊客服務中心",meta:"快速整理、確認設施開放與等待時間",image:"/images/suzuka/circuit_challenger.jpg",rating:"★★★★★",child:"適合",family:"全家先集合",queue:"不先逛商店",detail:"快速整理、確認設施開放與等待時間，不先逛商店。",map:gm("鈴鹿サーキットパーク メインゲート")},
      {name:"2｜10:15–11:20 Putti Town",meta:"優先：3 測試飛行員・1 酷奇拉駕校・2 滴答電車",image:"/images/suzuka/circuit_challenger.jpg",rating:"★★★★★",child:"優先安排",family:"三項選兩項即可",queue:"單項約 25–30 分鐘為上限",detail:"優先安排 3 測試飛行員、1 酷奇拉駕校、2 滴答電車。若單項等待超過約 25–30 分鐘，三項選兩項即可。"},
      {name:"3｜11:20–11:40 小小城鎮駕照中心",meta:"短暫拍照、休息",image:"/images/suzuka/circuit_challenger.jpg",rating:"★★★★",child:"依女兒體力",family:"可縮短或略過",queue:"不排長體驗",detail:"短暫拍照、休息；若前一區排隊較久，可縮短或略過。"},
      {name:"4｜11:40–12:30 Mobi Park",meta:"15 夢想卡丁-R・16 節能競賽-1・14 進化越野-X",image:"/images/suzuka/dream_r.jpg",rating:"★★★★★",child:"依年齡與身高",family:"三項選一至兩項",queue:"不追求全部完成",detail:"建議 15 夢想卡丁-R、16 節能競賽-1、14 進化越野-X。三項選一至兩項，不追求全部完成。"},
      {name:"5｜12:30–13:25 The Dining Circuit",meta:"午餐＋主要室內冷氣休息",image:"/images/suzuka/circuit_challenger.jpg",rating:"★★★★★",child:"適合",family:"保留約 50–55 分鐘",queue:"不要壓縮",detail:"午餐＋主要室內冷氣休息，保留約 50–55 分鐘，不要壓縮。",map:gm("THE DINING 鈴鹿サーキット")},
      {name:"6｜13:30–14:15 Moto Field",meta:"18 兒童摩托訓練營・19 職業小摩托",image:"/images/suzuka/acro_bike.jpg",rating:"★★★★",child:"依身高與年齡",family:"兩項擇一為主",queue:"依現場規定調整",detail:"建議 18 兒童摩托訓練營、19 職業小摩托。兩項擇一為主，依身高、年齡及現場規定調整。"},
      {name:"7｜14:25–15:20 GP Field",meta:"26 本田賽車展覽館・27 賽車場摩天輪",image:"/images/suzuka/circuit_challenger.jpg",rating:"★★★★★",child:"展覽館與摩天輪適合",family:"下午室內休息",queue:"未預約項目不列入",detail:"優先安排 26 本田賽車展覽館、27 賽車場摩天輪。本田賽車展覽館作為下午室內冷氣休息點。28 賽道挑戰者未預約，不列入。29、30 不列入。"},
      {name:"8｜15:30–16:00 Adventure Village｜時間足夠才前往",meta:"22 豬塚疾馳冒險・23 險境冒險船",image:"/images/suzuka/circuit_challenger.jpg",rating:"★★★★",child:"累了直接略過",family:"最多選一項",queue:"延誤或太熱直接略過",detail:"可考慮 22 豬塚疾馳冒險、23 險境冒險船，最多選一項；若前面延誤、天氣太熱或女兒累了，直接略過。21、25 不列入。"},
      {name:"9｜16:00–16:30 商店／洗手間／集合離園",meta:"16:00 後不再排新設施",image:"/images/suzuka/circuit_challenger.jpg",rating:"★★★★★",child:"洗手間與整隊",family:"16:30 準時離園",queue:"不再排新設施",detail:"16:00 後不再排新設施，16:30 準時離園。"},
      {name:"永旺夢樂城鈴鹿｜イオンモール鈴鹿",meta:"30／60／90 分鐘版本",image:"/images/aeon/alinamin_ex_plus.webp",rating:"★★★★★",child:"扭蛋很適合",family:"可分工",queue:"不用排設施",detail:"先藥妝與扭蛋，再依剩餘時間選 Loft、無印、mont-bell、MEGA SPORTS；集合前保留 15 分鐘。",map:gm("永旺夢樂城鈴鹿 イオンモール鈴鹿")}
    ],shopping:[[5,"合力他命 EX、百草丸、扭蛋"],[4,"mont-bell 折傘、CEZANNE、吉伊卡哇書籍"],[3,"無印旅行小物、MEGA SPORTS"]],dining:[{name:"The Dining Circuit",note:"D2 園內午餐與主要室內冷氣休息點，保留約 50–55 分鐘，不要壓縮。"},{name:"AEON 美食區",note:"僅停留時間足夠才吃，保留購物與 15 分鐘回程。"}],notes:["園區停留時間為 10:00–16:30，以親子可玩、刺激度較低及能穿插室內冷氣休息的設施為主。","實際順序依當日開放狀況、女兒體力及官方電子地圖等待時間彈性調整。","16:00 後不再排新設施，16:30 準時離園。","時間不足時優先保留 Putti Town、The Dining Circuit、本田賽車展覽館、賽車場摩天輪。","Mobi Park、Moto Field 視等待時間調整；最先縮短或略過小小城鎮駕照中心長停留、Adventure Village。"],maps:[{name:"D2 出發飯店｜Comfort 中部國際空港",url:gm("Comfort Hotel 中部國際機場 コンフォートホテル中部国際空港")},{name:"鈴鹿賽道樂園｜10:00 入園・16:30 離園",url:gm("鈴鹿賽車場樂園 鈴鹿サーキットパーク")},{name:"鈴鹿官方電子地圖｜即時位置與等待時間",url:"https://platinumaps.jp/d/suzukacircuit_park?floor=G"},{name:"永旺夢樂城鈴鹿｜イオンモール鈴鹿",url:gm("永旺夢樂城鈴鹿 イオンモール鈴鹿")},{name:"D2 入住飯店｜鈴鹿サーキットホテル",url:gm("鈴鹿賽車場飯店 鈴鹿サーキットホテル")}],official:"/assets/maps/suzuka-mp-guide-zh.pdf",officialMaps:[{name:"開啟鈴鹿官方完整 PDF 地圖",url:"/assets/maps/suzuka-mp-guide-zh.pdf",note:"原始繁體中文 2 頁 PDF"},{name:"鈴鹿官方電子地圖",url:"https://platinumaps.jp/d/suzukacircuit_park?floor=G",note:"查看園區位置及當下設施資訊"},{name:"AEON 官方樓層圖",url:"https://suzuka.aeonmall.jp/floormap",note:"官方互動圖為日文；本站另有繁中路線圖"}],checklist:["10:00 大門／遊客服務中心入園","Putti Town 單項超過約 25–30 分鐘則三項選兩項","小小城鎮駕照中心可縮短或略過","Mobi Park 三項選一至兩項","The Dining Circuit 午餐與室內冷氣休息 50–55 分鐘","Moto Field 兩項擇一為主","本田賽車展覽館室內休息＋賽車場摩天輪","Adventure Village 時間足夠才前往，最多選一項","16:00 後不再排新設施","16:30 準時離園","AEON 集合前保留 15 分鐘"] },
  { id:3,date:"8/11 TUE",title:"晨喚 / 甲賀之里,忍術村 / 伊賀流忍者博物館 / 上野城",area:"Suzuka Circuit Hotel → 甲賀之里忍術村 → 伊賀流忍者博物館 → 上野城 → Hilton Nagoya",hero:"/images/day3/iga_ninja_show.jpg",next:"先確認伊賀忍者秀場次",meeting:"依領隊公告；每段預留回程",highlights:["甲賀忍者修行","伊賀忍者秀","登城與忍者小物"],buy:"伊賀限定忍者小物",eat:"味噌煮込みうどん／手羽先",spend:"表演 3 人 ¥1,800（若團費未含）",lodging:{origin:"Suzuka Circuit Hotel（D2 住宿）",night:"名古屋希爾頓（或同級）",transfer:"團體遊覽車至甲賀約 55–75 分；以交通為準"},route:["Suzuka Circuit Hotel 出發","甲賀之里忍術村","伊賀流忍者博物館","館內忍者秀（補充活動）","上野城","名古屋希爾頓入住／附近晚餐"],
    stops:[
      {name:"甲賀之里忍術村｜甲賀の里 忍術村",meta:"45／75／100 分鐘版本",image:"/maps/koka_official_facilities_header.jpg",rating:"★★★★",child:"很適合",family:"適合",queue:"視團體時間",detail:"先完成核心忍者修行；手裏劍體驗約 ¥500，時間短時省略散步支線。",map:gm("甲賀之里忍術村 甲賀の里 忍術村"),official:"/maps/koka_official_site_map.jpg"},
      {name:"伊賀流忍者博物館｜伊賀流忍者博物館",meta:"45–60 分鐘",image:"/images/day3/iga_ninja_house.jpg",rating:"★★★★★",child:"很適合",family:"適合",queue:"值得",detail:"先依表演時間決定博物館與城的順序，避免錯過忍者秀。",map:gm("伊賀流忍者博物館")},
      {name:"忍者秀",meta:"約 30 分鐘",image:"/images/day3/iga_ninja_show.jpg",rating:"★★★★★",child:"很適合",family:"適合",queue:"值得，先看場次",detail:"研究時參考場次 10:45／11:45／13:30／15:00；當日仍以現場公告為準。",fixed:true},
      {name:"上野城｜伊賀上野城",meta:"30–45 分鐘",image:"/images/day3/iga_museum_shop.jpg",rating:"★★★★",child:"適合",family:"適合",queue:"有時間再進",detail:"PDF 主順序為博物館後前往上野城；忍者秀是館內補充活動。",map:gm("上野城 伊賀上野城")}
    ],shopping:[[5,"伊賀小型限定忍者商品"],[4,"忍者 T-shirt／書籤／圖書"],[3,"甲賀小紀念品"]],dining:[{name:"山本屋本店 味噌煮込みうどん",note:"最適合 D3 Hilton 附近；不硬性預約，點餐時確認湯底是否含牛。"},{name:"世界の山ちゃん 手羽先",note:"最適合 D3 晚到備案；抵達時間確定後再決定是否預約，共食菜確認牛肉。"}],notes:["忍者秀場次屬可能變動資訊，以當日官方公告為準。","登城階梯與步行量較多，體力不足先保留秀與博物館。"],maps:[{name:"D3 出發飯店｜Suzuka Circuit Hotel",url:gm("鈴鹿サーキットホテル")},{name:"甲賀之里忍術村｜甲賀の里 忍術村",url:gm("甲賀之里忍術村 甲賀の里 忍術村")},{name:"伊賀流忍者博物館",url:gm("伊賀流忍者博物館")},{name:"上野城｜伊賀上野城",url:gm("上野城 伊賀上野城")},{name:"D3 入住飯店｜名古屋希爾頓",url:gm("名古屋希爾頓 ヒルトン名古屋")}],official:"/maps/iga_city_ninja_route_official.pdf",checklist:["先拍下當日忍者秀時間","確認團費是否含表演","表演前 15 分鐘回場地","晚餐確認非牛選項"] },
  { id:4,date:"8/12 WED",title:"晨喚 / 名古屋 LEGO 樂園 / 名古屋市科學館",area:"名古屋希爾頓 → LEGOLAND Japan（09:00–15:00）→ 名古屋市科學館 → 名古屋希爾頓",hero:"/images/legoland/summer_2026.webp",next:"09:00 入園 → 駕駛學校",meeting:"15:00 集合離園",highlights:["必玩前半：駕駛學校／海岸巡邏總部／凱的空中射擊","必玩中段：水花大戰／失落王國／潛水艇探險","必玩收尾：迷你大陸"],buy:"大商店購買限定積木",eat:"午餐／積木薯條",spend:"導遊確認不需購買 Pass；午餐與購物依實際選擇",lodging:{origin:"名古屋希爾頓（D3 住宿）",night:"名古屋希爾頓（或同級）",transfer:"團體遊覽車約 30–45 分；09:00 入園、15:00 集合離園"},route:["名古屋希爾頓出發","LEGOLAND Japan 09:00 入園","駕駛學校","海岸巡邏總部","城市機場","凱的空中射擊","騎士王國拍照（不玩雲霄飛車）","水花大戰","失落王國","潛水艇探險","午餐／積木薯條","迷你大陸","樂高工廠","瞭望塔（有空再玩）","大商店購買限定積木","15:00 集合離園","名古屋市科學館","返回名古屋希爾頓"],
    stops:[
      {name:"駕駛學校｜Driving School",meta:"主線 01｜必玩",image:"/images/legoland/driving_school.webp",rating:"★★★★★",child:"9 歲最適合",family:"家長觀賞拍照",queue:"第一站保留",detail:"09:00 入園後第一站直接前往；完成後依新版路線續走海岸巡邏總部。",map:gm("駕駛學校 ドライビング・スクール 名古屋樂高樂園 レゴランド・ジャパン")},
      {name:"海岸巡邏總部｜Coast Guard HQ",meta:"主線 02｜必玩",image:"/images/legoland/coast_guard.webp",rating:"★★★★★",child:"適合",family:"適合",queue:"主線保留",detail:"駕駛學校後接續體驗，不再使用舊版「超過 20 分鐘就跳過」規則。"},
      {name:"城市機場｜City Airport",meta:"主線 03｜建議",image:"/images/legoland/summer_2026.webp",rating:"★★★★",child:"適合",family:"適合",queue:"依現場等候",detail:"海岸巡邏總部後順路前往，再銜接凱的空中射擊。"},
      {name:"凱的空中射擊｜Kai's Sky Masters",meta:"主線 04｜必玩",image:"/images/legoland/summer_2026.webp",rating:"★★★★★",child:"很適合",family:"適合",queue:"主線保留",detail:"完成城市機場後前往，是新版路線的必玩設施。"},
      {name:"騎士王國拍照",meta:"主線 05｜有空再玩",image:"/images/legoland/summer_2026.webp",rating:"★★★",child:"拍照適合",family:"全家合照",queue:"只拍照",detail:"只安排拍照，不玩 The Dragon 或 Dragon’s Apprentice 雲霄飛車。"},
      {name:"水花大戰｜Splash Battle",meta:"主線 06｜必玩",image:"/images/legoland/summer_2026.webp",rating:"★★★★★",child:"很適合",family:"適合",queue:"主線保留",detail:"騎士王國拍照後前往，完成後依序走失落王國與潛水艇探險。"},
      {name:"失落王國｜Lost Kingdom Adventure",meta:"主線 07｜必玩",image:"/images/legoland/lost_kingdom.webp",rating:"★★★★★",child:"很適合",family:"很適合",queue:"主線保留",detail:"新版順序為先失落王國，再前往潛水艇探險。"},
      {name:"潛水艇探險｜Submarine Adventure",meta:"主線 08｜必玩",image:"/images/legoland/submarine.webp",rating:"★★★★★",child:"很適合",family:"很適合",queue:"主線保留",detail:"失落王國後接續體驗；完成後安排午餐／積木薯條。"},
      {name:"午餐／積木薯條",meta:"主線 09｜建議",image:"/images/legoland/summer_2026.webp",rating:"★★★★",child:"適合",family:"適合",queue:"快速補給",detail:"依新版路線在潛水艇探險後用餐；積木薯條列為建議，接著前往迷你大陸。"},
      {name:"迷你大陸｜Miniland",meta:"主線 10｜必玩",image:"/images/legoland/summer_2026.webp",rating:"★★★★★",child:"很適合",family:"很適合",queue:"主線保留",detail:"午餐後前往，是新版路線的最後一項必玩。"},
      {name:"樂高工廠｜LEGO Factory Tour",meta:"主線 11｜建議",image:"/images/legoland/factory_tour.webp",rating:"★★★★",child:"很適合",family:"適合",queue:"依現場等候",detail:"迷你大陸後前往；完成後只有時間足夠才玩瞭望塔。"},
      {name:"瞭望塔｜Observation Tower",meta:"主線 12｜有空再玩",image:"/images/legoland/summer_2026.webp",rating:"★★★",child:"適合",family:"適合",queue:"時間足夠才玩",detail:"不得壓縮大商店購物與 15:00 集合；時間不足直接略過。"},
      {name:"大商店／限定積木｜The Big Shop",meta:"主線 13｜建議",image:"/images/legoland/summer_tshirt.webp",rating:"★★★★",child:"可挑限定積木",family:"可分工",queue:"離園前購買",detail:"最後集中購買限定積木，完成後 15:00 到集合點離園。",map:gm("ビッグ・ショップ レゴランド・ジャパン")},
      {name:"名古屋市科學館｜名古屋市科学館",meta:"15:00 離園後依團體安排",image:"/maps/nagoya_science_official_floor_overview.jpg",rating:"★★★★",child:"適合",family:"適合",queue:"下午團體行程",detail:"LEGOLAND 於 15:00 集合離園後，再依領隊公告前往名古屋市科學館。",map:gm("名古屋市科學館 名古屋市科学館"),official:"/maps/nagoya_science_official_floor_overview.jpg"}
    ],shopping:[[4,"大商店／限定積木"]],dining:[{name:"午餐／積木薯條",note:"新版主線第 9 站；在潛水艇探險後、迷你大陸前快速用餐。"}],notes:["LEGOLAND 停留時間固定為 09:00–15:00，導遊已確認不需要購買 Pass。","主線依 route_new 前進；現場延誤時優先保留七項必玩，彈性項目不得影響 15:00 集合。","The Dragon、Dragon’s Apprentice、Flying NINJAGO 與旋轉衝浪類設施不玩。"],maps:[{name:"D4 出發／入住飯店｜名古屋希爾頓",url:gm("名古屋希爾頓 ヒルトン名古屋")},{name:"LEGOLAND Japan｜09:00 入園、15:00 集合離園",url:gm("名古屋樂高樂園 レゴランド・ジャパン")},{name:"名古屋市科學館｜名古屋市科学館",url:gm("名古屋市科學館 名古屋市科学館")}],checklist:["09:00 準時入園","先完成駕駛學校與海岸巡邏總部","保留凱的空中射擊與水花大戰","失落王國後再玩潛水艇探險","午餐／積木薯條後前往迷你大陸","樂高工廠後視時間決定瞭望塔","大商店購買限定積木","15:00 集合離園","不購買 Pass、不玩四類排除設施"] },
  { id:5,date:"8/13 THU",title:"晨喚 / 長島三井 OUTLET / 南知多海濱樂園 / 中部名古屋國際機場",area:"名古屋希爾頓 → 長島三井 OUTLET → 南知多海濱樂園 → 中部名古屋國際機場",hero:"/images/day5/penguin_photo.jpg",next:"13:50 企鵝拍照（不可移動）",meeting:"16:43 開始返回；17:00 集合",highlights:["兩小時精準找 MK 大包","企鵝拍照＋摸海豚","莉卡娃娃屋必保留"],buy:"MK 大包、包款備案、海洋限定小物",eat:"早餐吃飽，不安排 Outlet 坐下吃",spend:"固定體驗全家 ¥2,500＋購物",lodging:{origin:"名古屋希爾頓（D4 住宿）",night:"返台；不住宿",transfer:"團體遊覽車至 Outlet 約 40–55 分；以交通為準"},route:["名古屋希爾頓出發","長島三井 OUTLET（10:00–12:00）","南知多海濱樂園（13:30–17:00）","園內固定活動與玩具王國為補充動線","中部名古屋國際機場"],
    stops:[
      {name:"Michael Kors 女裝｜マイケル・コース",meta:"10:00–10:40",image:"/images/day5/michael_kors_store.jpg",rating:"★★★★★",child:"可陪同",family:"可分工",queue:"第一站直達",detail:"直接詢問大包、可放旅行用品的容量與折扣；若無合適款，不要停留過久。",map:gm("Michael Kors 女裝 マイケル・コース 三井 OUTLET PARK 爵士之夢長島 ジャズドリーム長島")},
      {name:"LeSportsac／ACE",meta:"10:40–11:10",image:"/images/day5/lesportsac_store.png",rating:"★★★★",child:"可陪同",family:"可分工",queue:"MK 後備案",detail:"園區未確認有 Kipling 官方店，以 LeSportsac、ACE 作猴子包功能型替代。"},
      {name:"企鵝拍照",meta:"13:50 固定｜¥1,000／組",image:"/images/day5/penguin_photo.jpg",rating:"★★★★★",child:"很適合",family:"全家合照",queue:"已預約優先",detail:"不可移動。13:30 抵達後先去活動區，不先逛商店。",fixed:true},
      {name:"摸海豚",meta:"14:15 固定｜¥500／人",image:"/images/day5/dolphin_touch.jpg",rating:"★★★★★",child:"很適合",family:"全家參加",queue:"已預約優先",detail:"不可移動。企鵝拍照後直接依園區動線前往海豚活動區。",fixed:true},
      {name:"莉卡娃娃屋",meta:"約 30–45 分鐘",image:"/images/day5/licca_house.jpg",rating:"★★★★★",child:"很適合",family:"適合",queue:"必保留",detail:"建議 14:45 前後進入；小孩不愛幼兒玩具，因此玩具王國只保留莉卡與適齡內容。"},
      {name:"海豚秀／水族館｜イルカショー",meta:"剩餘時間彈性安排",image:"/images/day5/dolphin_show.jpg",rating:"★★★★",child:"適合",family:"適合",queue:"看當日場次",detail:"只有官方當日有合適的午後場次才排；延誤時依序刪除 Treasure、部分水族館與購物，不刪莉卡。",map:gm("南知多海濱樂園 南知多ビーチランド おもちゃ王国")}
    ],shopping:[[5,"Michael Kors 大包"],[4,"LeSportsac／ACE、機場伴手禮"],[3,"服裝、mont-bell、托特包"]],dining:[{name:"Outlet 不坐下吃午餐",note:"早餐吃飽，僅買可帶走的小點或飲料；12:00 準時離開。"},{name:"機場晚餐／輕食",note:"最適合 D5，但以 19:55 航班與團體流程為準。"}],notes:["10:00–12:00 只有兩小時，11:35 停止瀏覽、11:50 回集合點。","13:50 與 14:15 已預約，不可重排。","16:43 必須開始往集合點，17:00 全員到齊。"],maps:[{name:"D5 出發飯店｜名古屋希爾頓",url:gm("名古屋希爾頓 ヒルトン名古屋")},{name:"三井 OUTLET PARK 爵士之夢長島｜ジャズドリーム長島",url:gm("三井 OUTLET PARK 爵士之夢長島 三井アウトレットパーク ジャズドリーム長島")},{name:"Michael Kors 女裝｜マイケル・コース",url:gm("Michael Kors 女裝 マイケル・コース 三井 OUTLET PARK 爵士之夢長島 ジャズドリーム長島")},{name:"南知多海濱樂園・玩具王國｜南知多ビーチランド・おもちゃ王国",url:gm("南知多海濱樂園 南知多ビーチランド おもちゃ王国")},{name:"Centrair 銘品館／伴手禮館",url:gm("セントレア銘品館 中部国際空港")},{name:"中部國際機場｜中部国際空港 セントレア",url:gm("中部國際機場 中部国際空港 セントレア")}],official:"/maps/minamichita_official.png",officialMaps:[{name:"網站內查看 Jazz Dream 官方繁中樓層指南",url:"/maps/mitsui_outlet_official.pdf",note:"官方樓層指南原檔"},{name:"網站內查看南知多官方園區圖",url:"/maps/minamichita_official.png",note:"Beachland 與玩具王國共用官方原圖"}],checklist:["10:00 直衝 MK","11:35 停止逛店","13:50 企鵝拍照","14:15 摸海豚","莉卡娃娃屋","16:43 開始返回集合點","機場先買常溫伴手禮"] }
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

type MapPoint={label:string;x:number;y:number;kind?:string};
type RoutePriorityGroup={label:string;tone:"must"|"recommend"|"optional"|"skip";items:string[]};
type RouteDetail={number:number;title:string;time?:string;facilityLabel?:string;facilities?:string[];bullets:string[];cooling?:boolean};
type RouteResource={title:string;description:string;url:string};
type RouteVenue={id:string;title:string;official:string;localOfficial?:string;localOfficialType?:"image"|"pdf";mapImage?:string;secondImage?:string;full:string[];short:string[];meta:string;callouts?:string[];priorityTitle?:string;priorityGroups?:RoutePriorityGroup[];points?:MapPoint[];shortPointIndexes?:number[];secondPoints?:MapPoint[];rain?:string;tips?:string[];routeArtwork?:boolean;interactionHint?:string;principle?:{title:string;text:string};resources?:RouteResource[];routeDetails?:RouteDetail[]};
const routeVenues:RouteVenue[]=[
  {id:"suzuka",title:"鈴鹿賽道樂園",official:"https://www.suzukacircuit.jp/park/",mapImage:"/assets/maps/suzuka-route-new.png",routeArtwork:true,meta:"鈴鹿賽道樂園建議路線｜10:00 入園｜16:30 離園",interactionHint:"點擊地圖可全螢幕開啟，並可用兩指放大縮小",principle:{title:"今日遊玩原則",text:"園區停留時間為 10:00–16:30，以親子可玩、刺激度較低及能穿插室內冷氣休息的設施為主。實際順序依當日開放狀況、女兒體力及官方電子地圖等待時間彈性調整。16:00 後不再排新設施，16:30 準時離園。"},resources:[
    {title:"開啟鈴鹿官方完整 PDF 地圖",description:"原始繁體中文 2 頁 PDF，可放大查看設施編號、服務與搭乘條件",url:"/assets/maps/suzuka-mp-guide-zh.pdf"},
    {title:"查看園區即時位置與等待時間",description:"開啟鈴鹿官方電子地圖，查看園區位置及當下設施資訊",url:"https://platinumaps.jp/d/suzukacircuit_park?floor=G"}
  ],full:["大門／遊客服務中心","Putti Town","小小城鎮駕照中心","Mobi Park","The Dining Circuit","Moto Field","GP Field","Adventure Village","商店／洗手間／集合離園"],short:["大門／遊客服務中心","Putti Town","小小城鎮駕照中心","Mobi Park","The Dining Circuit","Moto Field","GP Field","Adventure Village","商店／洗手間／集合離園"],priorityTitle:"時間不足時的優先順序",priorityGroups:[
    {label:"優先保留",tone:"must",items:["Putti Town","The Dining Circuit","本田賽車展覽館","賽車場摩天輪"]},
    {label:"視等待時間調整",tone:"recommend",items:["Mobi Park","Moto Field"]},
    {label:"最先縮短或略過",tone:"optional",items:["小小城鎮駕照中心長停留","Adventure Village"]}
  ],routeDetails:[
    {number:1,time:"10:00–10:15",title:"大門／遊客服務中心",bullets:["快速整理、確認設施開放與等待時間，不先逛商店。"]},
    {number:2,time:"10:15–11:20",title:"Putti Town",facilityLabel:"優先",facilities:["3 測試飛行員","1 酷奇拉駕校","2 滴答電車"],bullets:["若單項等待超過約 25–30 分鐘，三項選兩項即可。"]},
    {number:3,time:"11:20–11:40",title:"小小城鎮駕照中心",bullets:["短暫拍照、休息；若前一區排隊較久，可縮短或略過。"]},
    {number:4,time:"11:40–12:30",title:"Mobi Park",facilityLabel:"建議",facilities:["15 夢想卡丁-R","16 節能競賽-1","14 進化越野-X"],bullets:["三項選一至兩項，不追求全部完成。"]},
    {number:5,time:"12:30–13:25",title:"The Dining Circuit",cooling:true,bullets:["午餐＋主要室內冷氣休息，保留約 50–55 分鐘，不要壓縮。"]},
    {number:6,time:"13:30–14:15",title:"Moto Field",facilityLabel:"建議",facilities:["18 兒童摩托訓練營","19 職業小摩托"],bullets:["兩項擇一為主，依身高、年齡及現場規定調整。"]},
    {number:7,time:"14:25–15:20",title:"GP Field",cooling:true,facilityLabel:"優先",facilities:["26 本田賽車展覽館","27 賽車場摩天輪"],bullets:["本田賽車展覽館作為下午室內冷氣休息點。","28 賽道挑戰者未預約，不列入。","29、30 不列入。"]},
    {number:8,time:"15:30–16:00",title:"Adventure Village｜時間足夠才前往",facilityLabel:"可考慮",facilities:["22 豬塚疾馳冒險","23 險境冒險船"],bullets:["最多選一項；若前面延誤、天氣太熱或女兒累了，直接略過。","21、25 不列入。"]},
    {number:9,time:"16:00–16:30",title:"商店／洗手間／集合離園",bullets:["16:00 後不再排新設施，16:30 準時離園。"]}
  ]},
  {id:"aeon",title:"AEON Mall Suzuka",official:"https://suzuka.aeonmall.jp/floormap",meta:"官方店號繁中攻略版｜30／60／90 分單圈；集合前 15 分鐘撤退",callouts:["必買：藥妝、扭蛋","女性：Loft／MUJI；男性：mont-bell／MEGA","小朋友：未來屋吉伊卡哇、Dream Capsule"],full:["現場入口","1F mont-bell 34","1F Loft 48","1F MEGA SPORTS 51","上 2F","2F MUJI 244","2F 未來屋 247","2F Dream Capsule 260","1F Drug／H&BC","洗手間","返回集合入口"],short:["現場入口","1F Drug／H&BC","最近的 Loft 48 或 mont-bell 34","2F Dream Capsule 260（順路才加）","洗手間","返回集合入口"]},
  {id:"koka",title:"甲賀之里忍術村",official:"https://koka.ninpou.jp/about.html",localOfficial:"/maps/koka_official_site_map.jpg",localOfficialType:"image",mapImage:"/maps/koka_route.png",routeArtwork:true,meta:"親子順路版建議散策地圖｜依 PDF 順序前往伊賀",callouts:["必玩：忍者修行、手裏劍道場","必看：機關屋敷、忍術博物館","必買：赤屋忍者小物"],full:["東口停車場／集合點","①忍者修行起點","⑤壁面攀爬","⑥城牆攀越","⑦水蜘蛛","⑧博物館","赤屋商店／洗手間","①手裏劍道場","回東口集合"],short:["東口集合","忍者修行二項","水蜘蛛","手裏劍道場","赤屋商店／洗手間","回東口"]},
  {id:"legoland",title:"LEGOLAND Japan",official:"https://www.legoland.jp/resort-guide/legoland/resort-map/",localOfficial:"/maps/legoland_parkmap_20260710_zh_hant.webp",localOfficialType:"image",mapImage:"/maps/legoland_route_new.png",routeArtwork:true,meta:"09:00–15:00 建議路線｜導遊確認不需購買 Pass｜15:00 集合離園",callouts:["09:00 入園，第一站駕駛學校","午餐：積木薯條列為建議","最後：大商店購買限定積木 → 15:00 集合"],priorityGroups:[
    {label:"必玩",tone:"must",items:["駕駛學校","海岸巡邏總部","凱的空中射擊","水花大戰","失落王國","潛水艇探險","迷你大陸"]},
    {label:"建議",tone:"recommend",items:["城市機場","樂高工廠","積木薯條","大商店／限定積木"]},
    {label:"有空再玩",tone:"optional",items:["騎士王國拍照","拋錨號","4D 劇場","積木派對","瞭望塔"]},
    {label:"不玩",tone:"skip",items:["The Dragon","Dragon’s Apprentice","Flying NINJAGO","旋轉衝浪類設施"]}
  ],full:["入園","駕駛學校","海岸巡邏總部","城市機場","凱的空中射擊","騎士王國拍照（不玩雲霄飛車）","水花大戰","失落王國","潛水艇探險","午餐／積木薯條","迷你大陸","樂高工廠","瞭望塔（有空再玩）","大商店購買限定積木","15:00 集合離園"],short:["入園","駕駛學校","海岸巡邏總部","城市機場","凱的空中射擊","騎士王國拍照（不玩雲霄飛車）","水花大戰","失落王國","潛水艇探險","午餐／積木薯條","迷你大陸","樂高工廠","瞭望塔（有空再玩）","大商店購買限定積木","15:00 集合離園"],rain:"雨天仍依新版主線向前；若戶外設施暫停，先跳過並只在時間足夠時回補，七項必玩與 15:00 集合優先。",tips:["09:00–15:00 不購買 Pass；現場等候拉長時先刪有空再玩項目。","騎士王國只拍照，不玩雲霄飛車；四類不玩設施不納入任何備案。","瞭望塔只在有空時玩；大商店與 15:00 集合不可被壓縮。"]},
  {id:"outlet",title:"Jazz Dream Nagashima Outlet",official:"https://mitsui-shopping-park.com/en/mop/nagashima/search/floor1f.html",localOfficial:"/maps/mitsui_outlet_official.pdf",localOfficialType:"pdf",mapImage:"/maps/mitsui_outlet_route.png",routeArtwork:true,meta:"家庭輕鬆版建議逛街地圖｜11:35 停止逛店、11:50 集合",callouts:["必買：MK 大包；LeSportsac／ACE 備案","服裝：Coach、Kate Spade、Furla 快速比價","不坐下用餐；洗手間後直接撤退"],full:["South Gate／集合點","1F MK 1310-1","未買到：Kate Spade → Furla → Coach","上 2F","LeSportsac 2490a","ACE 11200","mont-bell 2240","LEGO Store 2540","洗手間","11:35 撤退","11:50 集合"],short:["South Gate","1F MK 1310-1","2F LeSportsac 或 ACE 二選一","洗手間","11:35 撤退","11:50 集合"],rain:"全程室內為主；雨天不變更購物順序，但 11:30 提前開始撤退，避免傘與人流拖慢。",tips:["MK 最多停留 40 分鐘；沒合適款立即啟動備案。","Kipling 未確認設店，不把它列為可保證購買。"]},
  {id:"beachland",title:"南知多 Beachland＆玩具王國",official:"https://beachland.jp/access/",localOfficial:"/maps/minamichita_official.png",localOfficialType:"image",mapImage:"/maps/minamichita_route.png",routeArtwork:true,meta:"建議路線圖｜13:50、14:15 固定不可移動",callouts:["已預約：13:50 企鵝、14:15 摸海豚","必看：有合適場次才加海豚秀","必買：Whale Shop 海洋限定小物"],full:["正門／集合點","13:50 企鵝池","14:15 海豚互動池","玩具王國莉卡娃娃屋","海豚劇場（有晚場才去）","Marine Hall","Whale Shop／洗手間","16:43 撤退","17:00 集合"],short:["正門","13:50 企鵝拍照","14:15 摸海豚","莉卡娃娃屋","Whale Shop／洗手間","16:43 撤退","17:00 集合"],rain:"固定企鵝與摸海豚照預約執行；大雨時完成活動後改莉卡娃娃屋與 Marine Hall，取消露天支線。",tips:["13:30 到場後直接走企鵝池，不先購物。","16:43 無條件開始撤退，17:00 正門集合。"]}
];
const venueByDay:Record<number,string[]>={2:["suzuka","aeon"],3:["koka"],4:["legoland"],5:["outlet","beachland"]};

const diningCards=[
  {name:"機場快速非牛餐／便利商店",dish:"飯糰、雞肉、沙拉、優格",day:"D1",price:"約 ¥700–1,500",queue:"通常短；入境尖峰依現場",reserve:"不需預約",image:"/images/day1/comfort_breakfast.jpg",map:gm("中部国際空港 第1ターミナル レストラン")},
  {name:"The Dining Circuit",dish:"園內午餐＋室內冷氣休息",day:"D2",price:"依現場菜單",queue:"保留約 50–55 分鐘，不要壓縮",reserve:"不需預約",image:"/images/suzuka/circuit_challenger.jpg",map:gm("THE DINING 鈴鹿サーキット")},
  {name:"山本屋本店 廣小路伏見店",dish:"味噌煮込みうどん；確認牛肉／牛高湯",day:"D3",price:"約 ¥1,500–2,500",queue:"晚餐時段可能排隊",reserve:"不先綁定",image:"/images/hotels/hilton_nagoya.jpg",map:gm("山本屋本店 廣小路伏見店 広小路伏見店")},
  {name:"世界的山將 納屋橋店",dish:"幻の手羽先與非牛共食菜",day:"D3",price:"約 ¥2,000–3,500／人",queue:"晚餐尖峰可能等候",reserve:"抵達時間確定後再訂",image:"/images/hotels/hilton_nagoya.jpg",map:gm("世界的山將 納屋橋店 世界の山ちゃん 納屋橋店")},
  {name:"午餐／積木薯條",dish:"積木薯條＋現場可快速取餐的非牛午餐",day:"D4",price:"依 2026 當日菜單",queue:"依現場人流",reserve:"不需預約／不需購買 Pass",image:"/images/legoland/summer_2026.webp",map:gm("Brick House Burgers レゴランド・ジャパン")},
  {name:"D5 快速小食／機場輕食",dish:"早餐吃飽；Outlet 不坐下吃",day:"D5",price:"約 ¥500–1,500",queue:"依機場安檢與店家",reserve:"不需預約",image:"/images/day5/penguin_photo.jpg",map:gm("中部国際空港 レストラン")}
];

type MarkerType="spot"|"food"|"shop"|"hotel"|"meeting"|"booked";
type DayMarker={type:MarkerType;name:string;query:string;note:string};
const markerMeta:Record<MarkerType,{icon:string;label:string}>={spot:{icon:"●",label:"景點"},food:{icon:"●",label:"美食"},shop:{icon:"●",label:"購物"},hotel:{icon:"●",label:"飯店"},meeting:{icon:"●",label:"集合點"},booked:{icon:"★",label:"已預約"}};
const directions=(points:string[])=>`https://www.google.com/maps/dir/?api=1&hl=zh-TW&origin=${encodeURIComponent(points[0])}&destination=${encodeURIComponent(points[points.length-1])}&waypoints=${encodeURIComponent(points.slice(1,-1).join("|"))}&travelmode=driving`;
const dayMapBundles:{day:number;title:string;markers:DayMarker[];route:string}[]=[
  {day:1,title:"機場抵達・飯店入住",markers:[{type:"spot",name:"中部國際機場 T1",query:"中部国際空港 第1ターミナル",note:"入境與取行李"},{type:"meeting",name:"團體集合點",query:"中部国際空港 アクセスプラザ",note:"以領隊公告位置為準"},{type:"shop",name:"Access Plaza 便利商店",query:"ファミリーマート セントレア アクセスプラザ",note:"晚餐與 D2 補給"},{type:"hotel",name:"Comfort Hotel",query:"コンフォートホテル中部国際空港",note:"步行入住"}],route:directions(["中部国際空港 第1ターミナル","中部国際空港 アクセスプラザ","コンフォートホテル中部国際空港"])},
  {day:2,title:"Comfort 出發・鈴鹿・AEON・Suzuka Hotel",markers:[{type:"hotel",name:"D2 出發｜Comfort 中部國際空港",query:"コンフォートホテル中部国際空港",note:"D1 實際住宿；早餐後搭團體遊覽車"},{type:"meeting",name:"鈴鹿大門／遊客服務中心",query:"鈴鹿サーキットパーク メインゲート",note:"10:00 入園；先確認開放與等待時間"},{type:"spot",name:"鈴鹿賽道樂園",query:"鈴鹿サーキットパーク",note:"依新版 1–9 建議路線前進"},{type:"food",name:"The Dining Circuit",query:"THE DINING 鈴鹿サーキット",note:"午餐與主要室內冷氣休息 50–55 分鐘"},{type:"spot",name:"本田賽車展覽館",query:"Honda RACING Gallery 鈴鹿サーキット",note:"下午室內冷氣休息點"},{type:"meeting",name:"鈴鹿商店／洗手間／集合離園",query:"鈴鹿サーキットパーク メインゲート",note:"16:00 後不排新設施；16:30 準時離園"},{type:"shop",name:"AEON Drug／H&BC",query:"イオン薬局鈴鹿店",note:"指定藥品與旅行常備品"},{type:"shop",name:"3COINS+plus 1F [93]",query:"3COINS+plus イオンモール鈴鹿",note:"分裝袋、行李箱杯架"},{type:"shop",name:"AEON 食品樓層",query:"イオン鈴鹿店 食品売場",note:"日本零食與夏季飲料"},{type:"shop",name:"DHC 1F [84]",query:"DHC イオンモール鈴鹿",note:"保健品有需要才買"},{type:"shop",name:"鈴鹿 Loft",query:"鈴鹿ロフト イオンモール鈴鹿",note:"美容、香氛、文具"},{type:"shop",name:"MUJI／mont-bell／Dream Capsule",query:"イオンモール鈴鹿",note:"旅行用品、戶外、扭蛋"},{type:"hotel",name:"D2 入住｜Suzuka Circuit Hotel",query:"鈴鹿サーキットホテル",note:"AEON 後入住"}],route:directions(["コンフォートホテル中部国際空港","鈴鹿サーキットパーク","イオンモール鈴鹿","鈴鹿サーキットホテル"])},
  {day:3,title:"Suzuka Hotel 出發・甲賀・伊賀・Hilton",markers:[{type:"hotel",name:"D3 出發｜Suzuka Circuit Hotel",query:"鈴鹿サーキットホテル",note:"D2 實際住宿"},{type:"spot",name:"甲賀之里忍術村",query:"甲賀の里 忍術村",note:"PDF 第一站"},{type:"spot",name:"伊賀流忍者博物館",query:"伊賀流忍者博物館",note:"忍者屋敷"},{type:"meeting",name:"上野公園集合點",query:"上野公園 伊賀市",note:"依領隊公告"},{type:"spot",name:"伊賀上野城",query:"伊賀上野城",note:"PDF 第三站"},{type:"hotel",name:"D3 入住｜名古屋希爾頓",query:"ヒルトン名古屋",note:"晚間據點"},{type:"shop",name:"爸媽藥妝主店｜Matsumoto Kiyoshi 榮 Skyle 店",query:"薬 マツモトキヨシ 栄スカイル店",note:"16:00–16:20，LOFT 同棟 B2；分店庫存需確認"},{type:"shop",name:"爸媽藥妝備用｜Cocokara Fine 名古屋榮店",query:"ココカラファイン 名古屋栄店",note:"PARCO 東館步行約 3 分；分店庫存需確認"},{type:"shop",name:"Hilton 周邊 7-Eleven",query:"セブン-イレブン 名古屋栄1丁目店",note:"超商限定冰品、零食與杯麵"},{type:"shop",name:"JR 名古屋高島屋 ReFa",query:"ReFa ジェイアール名古屋タカシマヤ",note:"White Gold 百貨限定；僅自由時間足夠才去"},{type:"shop",name:"Bic Camera 名古屋站西店",query:"ビックカメラ 名古屋駅西店",note:"Panasonic 吹風機／刮鬍刀；僅自由時間足夠才去"},{type:"food",name:"山本屋本店 廣小路伏見",query:"山本屋本店 広小路伏見店",note:"味噌煮込み"},{type:"food",name:"世界的山將 納屋橋",query:"世界の山ちゃん 納屋橋店",note:"手羽先備案"}],route:directions(["鈴鹿サーキットホテル","甲賀の里 忍術村","伊賀流忍者博物館","伊賀上野城","ヒルトン名古屋"])},
  {day:4,title:"LEGOLAND 09:00–15:00・名古屋市科學館",markers:[{type:"hotel",name:"Hilton Nagoya",query:"ヒルトン名古屋",note:"早餐後出發"},{type:"meeting",name:"LEGOLAND 團體入口",query:"レゴランド・ジャパン エントランス",note:"09:00 入園"},{type:"spot",name:"LEGOLAND Japan",query:"レゴランド・ジャパン",note:"依 route_new 主線前進；不購買 Pass"},{type:"food",name:"午餐／積木薯條",query:"Brick House Burgers レゴランド・ジャパン",note:"潛水艇探險後快速補給"},{type:"shop",name:"大商店／限定積木",query:"ビッグ・ショップ レゴランド・ジャパン",note:"離園前最後一站"},{type:"meeting",name:"LEGOLAND 集合點",query:"レゴランド・ジャパン エントランス",note:"15:00 集合離園"},{type:"spot",name:"名古屋市科學館",query:"名古屋市科学館",note:"下午依團體行程"},{type:"hotel",name:"Hilton Nagoya",query:"ヒルトン名古屋",note:"返回"}],route:directions(["ヒルトン名古屋","レゴランド・ジャパン","名古屋市科学館","ヒルトン名古屋"])},
  {day:5,title:"Hilton 出發・Outlet・南知多・機場",markers:[{type:"hotel",name:"D5 出發｜名古屋希爾頓",query:"ヒルトン名古屋",note:"D4 實際住宿"},{type:"shop",name:"Jazz Dream Nagashima",query:"三井アウトレットパーク ジャズドリーム長島",note:"10:00–12:00"},{type:"shop",name:"Michael Kors Women",query:"MICHAEL KORS Women ジャズドリーム長島",note:"第一站找大包"},{type:"shop",name:"LeSportsac／ACE",query:"LeSportsac ジャズドリーム長島",note:"輕量包備案"},{type:"meeting",name:"Outlet South Gate 集合點",query:"三井アウトレットパーク ジャズドリーム長島 サウスゲート",note:"11:50 到齊"},{type:"spot",name:"南知多 Beachland",query:"南知多ビーチランド",note:"13:30–17:00"},{type:"booked",name:"企鵝拍照",query:"南知多ビーチランド ペンギンプール",note:"13:50 已預約"},{type:"booked",name:"摸海豚",query:"南知多ビーチランド イルカふれあいプール",note:"14:15 已預約"},{type:"spot",name:"莉卡娃娃屋",query:"南知多おもちゃ王国 リカちゃんハウス",note:"9 歲核心"},{type:"meeting",name:"Beachland 正門",query:"南知多ビーチランド 正面ゲート",note:"17:00 集合"},{type:"shop",name:"Centrair 銘品館／伴手禮館",query:"セントレア銘品館 中部国際空港",note:"名古屋伴手禮最後補買"},{type:"spot",name:"中部國際機場 T1",query:"中部国際空港 第1ターミナル",note:"返台"}],route:directions(["ヒルトン名古屋","三井アウトレットパーク ジャズドリーム長島","南知多ビーチランド","中部国際空港 第1ターミナル"])}
];

type Reservation={id:string;day:string;title:string;status:"done"|"todo"|"optional"|"none";date:string;time:string;start:string;end:string;calendarReady:boolean;official:string;secondaryOfficial?:string;map:string;note:string;details?:{label:string;value:string}[]};
const reservations:Reservation[]=[
  {id:"penguin",day:"D5",title:"企鵝拍照",status:"done",date:"2026/08/13",time:"13:50",start:"20260813T045000Z",end:"20260813T051000Z",calendarReady:true,official:"https://beachland.jp/",map:gm("南知多ビーチランド ペンギンプール"),note:"已完成預約｜¥1,000／組；13:35 前抵達活動區。"},
  {id:"dolphin",day:"D5",title:"摸海豚",status:"done",date:"2026/08/13",time:"14:15",start:"20260813T051500Z",end:"20260813T054000Z",calendarReady:true,official:"https://beachland.jp/",map:gm("南知多ビーチランド イルカふれあいプール"),note:"已完成預約｜¥500／人；企鵝後直接移動，不逛商店。"}
];

type ShoppingGuide={id:string;day:string;group:string;name:string;image:string;rating:number;category:string;audience:string;reason:string;buy:string;price:string;place:string;limited:string;map:string;source:string;sourceLabel:string};
const shoppingGuides:ShoppingGuide[]=[
  {id:"alinamin",day:"D2",group:"AEON Mall Suzuka",name:"合力他命 EX Plus 270 錠",image:"/images/aeon/alinamin_ex_plus.webp",rating:5,category:"第3類醫藥品",audience:"15 歲以上成人；依需求購買",reason:"你的指定品；官方成分與用量明確，270 錠單位價格通常較低。15 歲以下不可服用。",buy:"アリナミンEXプラス 270錠",price:"官方建議價 ¥8,778；藥妝實售價可能較低",place:"AEON 1F Drug／H&BC",limited:"非限定；先比 180／270 錠實售單價",map:gm("イオン薬局鈴鹿店"),source:"https://alinamin.jp/lineup/alinaminexplus.html",sourceLabel:"Alinamin 官方"},
  {id:"hyakuso",day:"D2",group:"AEON Mall Suzuka",name:"御岳百草丸",image:"/images/aeon/hyakuso_maru.webp",rating:5,category:"第2類醫藥品",audience:"家中常備需求者",reason:"你的指定品；體積小、常見於日本藥妝。依本人狀況及包裝說明使用，不為了便宜囤過量。",buy:"御岳百草丸；依錠數比較",price:"約 ¥1,500–3,500／盒，依錠數與店價",place:"AEON 1F Drug／H&BC",limited:"非限定",map:gm("イオン薬局鈴鹿店"),source:"https://www.hyakuso.co.jp/product/hyakusougan/",sourceLabel:"製造商官方"},
  {id:"cezanne",day:"D2",group:"AEON Mall Suzuka",name:"CEZANNE Tone Filter Highlight 01",image:"/images/aeon/cezanne_tone_filter_01.png",rating:4,category:"開架彩妝",audience:"媽媽／送女性朋友",reason:"價格透明、體積小；Threads 內容提到 CEZANNE 類商品，本站改列可由官方確認的具體色號，不用模糊跟買。",buy:"トーンフィルターハイライト 01",price:"¥693",place:"鈴鹿 Loft 1F [48]",limited:"日本開架；非名古屋限定",map:gm("鈴鹿ロフト イオンモール鈴鹿"),source:"https://www.cezanne.co.jp/lineup/4939553530498/",sourceLabel:"CEZANNE 官方"},
  {id:"ululis",day:"D2",group:"AEON Mall Suzuka",name:"ululis PINKme 控毛躁髮油",image:"/images/aeon/ululis_pinkme_hair_oil.png",rating:4,category:"髮品",audience:"長髮／毛躁髮質",reason:"Threads 圖片中可辨識的 Loft 髮油候選；瓶身小於大型補充包，較適合攜帶。先聞香味再買。",buy:"ウルリス ピンクミー ウォーターコンク コントロール ヘアオイル",price:"約 ¥1,540",place:"鈴鹿 Loft 1F [48]",limited:"非限定；庫存依 Loft",map:gm("鈴鹿ロフト イオンモール鈴鹿"),source:"https://www.threads.com/@nnn__helpbuy77/post/DWbtyBdE7Xt",sourceLabel:"Threads 原始分享＋品牌資料"},
  {id:"refa",day:"D2",group:"AEON Mall Suzuka",name:"ReFa HEART COMB Aira",image:"/images/aeon/refa_heart_comb_aira.jpg",rating:4,category:"美容小物",audience:"媽媽／女兒",reason:"輕薄、可放隨身包，齒部有保護套；比大型美容器材更符合本次不買電器原則。",buy:"ReFa HEART COMB Aira；顏色現場選",price:"約 ¥2,970",place:"鈴鹿 Loft 1F [48]",limited:"日本品牌；非名古屋限定",map:gm("鈴鹿ロフト イオンモール鈴鹿"),source:"https://www.refa.net/item/refa_heart_comb_aira/",sourceLabel:"ReFa 官方"},
  {id:"muji-hanger",day:"D2",group:"AEON Mall Suzuka",name:"MUJI 旅行包掛勾",image:"/images/aeon/muji_travel_bag_hanger.jpg",rating:3,category:"旅行用品",audience:"全家共用",reason:"旅途中立刻可用，能把包掛在桌邊；只有需要才買，不逛大型家用品。",buy:"トラベルバッグハンガー",price:"約 ¥490–990；以現場標價為準",place:"無印良品 2F [244]",limited:"非限定",map:gm("無印良品 イオンモール鈴鹿"),source:"https://www.muji.com/jp/ja/store",sourceLabel:"MUJI 官方"},
  {id:"montbell-umbrella",day:"D2",group:"AEON Mall Suzuka",name:"mont-bell Travel Sun Block Umbrella 55",image:"/images/aeon/montbell_travel_sunblock_umbrella_55.jpg",rating:4,category:"Outdoor",audience:"先生／全家",reason:"遮陽與雨天兩用、比一般長傘容易帶回台灣；AEON 店較適合找指定新款。",buy:"トラベル サンブロックアンブレラ 55",price:"約 ¥6,200",place:"mont-bell 1F [34]",limited:"日本品牌；非名古屋限定",map:gm("mont-bell イオンモール鈴鹿店"),source:"https://webshop.montbell.jp/",sourceLabel:"mont-bell 官方"},
  {id:"chiikawa-book",day:"D2",group:"AEON Mall Suzuka",name:"吉伊卡哇日文漫畫／官方附錄書",image:"/images/aeon/stores/miraiya.jpg",rating:4,category:"角色書籍",audience:"9 歲女兒",reason:"未來屋可看封面與附錄內容再選，不受扭蛋隨機性；與 Dream Capsule 同在 2F 北側。",buy:"ちいかわ 漫畫單行本或當期官方附錄書",price:"約 ¥1,000–1,500／本",place:"未來屋書店 2F [247]",limited:"日文版；庫存與附錄依現場",map:gm("未来屋書店 鈴鹿"),source:"https://www.miraiyashoten.co.jp/",sourceLabel:"未來屋官方"},
  {id:"ninja-goods",day:"D3",group:"伊賀景點商店",name:"伊賀忍者小型文具／徽章",image:"/images/day3/iga_museum_shop.jpg",rating:4,category:"景點限定紀念品",audience:"女兒／同學",reason:"館內商店才能直接對應當天體驗；選扁平文具與徽章，不帶大型武器玩具。",buy:"手裏劍造型文具、徽章、小型布製品；款式依現場",price:"約 ¥500–2,500",place:"伊賀流忍者博物館 Museum Shop 忍",limited:"伊賀景點限定；款式依庫存",map:gm("伊賀流忍者博物館 ミュージアムショップ"),source:"https://www.iganinja.jp/",sourceLabel:"伊賀流忍者博物館官方"},
  {id:"factory-brick",day:"D4",group:"LEGOLAND 園內",name:"LEGOLAND Japan 限定積木",image:"/images/legoland/factory_tour.webp",rating:4,category:"園區限定",audience:"女兒／全家收藏",reason:"依 route_new 在大商店最後集中購買限定積木；不得為購物壓縮 15:00 集合。",buy:"大商店限定積木",price:"依當日商品與庫存",place:"The Big Shop／大商店",limited:"LEGOLAND Japan 園區限定；售完為止",map:gm("ビッグ・ショップ レゴランド・ジャパン"),source:"https://www.legoland.jp/resort-guide/legoland/resort-map/",sourceLabel:"LEGOLAND 官方"},
  {id:"mk-tote",day:"D5",group:"Jazz Dream Outlet",name:"Michael Kors 大型托特／Zip Tote",image:"/images/day5/michael_kors_store.jpg",rating:5,category:"Outlet 包款",audience:"媽媽",reason:"本趟最高優先；10:00 第一站直接看可放旅行用品的大容量、空包重量與拉鍊。",buy:"大型托特或 Zip Tote；型號與顏色以 Outlet 現場為準",price:"目標約 ¥20,000–40,000；依折扣與材質",place:"South 1F 1310-1",limited:"Outlet 庫存型，不能保證特定型號",map:gm("MICHAEL KORS Women ジャズドリーム長島"),source:"https://mitsui-shopping-park.com/mop/nagashima/shop/",sourceLabel:"Outlet 官方店鋪指南"},
  {id:"lesportsac-backpack",day:"D5",group:"Jazz Dream Outlet",name:"LeSportsac 輕量後背包",image:"/images/day5/lesportsac_store.png",rating:4,category:"輕量包",audience:"媽媽／全家旅行",reason:"Kipling 未確認在此設店；LeSportsac 是較可靠的輕量、防潑水機能替代。",buy:"雙肩後背包；先試背、看空包重量與外袋",price:"約 ¥8,000–18,000，依 Outlet 折扣",place:"South 2F 2490a",limited:"Outlet 庫存型",map:gm("LeSportsac ジャズドリーム長島"),source:"https://mitsui-shopping-park.com/mop/nagashima/shop/",sourceLabel:"Outlet 官方店鋪指南"},
  {id:"ace-bag",day:"D5",group:"Jazz Dream Outlet",name:"ACE 輕量旅行後背包／收納配件",image:"/images/day5/lesportsac_store.png",rating:4,category:"日本旅行用品",audience:"先生／全家",reason:"日本行李品牌，若 LeSportsac 沒有合適容量，可比較背負結構與旅行收納。",buy:"輕量後背包或可登機旅行配件；型號依現場",price:"約 ¥8,000–25,000，依品項",place:"South 2F 11200",limited:"日本品牌；Outlet 庫存型",map:gm("ACE BAGS & LUGGAGE ジャズドリーム長島"),source:"https://mitsui-shopping-park.com/mop/nagashima/shop/",sourceLabel:"Outlet 官方店鋪指南"}
];

type SouvenirGuide={id:string;day:string;name:string;image:string;rating:number;reason:string;flavor:string;price:string;pack:string;shelf:string;recipient:string;quantity:string;place:string;map:string;source:string};
const souvenirGuides:SouvenirGuide[]=[
  {id:"yukari-gold",day:"D5",name:"坂角總本舖 ゆかり名古屋黃金罐",image:"/images/souvenirs/yukari_gold.jpg",rating:5,reason:"名古屋限定金罐、個別包裝，外觀正式且不需冷藏。",flavor:"高香氣蝦仙貝；海鮮鮮味",price:"10片 ¥918／18片 ¥1,620／27片 ¥2,656",pack:"10／18／27 片",shelf:"製造日起 60 日；常溫",recipient:"同事、長輩、親友",quantity:"參考：同事 18–27 片 1 罐；親友 10 片 1 罐",place:"Centrair T1 3F 銘品館",map:gm("セントレア銘品館 中部国際空港"),source:"https://www.centrair.jp/shop-dine/gift/1290912_1523.html"},
  {id:"ogura-langue",day:"D5",name:"小倉吐司 Langue de Chat",image:"/images/souvenirs/ogura_langue.jpg",rating:5,reason:"把名古屋小倉吐司做成薄脆夾心，易分送、孩子也容易接受。",flavor:"紅豆奶油風味夾心餅",price:"10片 ¥1,239／16片 ¥1,749／24片 ¥2,589",pack:"10／16／24 片",shelf:"常溫；官方機場頁未列天數，購買時看包裝日期",recipient:"同事、小朋友、甜食親友",quantity:"參考：辦公室 16–24 片 1 盒",place:"Centrair T1 3F 伴手禮館",map:gm("セントレアおみやげ館 中部国際空港"),source:"https://www.centrair.jp/shop-dine/gift/1291069_1523.html"},
  {id:"aoyagi-hitokuchi",day:"D5",name:"青柳總本家 一口外郎",image:"/images/souvenirs/aoyagi_hitokuchi.jpg",rating:5,reason:"五種口味、份量小，能真正吃到名古屋代表和菓子又不必切。",flavor:"白、黑糖、抹茶、上がり、櫻花",price:"5個 ¥518／10個 ¥1,080／15個 ¥1,653",pack:"5／10／15／20／30 個",shelf:"製造日起 20 日；常溫，不需冷藏",recipient:"親友、自己留用",quantity:"參考：家庭 10–15 個 1 盒；自己 5 個",place:"Centrair T1 3F 銘品館",map:gm("セントレア銘品館 中部国際空港"),source:"https://www.aoyagiuirou.co.jp/products/uirou_youkan/kowake_uirou/aoyagi_uirou_hitokuchi/"},
  {id:"ebisen-iroiro",day:"D5",name:"蝦餅之里 えびせんいろいろ",image:"/images/souvenirs/ebisen_iroiro.png",rating:4,reason:"愛知知多特色、份量大且保存久；適合大家一起吃。",flavor:"多種蝦、花枝與芝麻風味綜合",price:"280g ¥756",pack:"大袋 280g",shelf:"製造日起 5 個月；常溫，避高溫潮濕",recipient:"同事、親友、自己",quantity:"參考：每個分享場合 1 袋",place:"Centrair T1 4F 蝦餅之里",map:gm("えびせんべいの里 セントレア店"),source:"https://www.centrair.jp/shop-dine/shop/ebisenbei.html"},
  {id:"kaeru-manju",day:"D5",name:"青柳總本家 青蛙饅頭",image:"/images/souvenirs/kaeru_manju.jpg",rating:4,reason:"造型可愛、旅行『平安歸來』寓意適合孩子與親友，且可常溫帶回。",flavor:"薄皮＋紅豆餡",price:"6個 ¥945",pack:"6 個簡易個別包裝",shelf:"製造日起 30 日；常溫",recipient:"小朋友、親友",quantity:"參考：每個家庭 1 盒",place:"Centrair T1 3F 銘品館",map:gm("セントレア銘品館 中部国際空港"),source:"https://www.centrair.jp/shop-dine/gift/1290920_1523.html"}
];

type MustBuyCategory="💊 日本藥妝"|"💄 美容保養"|"⚡ 美容家電"|"🍫 零食飲料"|"🏠 居家生活"|"🧸 親子用品"|"🛍 3COINS 推薦"|"🏪 超商限定"|"🎁 伴手禮";
type MustBuyItem={id:string;name:string;brand:string;category:MustBuyCategory;image:string;reason:string;price:string;place:string;day:"D2"|"D3"|"D4"|"D5";tags:string[];map:string;priority?:boolean};
const img=(file:string)=>`/images/must-buy/${file}`;
const aeonDrug=gm("イオン薬局鈴鹿店"), aeonFood=gm("イオン鈴鹿店 食品売場"), aeon3coins=gm("3COINS+plus イオンモール鈴鹿"), aeonDhc=gm("DHC イオンモール鈴鹿"), aeonLoft=gm("鈴鹿ロフト イオンモール鈴鹿"), nagoyaSeven=gm("セブン-イレブン 名古屋栄1丁目店");
const sourceMustBuys:MustBuyItem[]=[
  {id:"rohto-zi-b",name:"ROHTO 樂敦 Z! 藍色包裝眼藥水",brand:"ROHTO｜ロートジーb",category:"💊 日本藥妝",image:"/images/parents-must-buy/rohto-zi-b.webp",reason:"核對深藍色外盒與大型白色 Z!；低於 NT$209 才買。",price:"參考約 ¥418–605",place:"Matsumoto Kiyoshi 榮 Skyle 店 B2",day:"D3",tags:["爸媽指定","💊 藥妝"],map:gm("薬 マツモトキヨシ 栄スカイル店"),priority:true},
  {id:"repair-one-night-care",name:"Repair ONE 夜間護唇膏",brand:"Mentholatum｜メンソレータム",category:"💄 美容保養",image:"/images/parents-must-buy/repair-one-night-care-lip.webp",reason:"核對薄荷綠軟管與深紫 Night care lip 標籤，確認品名再買。",price:"參考約 ¥770",place:"Matsumoto Kiyoshi 榮 Skyle 店 B2",day:"D3",tags:["爸媽指定","💄 保養"],map:gm("薬 マツモトキヨシ 栄スカイル店"),priority:true},
  {id:"mintia-breeze",name:"MINTIA BREEZE 清涼錠",brand:"Asahi",category:"🍫 零食飲料",image:img("0AACBB0B-59EB-4A87-B023-2E8BBC3C8BF5.png"),reason:"輕巧、飯後立刻能用，適合放在每日隨身包。",price:"約 ¥200–250",place:"AEON 食品樓層／超商",day:"D2",tags:["🔥 熱門","👨‍👩‍👧 親子推薦","⭐ 我的必買"],map:aeonFood,priority:true},
  {id:"nodo-spray",name:"のどぬ～るスプレー EX COOL 15mL",brand:"小林製藥",category:"💊 日本藥妝",image:img("0D314C5D-AE50-4433-BE39-E38BA4E2017B.png"),reason:"小瓶好攜帶，僅在喉嚨照護有需求時依標示選購。",price:"約 ¥700–1,000",place:"AEON 1F Drug／H&BC",day:"D2",tags:["💊 藥妝","旅行常備"],map:aeonDrug},
  {id:"febreze-premium",name:"Febreze Premium 衣物除臭噴霧",brand:"P&G",category:"🏠 居家生活",image:img("0FA06C1D-6AE0-4993-A50A-9C0602BDF582.png"),reason:"旅途中處理外套與衣物氣味，回台後也能繼續使用。",price:"約 ¥500–800",place:"AEON 日用品樓層",day:"D2",tags:["🏠 生活","⭐ 我的必買"],map:aeonFood,priority:true},
  {id:"gaboulde",name:"じゃがボルダ GABOULDE 洋芋片",brand:"Calbee＋東京芭奈奈",category:"🍫 零食飲料",image:img("2142562B-308B-43D5-B9B9-D97C29D356D4.png"),reason:"口味有日本特色、包裝漂亮，適合旅行中分享。",price:"約 ¥180–300",place:"AEON 食品樓層／便利商店",day:"D2",tags:["🔥 熱門","零食","⭐ 我的必買"],map:aeonFood,priority:true},
  {id:"retinotime-lip",name:"The Retinotime Wrinkle Lip Essence",brand:"matsukiyo",category:"💄 美容保養",image:img("266B3588-835A-4441-80EE-C135E7A68E08.png"),reason:"日用粉管、夜用黑管可分時保養，體積小好帶。",price:"約 ¥1,320／支",place:"AEON 1F Drug／H&BC",day:"D2",tags:["💄 保養","🔥 熱門"],map:aeonDrug},
  {id:"3coins-refill",name:"旅行用補充擠壓袋 40mL",brand:"3COINS",category:"🛍 3COINS 推薦",image:img("2FC244A9-0E52-46A5-AF99-7BBCC64B9A17.png"),reason:"洗髮與保養品分裝不占空間，回程也能重複使用。",price:"約 ¥330",place:"AEON 1F 3COINS+plus [93]",day:"D2",tags:["🛍 3COINS","旅行用品","⭐ 我的必買"],map:aeon3coins,priority:true},
  {id:"pitas",name:"PITAS 喉嚨貼片 12 枚",brand:"大鵬藥品",category:"💊 日本藥妝",image:img("31C6A16E-A2DF-40D0-92BF-0F43B29E1D83.jpeg"),reason:"不需含糖、外出也方便；依包裝年齡與用法使用。",price:"約 ¥500–700",place:"AEON 1F Drug／H&BC",day:"D2",tags:["💊 藥妝","旅行常備"],map:aeonDrug},
  {id:"bontan-ame",name:"ボンタンアメ 文旦糖",brand:"Seika Foods",category:"🍫 零食飲料",image:img("34E313C2-D822-4A2F-9392-BA4D2B60F83F.png"),reason:"日本經典柑橘糖，內層糯米紙可一起吃，適合親子分享。",price:"約 ¥150–250",place:"AEON 食品樓層",day:"D2",tags:["👨‍👩‍👧 親子推薦","經典零食"],map:aeonFood},
  {id:"roihi-tsuboko",name:"Roihi Tsuboko 大判溫感貼布",brand:"Nichiban",category:"💊 日本藥妝",image:img("36CF6C18-8B79-40DC-95A8-1056B8B7578A.jpeg"),reason:"步行旅行後的肌肉痠痛備用；敏感肌與兒童先問藥師。",price:"約 ¥800–1,300",place:"AEON 1F Drug／H&BC",day:"D2",tags:["💊 藥妝","成人用"],map:aeonDrug},
  {id:"kincho-mosquito",name:"蚊がいなくなるスプレー 200 Push／1年用雙包裝",brand:"KINCHO",category:"🏠 居家生活",image:img("71EEE7E3-1F6B-40EC-A6DC-6767A505C2BD.jpeg"),reason:"附件兩張是同系列的單瓶與雙包裝，合併在這張卡比較；八月防蚊實用，攜帶與使用限制看包裝。",price:"單瓶約 ¥1,000–1,400；雙包裝約 ¥1,180–1,500",place:"AEON 日用品樓層",day:"D2",tags:["🏠 生活","夏季","KINCHO 兩張圖合併","⭐ 我的必買"],map:aeonFood,priority:true},
  {id:"urso",name:"タナベ胃腸薬ウルソ 60錠",brand:"田邊三菱製藥",category:"💊 日本藥妝",image:img("3F823E67-02B1-42D4-B203-047EC032A3B4.jpeg"),reason:"只有本人確有腸胃用藥需求才買，購買前直接詢問藥師。",price:"約 ¥1,500–2,000",place:"AEON 1F Drug／H&BC",day:"D2",tags:["💊 藥妝","有需求才買"],map:aeonDrug},
  {id:"frag-oil",name:"Perfume Oil No.2 Neroli Incense",brand:"FRAG.",category:"💄 美容保養",image:img("4791F6D8-AAA9-4EEC-8AC1-7E0C28DEF679.png"),reason:"小容量香氛油，先在 Loft 試香再決定，不盲買氣味。",price:"約 ¥3,000–4,000",place:"鈴鹿 Loft 1F [48]",day:"D2",tags:["💄 香氛","Loft"],map:aeonLoft},
  {id:"kobae-hoihoi",name:"コバエがホイホイ 果蠅誘捕盒",brand:"Earth",category:"🏠 居家生活",image:img("48E54979-36E4-4709-8F83-A2137AB08304.jpeg"),reason:"夏季廚房實用、免插電；確認可攜性後再買。",price:"約 ¥500–800",place:"AEON 日用品樓層",day:"D2",tags:["🏠 生活","夏季"],map:aeonFood},
  {id:"pocky-matcha",name:"Pocky 濃い深み抹茶",brand:"Glico",category:"🏪 超商限定",image:img("551CD6D4-0637-4948-8FCC-C30BF71997AD.png"),reason:"抹茶風味明確、價格低，晚上回 Hilton 順手補買即可。",price:"約 ¥200–300",place:"Hilton 周邊 7-Eleven",day:"D3",tags:["🏪 超商","零食","⭐ 我的必買"],map:nagoyaSeven,priority:true},
  {id:"waterproof-film",name:"防水フィルムロール 50mm×2m",brand:"matsukiyo",category:"💊 日本藥妝",image:img("5E1397BC-7C9A-40C1-9E30-AB4FA7EC48EF.png"),reason:"擦傷或水上活動後保護敷料，旅行與家用都實際。",price:"約 ¥500–800",place:"AEON 1F Drug／H&BC",day:"D2",tags:["💊 藥妝","👨‍👩‍👧 親子推薦","⭐ 我的必買"],map:aeonDrug,priority:true},
  {id:"roihi-cream",name:"ロイヒクリーム フェルビ",brand:"Nichiban",category:"💊 日本藥妝",image:img("5F02550C-4B74-47D9-9649-9A4C192A2978.png"),reason:"不喜歡貼布時的成人外用備案；用法與禁忌先看說明。",price:"約 ¥700–1,000",place:"AEON 1F Drug／H&BC",day:"D2",tags:["💊 藥妝","成人用"],map:aeonDrug},
  {id:"ice-no-mi",name:"アイスの実 濃いぶどう",brand:"Glico",category:"🏪 超商限定",image:img("67892B12-AACE-4387-AC1E-9B1974913F20.png"),reason:"炎熱行程後適合立即吃，不占行李空間。",price:"約 ¥180–250",place:"Hilton 周邊 7-Eleven 冷凍櫃",day:"D3",tags:["🏪 超商","👨‍👩‍👧 親子推薦","⭐ 我的必買"],map:nagoyaSeven,priority:true},
  {id:"gasupitan",name:"ガスピタンa 18錠",brand:"小林製藥",category:"💊 日本藥妝",image:img("70796AC7-6825-4FD3-ACB7-E1A2402CD77D.png"),reason:"只有腹脹需求時詢問藥師，不列為無目的囤貨。",price:"約 ¥700–1,000",place:"AEON 1F Drug／H&BC",day:"D2",tags:["💊 藥妝","有需求才買"],map:aeonDrug},
  {id:"japan-drinks",name:"鹽味荔枝／果實天然水",brand:"Kirin／Suntory",category:"🍫 零食飲料",image:img("78897150-7305-4B9A-BAF6-BAD081D68C53.png"),reason:"日本夏季補水口味，買一瓶當日喝，不必帶回台灣。",price:"約 ¥150–220／瓶",place:"AEON 食品樓層",day:"D2",tags:["夏季","👨‍👩‍👧 親子推薦"],map:aeonFood},
  {id:"stain-pen",name:"衣物去漬筆",brand:"matsukiyo",category:"🏠 居家生活",image:img("8032633B-62B4-407B-9E0D-74C885EFC7FE.png"),reason:"親子旅行吃東西弄髒衣物時能立刻處理，體積很小。",price:"約 ¥300–600",place:"AEON 1F Drug／H&BC",day:"D2",tags:["🏠 生活","👨‍👩‍👧 親子推薦"],map:aeonDrug},
  {id:"apple-chips",name:"青森蘋果脆片",brand:"3COINS Select",category:"🛍 3COINS 推薦",image:img("827E652D-904A-4EC0-9407-CBB6657CCC92.png"),reason:"原料直觀、輕巧好分食；以現場庫存與成分標示為準。",price:"約 ¥330–550",place:"AEON 1F 3COINS+plus [93]",day:"D2",tags:["🛍 3COINS","👨‍👩‍👧 親子推薦"],map:aeon3coins},
  {id:"ultimune-hand",name:"Ultimune Power Infusing Hand Cream",brand:"SHISEIDO",category:"💄 美容保養",image:img("8FC43C53-BEB6-4894-B6DB-1E08EE3A2A56.jpeg"),reason:"體積小、送禮也體面，先試香氣與膚感再買。",price:"約 ¥2,200",place:"AEON 化妝品區／百貨美妝",day:"D2",tags:["💄 保養","送禮","⭐ 我的必買"],map:aeonDhc,priority:true},
  {id:"mouko-tanmen",name:"蒙古タンメン中本 辛旨味噌",brand:"7-Premium",category:"🏪 超商限定",image:img("950D7F3F-E668-4B09-B755-36434F172999.jpeg"),reason:"7-Eleven 代表性辣味泡麵，喜歡辣再買，避免佔行李。",price:"約 ¥250–350",place:"Hilton 周邊 7-Eleven",day:"D3",tags:["🏪 超商限定","辣味"],map:nagoyaSeven},
  {id:"anmin-help",name:"安眠ヘルプ",brand:"小林製藥",category:"💊 日本藥妝",image:img("9DA9BDF0-5923-4034-92DC-31A5DB056707.jpeg"),reason:"睡眠補充品不是旅行必需；僅在本人有需求且確認成分後購買。",price:"約 ¥1,500–2,500",place:"AEON 1F Drug／H&BC",day:"D2",tags:["💊 保健","有需求才買"],map:aeonDrug},
  {id:"sharimoni-gummy",name:"しゃりもにグミ／しゃりin",brand:"Kabaya",category:"🍫 零食飲料",image:img("9E696DB4-D012-4B58-A2EA-89D4DB4CD0F6.png"),reason:"外脆內Q的口感有特色，適合女兒挑一包現吃。",price:"約 ¥150–250／包",place:"AEON 食品樓層",day:"D2",tags:["🔥 熱門","👨‍👩‍👧 親子推薦"],map:aeonFood},
  {id:"foot-sheets",name:"休足時間／足リラシート",brand:"LION／中村",category:"💊 日本藥妝",image:img("A4C293D4-2766-49EA-88F9-A08828A1E28B.png"),reason:"每天步行後可立即使用，選一款即可，不重複買。",price:"約 ¥600–1,000",place:"AEON 1F Drug／H&BC",day:"D2",tags:["💊 藥妝","旅行實用","⭐ 我的必買"],map:aeonDrug,priority:true},
  {id:"dhc-gaba",name:"GABA 200mg 30日分",brand:"DHC",category:"💊 日本藥妝",image:img("A5886BC1-2472-48B8-8B06-9D793EBCDE14.jpeg"),reason:"保健品只按個人需求買；先確認既有用藥與成分。",price:"約 ¥900–1,300",place:"AEON 1F DHC [84]",day:"D2",tags:["💊 保健","有需求才買"],map:aeonDhc},
  {id:"liquid-muhi",name:"液體 MUHI S",brand:"池田模範堂",category:"💊 日本藥妝",image:img("B4A336A4-8AAA-458D-A758-23BF08638A08.jpeg"),reason:"八月蚊蟲叮咬的實用備品，依兒童年齡與用法標示使用。",price:"約 ¥600–900",place:"AEON 1F Drug／H&BC",day:"D2",tags:["💊 藥妝","夏季","👨‍👩‍👧 親子推薦","⭐ 我的必買"],map:aeonDrug,priority:true},
  {id:"restamin-cream",name:"レスタミンコーワクリーム",brand:"Kowa",category:"💊 日本藥妝",image:img("C31F5A6B-55AF-4A42-A6AE-7C9881E81A3B.png"),reason:"皮膚搔癢外用備案；用途不同於止痛貼，購買前問藥師。",price:"約 ¥700–1,000",place:"AEON 1F Drug／H&BC",day:"D2",tags:["💊 藥妝","外用"],map:aeonDrug},
  {id:"yamaokaya-cup",name:"ラーメン山岡家 新・醤油ラーメン",brand:"Sanyo Foods",category:"🏪 超商限定",image:img("C58CE6B5-0A44-419C-9684-E600FECC034D.png"),reason:"日本連鎖拉麵杯麵版本，想帶回比較口味再買一杯。",price:"約 ¥300–400",place:"Hilton 周邊 7-Eleven／超商",day:"D3",tags:["🏪 超商","泡麵"],map:nagoyaSeven},
  {id:"loxonin-tape",name:"LOXONIN EX Tape 21枚",brand:"第一三共",category:"💊 日本藥妝",image:img("E3AA5B08-418B-4C2F-922C-BFEBD688B2A9.jpeg"),reason:"成人痠痛常備，成分與禁忌須確認；不與同類貼布重複囤。",price:"約 ¥1,400–2,000",place:"AEON 1F Drug／H&BC",day:"D2",tags:["💊 藥妝","成人用","⭐ 我的必買"],map:aeonDrug,priority:true},
  {id:"clean-dental",name:"クリーンデンタル 美白牙膏",brand:"第一三共",category:"🏠 居家生活",image:img("F19ADD77-F465-4A25-BA45-D5FA91092664.jpeg"),reason:"日本藥用牙膏，日常可持續使用；先接受其藥草風味再買。",price:"約 ¥1,200–1,600",place:"AEON 1F Drug／H&BC",day:"D2",tags:["日用品","💊 藥妝","⭐ 我的必買"],map:aeonDrug,priority:true},
  {id:"3coins-holder",name:"行李箱飲料杯架",brand:"3COINS",category:"🛍 3COINS 推薦",image:img("F3EA4836-01C3-4770-A0BE-6ACAFDA5BB95.jpeg"),reason:"機場移動時能空出雙手，這趟買完就能立刻使用。",price:"約 ¥550–880",place:"AEON 1F 3COINS+plus [93]",day:"D2",tags:["🛍 3COINS","旅行用品","⭐ 我的必買"],map:aeon3coins,priority:true},
  {id:"refa-dryer-se",name:"ReFa BEAUTECH DRYER SE White Gold",brand:"ReFa",category:"⚡ 美容家電",image:img("08C2448B-2725-41ED-9886-DD4112037844.jpeg"),reason:"2026 百貨限定 White Gold，ReFa 史上最小、最輕量款；購買前確認台灣電壓、保固與退稅。",price:"官方售價 ¥33,000",place:"JR 名古屋高島屋 ReFa 3F（有自由時間才去）",day:"D3",tags:["⚡ 電器","百貨限定色","🔥 2026 新款"],map:gm("ReFa ジェイアール名古屋タカシマヤ")},
  {id:"panasonic-dryer",name:"Ionity EH-NE7N／EH-NE5N 吹風機",brand:"Panasonic",category:"⚡ 美容家電",image:img("37ECA493-9BD6-4F2F-9B92-9CB4B2D470DD.png"),reason:"圖中為兩款速乾大風量機型；NE7N 多礦物負離子與 UV Care，NE5N 是較簡潔版本。先確認電壓與型號。",price:"開放價格；NE7N 約 ¥8,000–11,000／NE5N 約 ¥5,000–8,000",place:"Bic Camera 名古屋站西店（有自由時間才去）",day:"D3",tags:["⚡ 電器","Panasonic","型號比較"],map:gm("ビックカメラ 名古屋駅西店")},
  {id:"panasonic-shaver",name:"攜帶式刮鬍刀 ES-RS10",brand:"Panasonic",category:"⚡ 美容家電",image:img("403FFA91-4308-48AC-AFCA-9FD01207C845.jpeg"),reason:"日本製、約 75g、兩顆 AA 電池可用，適合先生旅行備用；此款不可水洗。",price:"開放價格；約 ¥1,500–2,500",place:"Bic Camera 名古屋站西店（有自由時間才去）",day:"D3",tags:["⚡ 電器","👨 男性推薦","日本製"],map:gm("ビックカメラ 名古屋駅西店")},
  {id:"matsukiyo-shoulder-patch",name:"Pain Relief Plaster 肩こり 140枚",brand:"matsukiyo",category:"💊 日本藥妝",image:img("7406C4A8-9D62-419C-B885-0A9CF3F75617.png"),reason:"圖片中央可辨識為 matsukiyo 肩こり／筋肉痛用 Pain Relief Plaster 140枚；包裝旁另有同系列筋肉痛商品。",price:"圖片標價 ¥980（含稅約 ¥1,078）",place:"AEON 1F Drug／H&BC",day:"D2",tags:["💊 藥妝","肩頸貼布","圖片可辨識包裝"],map:aeonDrug},
  {id:"hirumild-cream",name:"ヒルマイルドクリーム 30g",brand:"健栄製薬",category:"💊 日本藥妝",image:img("B657A0CA-3FFF-4423-8395-A12F89BA0597.jpeg"),reason:"紫色軟管已確認為肝素類似物質 0.3% 的第2類醫藥品，用於乾燥肌照護；依說明書或藥師指示使用。",price:"官方未稅建議價 ¥980",place:"AEON 1F Drug／H&BC",day:"D2",tags:["💊 藥妝","乾燥肌","第2類醫藥品"],map:aeonDrug}
];

const legacyMustBuys:MustBuyItem[]=shoppingGuides.map(x=>({id:x.id,name:x.name,brand:x.buy.split(" ")[0],category:x.id==="alinamin"||x.id==="hyakuso"?"💊 日本藥妝":x.id==="cezanne"||x.id==="ululis"||x.id==="refa"?"💄 美容保養":x.id==="chiikawa-book"||x.id==="ninja-goods"||x.id.startsWith("factory")||x.id.startsWith("lego-")?"🧸 親子用品":"🏠 居家生活",image:x.image,reason:x.reason,price:x.price,place:x.place,day:x.day as MustBuyItem["day"],tags:[x.category,x.rating===5?"⭐ 我的必買":"★★★★ 值得買"],map:x.map,priority:x.rating===5||["chiikawa-book","mk-tote"].includes(x.id)}));
const souvenirMustBuys:MustBuyItem[]=souvenirGuides.map(x=>({id:x.id,name:x.name,brand:x.name.split(" ")[0],category:"🎁 伴手禮",image:x.image,reason:x.reason,price:x.price,place:x.place,day:"D5",tags:["🎁 伴手禮",x.rating===5?"⭐ 我的必買":"★★★★ 值得買"],map:x.map,priority:x.rating===5}));
const mustBuyItems:MustBuyItem[]=[...legacyMustBuys,...sourceMustBuys,...souvenirMustBuys];
const shoppingCategories:("⭐ 我的必買 Shopping List"|MustBuyCategory)[]=["⭐ 我的必買 Shopping List","💊 日本藥妝","💄 美容保養","⚡ 美容家電","🍫 零食飲料","🏠 居家生活","🧸 親子用品","🛍 3COINS 推薦","🏪 超商限定","🎁 伴手禮"];

type FoodGuide={id:string;day:string;name:string;image:string;rating:number;kind:string;dish:string;reason:string;audience:string;price:string;time:string;reserve:string;beef:string;map:string};
const foodGuides:FoodGuide[]=[
  {id:"d1-fast",day:"D1",name:"機場便利商店快速餐",image:"/images/day1/comfort_breakfast.jpg",rating:4,kind:"抵達日最穩",dish:"飯糰、雞肉、沙拉、優格",reason:"不需等位、最不影響團體集合；晚到直接採用。",audience:"全家／孩子",price:"約 ¥700–1,500",time:"領隊解散後 15 分鐘內完成",reserve:"無須預約",beef:"逐項看成分；避開牛肉便當",map:gm("ファミリーマート セントレア アクセスプラザ")},
  {id:"suzuka-dining",day:"D2",name:"The Dining Circuit",image:"/images/suzuka/circuit_challenger.jpg",rating:5,kind:"午餐＋室內冷氣休息",dish:"依現場菜單選擇非牛午餐",reason:"新版路線第 5 站；12:30–13:25 保留約 50–55 分鐘用餐與室內冷氣休息，不要壓縮。",audience:"全家／9 歲",price:"依當日菜單",time:"12:30–13:25",reserve:"無須預約",beef:"點餐時確認肉品及高湯成分",map:gm("THE DINING 鈴鹿サーキット")},
  {id:"aeon-food",day:"D2",name:"AEON Food Court 備案",image:"/images/aeon/stores/mega_sports.jpg",rating:3,kind:"時間足夠才吃",dish:"烏龍麵、豬排或雞肉定食",reason:"選擇多、可分開點餐；但會壓縮購物時間。",audience:"全家",price:"約 ¥800–1,500",time:"停留 ≥90 分鐘才安排",reserve:"無須預約",beef:"避開燒肉與牛丼；湯底現場確認",map:gm("イオンモール鈴鹿 フードコート")},
  {id:"hilton-eel",day:"D3",name:"Hilton 源氏 鰻魚飯三吃",image:"/images/hotels/hilton_nagoya.jpg",rating:5,kind:"最省移動的名古屋名物",dish:"ひつまぶし：原味→藥味→高湯",reason:"就在住宿飯店內，不增加晚間移動；適合把一餐升級成正式晚餐。",audience:"全家／想吃鰻魚",price:"午餐參考約 ¥6,800",time:"自由晚餐且預算充足",reserve:"建議提前預約",beef:"主菜為鰻魚；訂位時再次註記不吃牛",map:gm("ヒルトン名古屋 日本料理 源氏")},
  {id:"yamamotoya",day:"D3",name:"山本屋本店 廣小路伏見",image:"/images/hotels/hilton_nagoya.jpg",rating:4,kind:"味噌煮込み代表",dish:"味噌煮込みうどん",reason:"從 Hilton 周邊較容易執行，濃厚赤味噌是名古屋代表味。",audience:"全家／重口味",price:"約 ¥1,500–2,500",time:"17:30 前較穩",reserve:"通常不必；尖峰可能排隊",beef:"確認湯底與配料是否含牛",map:gm("山本屋本店 広小路伏見店")},
  {id:"yamachan",day:"D3",name:"世界的山將 納屋橋店",image:"/images/day3/iga_ninja_show.jpg",rating:4,kind:"手羽先代表",dish:"幻之手羽先、雞肉與非牛共食菜",reason:"適合旅行團晚到的彈性晚餐，手羽先可少量分享。",audience:"全家／大人",price:"約 ¥2,000–3,500／人",time:"18:00 前或 20:00 後",reserve:"抵達時間確定後再訂",beef:"避開牛筋／牛肉菜；共食菜逐項確認",map:gm("世界の山ちゃん 納屋橋店")},
  {id:"brick-fries",day:"D4",name:"午餐／積木薯條",image:"/images/legoland/summer_2026.webp",rating:4,kind:"route_new 建議餐點",dish:"積木薯條＋現場可快速取餐的非牛午餐",reason:"依新版主線安排在潛水艇探險後、迷你大陸前；快速補給，不改動後半段順序。",audience:"全家／孩子",price:"依 2026 當日菜單",time:"潛水艇探險後",reserve:"無須預約；不需購買 Pass",beef:"點餐時確認肉品與高湯成分",map:gm("Brick House Burgers レゴランド・ジャパン")},
  {id:"yabaton-airport",day:"D5",name:"矢場豬排 Centrair",image:"/images/day1/comfort_breakfast.jpg",rating:5,kind:"味噌豬排補完",dish:"鐵板里肌豬排御膳／外帶豬排三明治",reason:"位於返程機場，若前幾天沒吃到名古屋味噌豬排，這是最後且最順路機會。",audience:"全家／先生可吃豬",price:"御膳約 ¥2,410 起；外帶較快",time:"完成團體報到與安檢安排後",reserve:"無須預約",beef:"主菜為豬；醬汁成分可再詢問",map:gm("みそかつ矢場とん 中部国際空港店")},
  {id:"kishimen-airport",day:"D5",name:"機場棋子麵／炸蝦飯糰",image:"/images/day1/comfort_breakfast.jpg",rating:4,kind:"快速名古屋小吃",dish:"きしめん＋天むす",reason:"比完整餐省時，一次補完兩種名古屋代表小吃。",audience:"全家／小食量",price:"約 ¥700–1,500",time:"登機前仍有 45 分鐘以上",reserve:"無須預約",beef:"避開和牛棋子麵；選海鮮或素湯底並確認",map:gm("中部国際空港 きしめん 天むす")}
];

type Flight={
  id:"outbound"|"return";day:number;direction:string;date:string;weekday:string;number:string;
  originCode:string;originCity:string;destinationCode:string;destinationCity:string;
  departure:string;arrival:string;duration:string;recommendedArrival:string;
  airportMap:string;airportNav:string;originOfficial:string;destinationOfficial:string;
};

const flights:Flight[]=[
  {id:"outbound",day:1,direction:"去程",date:"2026/08/09",weekday:"星期日",number:"JX838",originCode:"TPE",originCity:"台北・桃園",destinationCode:"NGO",destinationCity:"名古屋・中部",departure:"14:55",arrival:"18:45",duration:"2 小時 50 分",recommendedArrival:"11:55",airportMap:"https://www.taoyuan-airport.com/map",airportNav:gm("桃園國際機場 Taiwan Taoyuan International Airport"),originOfficial:"https://www.taoyuan-airport.com/flight_depart",destinationOfficial:"https://www.centrair.jp/tzh/flight/search/?da=A"},
  {id:"return",day:5,direction:"回程",date:"2026/08/13",weekday:"星期四",number:"JX839",originCode:"NGO",originCity:"名古屋・中部",destinationCode:"TPE",destinationCity:"台北・桃園",departure:"19:55",arrival:"22:00",duration:"3 小時 05 分",recommendedArrival:"16:55",airportMap:"https://www.centrair.jp/tzh/map/index.html",airportNav:gm("中部國際機場 Central Japan International Airport"),originOfficial:"https://www.centrair.jp/tzh/flight/search/?da=D",destinationOfficial:"https://www.taoyuan-airport.com/flight_arrival"}
];

const airlineStatusUrl="https://www.starlux-airlines.com/zh-TW/flight-status";
const airlineCheckinUrl="https://www.starlux-airlines.com/zh-TW/check-in-fly/travel-information/check-in-options/airport-check-in";
const officialTimetableUrl="https://www.centrair.jp/assets/doc/en/corporate/business/timetable_en.pdf";
const preflightChecklist=["護照","機票與訂位資料","Visit Japan Web","旅遊保險","eSIM／網路","日圓與信用卡","行動電源","兒童用品","常備藥品","飯店與預約確認","回程行李重量確認"];

const statusMeta={done:{label:"已完成預約",icon:"✓"},todo:{label:"待確認／未完成",icon:"!"},optional:{label:"選配預約",icon:"＋"},none:{label:"無須預約",icon:"○"}};
const calendarUrl=(r:Reservation,provider:"google"|"outlook")=>{const title=encodeURIComponent(`${r.day} ${r.title}`),detail=encodeURIComponent(`${r.note}\n官方：${r.official}`),location=encodeURIComponent(r.title);return provider==="google"?`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${r.start}/${r.end}&details=${detail}&location=${location}`:`https://outlook.live.com/calendar/0/deeplink/compose?subject=${title}&startdt=${r.start}&enddt=${r.end}&body=${detail}&location=${location}`};
const downloadIcs=(r:Reservation)=>{const text=`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Nagoya Family Companion//TW\r\nBEGIN:VEVENT\r\nUID:${r.id}@nagoya-family\r\nDTSTART:${r.start}\r\nDTEND:${r.end}\r\nSUMMARY:${r.day} ${r.title}\r\nDESCRIPTION:${r.note}\r\nBEGIN:VALARM\r\nTRIGGER:-PT24H\r\nACTION:DISPLAY\r\nDESCRIPTION:明日活動提醒\r\nEND:VALARM\r\nBEGIN:VALARM\r\nTRIGGER:-PT30M\r\nACTION:DISPLAY\r\nDESCRIPTION:30分鐘後活動提醒\r\nEND:VALARM\r\nEND:VEVENT\r\nEND:VCALENDAR`;const blob=new Blob([text],{type:"text/calendar;charset=utf-8"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`${r.day}-${r.id}.ics`;a.click();URL.revokeObjectURL(a.href)};

function Stars({n}:{n:number}) { return <span className="stars" aria-label={`${n} 星`}>{"★".repeat(n)}{"☆".repeat(5-n)}</span> }
function External({href,children,className=""}:{href:string;children:React.ReactNode;className?:string}) { return <a className={`button ${className}`} href={href} target="_blank" rel="noopener noreferrer">{children}<span>↗</span></a> }

function StarluxLogo(){return <div className="starlux-logo" aria-label="STARLUX Airlines"><span>✦</span><div><b>STARLUX</b><small>AIRLINES</small></div></div>}

function FlightCard({flight,compact=false}:{flight:Flight;compact?:boolean}){
  const [copyState,setCopyState]=useState<"idle"|"success"|"manual">("idle");
  const [showIphone,setShowIphone]=useState(false);
  const taoyuanOfficial=flight.id==="outbound"?flight.originOfficial:flight.destinationOfficial;
  const centrairOfficial=flight.id==="outbound"?flight.destinationOfficial:flight.originOfficial;
  const copyFlightNumber=async()=>{
    try{
      if(!navigator.clipboard?.writeText) throw new Error("clipboard unavailable");
      await navigator.clipboard.writeText(flight.number);
      setCopyState("success");
    }catch{setCopyState("manual")}
  };
  return <article className={`flight-card ${compact?"compact-flight":""}`}>
    <div className="flight-card-head"><StarluxLogo/><div><span>{flight.direction}</span><b>{flight.number}</b></div></div>
    <div className="flight-date">{flight.date} · {flight.weekday}</div>
    <div className="flight-route"><div><strong>{flight.departure}</strong><b>{flight.originCode}</b><small>{flight.originCity}</small></div><div className="flight-path"><span>✈</span><i/></div><div><strong>{flight.arrival}</strong><b>{flight.destinationCode}</b><small>{flight.destinationCity}</small></div></div>
    <p className="flight-official-reminder">即時航班、航廈、櫃檯、登機門與行李轉盤資訊，請於出發當日透過航空公司或機場官方頁面確認。</p>
    <div className="flight-actions">
      <button className="button primary" onClick={copyFlightNumber}>複製航班號 <span>□</span></button>
      <button className="button secondary" onClick={()=>setShowIphone(true)}>使用 iPhone 查看航班 <span>＋</span></button>
      <External href={airlineStatusUrl}>星宇航空官方航班動態</External>
      <External href={taoyuanOfficial}>桃園國際機場官方航班資訊</External>
      <External href={centrairOfficial}>中部國際機場官方航班資訊</External>
    </div>
    {copyState==="success"&&<p className="copy-message" role="status">已複製航班號，可貼到iPhone搜尋、Safari網址列、訊息或備忘錄查看航班資訊。</p>}
    {copyState==="manual"&&<div className="copy-fallback" role="status"><b>瀏覽器無法自動複製，請手動選取航班號：</b><input readOnly value={flight.number} onFocus={event=>event.currentTarget.select()} aria-label={`手動選取航班號 ${flight.number}`}/><small>選取後可貼到 iPhone 搜尋、Safari 網址列、訊息或備忘錄。</small></div>}
    {showIphone&&<div className="iphone-flight-help" role="dialog" aria-modal="true" aria-labelledby={`iphone-help-${flight.id}`}><div><div className="iphone-help-head"><h3 id={`iphone-help-${flight.id}`}>在iPhone查看航班動態</h3><button onClick={()=>setShowIphone(false)} aria-label="關閉 iPhone 航班說明">×</button></div><ol><li>點擊「複製航班號」</li><li>將航班號貼到iPhone搜尋、Safari網址列、訊息或備忘錄</li><li>Apple系統若成功辨識航班，點擊航班號即可查看航線與航班動態</li><li>實際資訊仍以航空公司及機場公告為準</li></ol><strong>此功能使用iPhone內建的航班辨識，不代表Family Companion與Apple備忘錄同步。</strong><button className="button primary" onClick={()=>setShowIphone(false)}>關閉說明</button></div></div>}
  </article>
}

function FlightMini({flight,onOpen}:{flight:Flight;onOpen:()=>void}){return <article className="flight-mini"><div><span>{flight.direction} · {flight.date}</span><h3>{flight.number}</h3><p>{flight.originCode} {flight.departure} → {flight.destinationCode} {flight.arrival}</p></div><div><small>即時狀態</small><b>出發當日查官方頁面</b><button onClick={onOpen}>完整資訊</button></div></article>}

function PreflightChecklist({checked,toggle}:{checked:Record<string,boolean>;toggle:(key:string)=>void}){return <section className="preflight-card"><div className="preflight-head"><span>READY TO FLY</span><h2>行前 Checklist</h2><p>勾選結果儲存在這支手機的瀏覽器中，重新整理不會清空。</p></div><div className="checklist">{preflightChecklist.map((item,i)=>{const key=`preflight-${i}`;return <label key={item} className={checked[key]?"done":""}><input type="checkbox" checked={!!checked[key]} onChange={()=>toggle(key)}/><span>✓</span><b>{item}</b></label>})}</div></section>}

function DepartureDashboard({flight,mode,onOpen,checked,toggle}:{flight:Flight;mode:string;onOpen:()=>void;checked:Record<string,boolean>;toggle:(key:string)=>void}){return <section className="departure-dashboard"><div className="departure-label"><span>DEPARTURE DASHBOARD</span><b>{mode}</b></div><div className="departure-flight"><StarluxLogo/><div><span>{flight.direction}航班</span><h2>{flight.number}</h2><p>{flight.date} · {flight.originCode} {flight.departure} → {flight.destinationCode} {flight.arrival}</p></div></div><div className="departure-stats"><div><span>建議抵達機場</span><b>{flight.recommendedArrival}</b><small>表定起飛前 3 小時</small></div><div><span>即時狀態</span><b>尚未開放</b><small>不顯示推測資料</small></div></div><div className="departure-actions"><External href={flight.airportNav} className="primary">導航至{flight.originCode}機場</External><button className="button secondary" onClick={onOpen}>航班資訊入口 <span>→</span></button></div><details className="dashboard-checklist"><summary>行前檢查入口 <span>＋</span></summary><PreflightChecklist checked={checked} toggle={toggle}/></details></section>}

function AirportInfo(){return <div className="airport-grid">
  <article className="airport-card"><div><span>TPE</span><h3>桃園國際機場</h3><p>去程建議 11:55 前抵達；實際報到櫃檯、航廈與登機門請於出發當日確認。</p></div><div className="airport-links"><External href="https://www.taoyuan-airport.com/flight_depart">官方航班查詢</External><External href="https://www.taoyuan-airport.com/map">航廈地圖</External><External href={gm("桃園國際機場 Taiwan Taoyuan International Airport")}>前往機場導航</External><External href={airlineCheckinUrl}>STARLUX 報到資訊</External></div><div className="airport-tip"><b>行動電源</b><p>每人最多 2 個、每個不超過 100Wh；只能隨身攜帶，不可托運，飛行中不可使用或充電，且勿放上方行李櫃。</p><External href="https://www.starlux-airlines.com/en-Global/check-in-fly/travel-information/inflight-notice/regulations-on-the-use-of-electronic-devices">官方規範</External></div></article>
  <article className="airport-card"><div><span>NGO</span><h3>名古屋中部國際機場</h3><p>回程建議 16:55 前抵達；團體巴士與報到流程以領隊公告優先。</p></div><div className="airport-links"><External href="https://www.centrair.jp/tzh/flight/index.html">官方航班查詢</External><External href="https://www.centrair.jp/tzh/map/index.html">航廈地圖</External><External href={gm("中部國際機場 Central Japan International Airport")}>前往機場導航</External><External href={airlineCheckinUrl}>報到與安檢提醒</External><External href="https://www.centrair.jp/tzh/shop-dine/shop/">免稅店／最後採買</External><External href="https://www.centrair.jp/tzh/access/index.html">最後一站至機場・官方交通</External></div><div className="airport-tip"><b>最後採買順序</b><p>先完成團體報到與行李處理，再依剩餘時間購買常溫伴手禮；不可為購物壓縮安檢與登機時間。</p></div></article>
  </div>}

function LiveUpdates({onOpenFlights}:{onOpenFlights:()=>void}){return <section className="view pad-top"><SectionTitle kicker="LIVE UPDATES" title="動態資訊中心"/><div className="update-mode"><span>目前模式</span><b>JMA 正式預報＋官方航班查詢</b><p>航班未串接即時 API，不會顯示假的更新動畫、登機門或航班狀態。</p></div><SectionTitle kicker="FLIGHT STATUS" title="航班動態"/><div className="flight-mini-list">{flights.map(f=><FlightMini key={f.id} flight={f} onOpen={onOpenFlights}/>)}</div><button className="button primary full-button" onClick={onOpenFlights}>開啟 Flight Center <span>→</span></button><div className="update-grid"><article><span>WEATHER</span><h3>每日天氣</h3><b>由日本氣象廳自動更新</b><p>尚未進入預報範圍時不顯示推測資料。</p></article><article><span>TRAIN &amp; TRAFFIC</span><h3>交通狀況</h3><b>將於出發前 3 天及旅行當日更新</b><p>團體遊覽車仍以領隊公告為準。</p></article><article><span>ATTRACTION NOTICES</span><h3>景點公告</h3><b>將於出發前 7 天重新確認</b><p>確認營運、表演與臨時休園資訊。</p></article></div><SectionTitle kicker="RESERVATION ALERTS" title="目前預約與提醒"/><div className="update-reservations">{reservations.map(r=>{const status=statusMeta[r.status];return <div key={r.id}><span>{status.icon}</span><div><b>{r.title}</b><small>{r.day} · {r.time} · {status.label}</small></div></div>})}</div></section>}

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
  const [shopCategory,setShopCategory] = useState<(typeof shoppingCategories)[number]>("⭐ 我的必買 Shopping List");
  const [sakaeWalk,setSakaeWalk] = useState<{focus?:PlaceId}|null>(null);
  const day = days.find(d=>d.id===dayId)!;
  const tripState=useMemo(()=>getTokyoTripState(),[]);

  useEffect(()=>{
    const saved=localStorage.getItem("nagoya-checks"); if(saved) setChecked(JSON.parse(saved));
    if(window.location.hash==="#parents-must-buy"){
      setTab("guide");
      window.setTimeout(()=>document.getElementById("parents-must-buy")?.scrollIntoView(),0);
    }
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

  const switchDay=(id:number)=>{setDayId(id);setNow(id===4?"09:00":"13:30");setMeeting(id===4?"15:00":id===2?"16:30":"17:00");setTab("day");window.scrollTo({top:0,behavior:"smooth"})};
  const toggle=(key:string)=>setChecked(v=>({...v,[key]:!v[key]}));
  const openFlightCenter=()=>{setTab("flights");window.scrollTo({top:0,behavior:"smooth"})};
  const openSakaeWalk=(focus?:PlaceId)=>setSakaeWalk({focus});
  const openParentsMustBuy=()=>{
    setTab("guide");
    setShopCategory("⭐ 我的必買 Shopping List");
    window.history.pushState(null,"","#parents-must-buy");
    window.setTimeout(()=>document.getElementById("parents-must-buy")?.scrollIntoView({behavior:"smooth"}),0);
  };
  const replan=useMemo(()=>{
    const [nh,nm]=now.split(":").map(Number), [mh,mm]=meeting.split(":").map(Number);
    const mins=(mh*60+mm)-(nh*60+nm); const buffer=dayId===5?17:dayId===4?25:dayId===2?20:15; const usable=mins-buffer;
    if(dayId===5) return {must:["13:50 企鵝拍照","14:15 摸海豚","莉卡娃娃屋","16:43 返回集合點"],optional:usable>110?["海豚秀／水族館","Whale Shop 快買"]:["水族館選一區"],omit:usable<80?["Treasure Land","商店慢逛","次要水族區"]:["幼齡玩具區"],latest:"16:43"};
    if(dayId===4) return {must:["駕駛學校","海岸巡邏總部","凱的空中射擊","水花大戰","失落王國","潛水艇探險","迷你大陸"],optional:["城市機場","樂高工廠","積木薯條","大商店／限定積木","騎士王國拍照","拋錨號","4D 劇場","積木派對","瞭望塔"],omit:["The Dragon","Dragon’s Apprentice","Flying NINJAGO","旋轉衝浪類設施"],latest:"15:00 集合離園"};
    const left=day.stops.filter((_,i)=>!checked[`d${dayId}-s${i}`]);
    return {must:left.slice(0,Math.max(1,usable>150?3:2)).map(s=>s.name),optional:usable>100?left.slice(3,5).map(s=>s.name):left.slice(2,3).map(s=>s.name),omit:(usable<90?left.slice(2):left.slice(5)).map(s=>s.name),latest:`集合前 ${buffer} 分鐘開始返回`};
  },[now,meeting,wait,dayId,checked,day]);

  const nav=[{id:"today",icon:"⌂",label:"Home"},{id:"days",icon:"▦",label:"行程"},{id:"flights",icon:"✈",label:"航班"},{id:"updates",icon:"↻",label:"動態"},{id:"maps",icon:"⌖",label:"地圖"},{id:"reservations",icon:"◷",label:"預約"},{id:"guide",icon:"◇",label:"必買"}];
  const today=days[(tripState.autoDay??(tripState.phase==="after"?5:1))-1];
  const todayMap=dayMapBundles.find(x=>x.day===today.id)!;
  const homeFlight=tripState.phase==="before"||today.id===1?flights[0]:flights[1];
  const flightDashboardMode=tripState.phase==="before"?`距離出發 ${tripState.countdown} 天`:tripState.phase==="trip"&&today.id===1?"今日去程航班":tripState.phase==="trip"&&today.id===5?"今日回程航班":tripState.phase==="trip"?"下一個航班":"旅程航班紀錄";

  return <main>
    <header className="topbar"><div><span className="eyebrow">2026 NAGOYA</span><h1>名古屋親子團 Companion</h1></div><button className="round" onClick={async()=>{if(install){await install.prompt();setInstall(null)}else setToast("iPhone：分享 → 加入主畫面")}} aria-label="加入主畫面">＋</button></header>
    {tab==="today" && <section className="view">
      <div className="today-mode"><span>{tripState.phase==="before"?`日本時間・距離出發 ${tripState.countdown} 天`:tripState.phase==="trip"?"日本時間・自動顯示今日":"旅程已結束"}</span></div>
      <div className="today-hero home-hero" style={{backgroundImage:"linear-gradient(180deg,rgba(9,28,45,.06),rgba(9,28,45,.86)),url(/images/home/nagoya_castle_official.jpg)"}}>
        <div className="hero-content"><span className="pill light">8/9–8/13 · FAMILY TRIP</span><p>TRAVEL COMPANION V5</p><h2>2026 名古屋喵星球雙樂園五日</h2><div className="hero-row"><span>兩大樂園・忍者體驗・南知多・購物</span><span>日本時間</span></div></div>
      </div>
      <DepartureDashboard flight={homeFlight} mode={flightDashboardMode} onOpen={openFlightCenter} checked={checked} toggle={toggle}/>
      <JourneyWeather onSelectDay={switchDay}/>
      <section className="next-card accent"><div className="time-badge"><b>{tripState.phase==="before"?tripState.countdown:today.id===5?"13:50":`D${today.id}`}</b><small>{tripState.phase==="before"?"天":today.id===5?"固定":"Today"}</small></div><div><span className="label">{tripState.phase==="before"?"距離 8/9 出發":"下一個活動"}</span><h3>{tripState.phase==="before"?"完整行程已準備好":today.next}</h3><p>{tripState.phase==="before"?"可先切換 Day1～Day5 查看與整理 Checklist":today.meeting}</p></div></section>
      <div className="count-grid"><section className="mini-card dark"><span>{tripState.phase==="before"?"出發日期":"集合／回程"}</span><strong>{tripState.phase==="before"?"8/9":today.id===5?"17:00":"依公告"}</strong><small>{today.meeting}</small></section><section className="mini-card weather"><span>天氣來源</span><strong>JMA</strong><small>日本氣象廳正式預報</small></section></div>
      <div className="action-row"><External href={todayMap.route} className="primary">⌖ 今日全日多點地圖</External><button className="button secondary" onClick={()=>{setDayId(today.id);setShowReplan(true);setTab("day")}}>↻ 重新排行程</button></div>
      <section className="lodging-chain home-lodging"><div><span>今早出發</span><b>{today.lodging.origin}</b></div><i>→</i><div><span>前往第一站</span><b>{today.lodging.transfer}</b></div><i>→</i><div><span>今晚</span><b>{today.lodging.night}</b></div></section>
      <SectionTitle kicker="TODAY'S THREE" title="今天，只記得這三件事"/>
      <div className="must-list">{today.highlights.map((x,i)=><label key={x} className={checked[`today-${today.id}-${i}`]?"done":""}><input type="checkbox" checked={!!checked[`today-${today.id}-${i}`]} onChange={()=>toggle(`today-${today.id}-${i}`)}/><span className="number">0{i+1}</span><b>{x}</b></label>)}</div>
      <div className="buy-eat"><section><span>★★★★★ 今日必買</span><h3>{today.buy}</h3><p>依今日優先級執行</p></section><section><span>今日必吃</span><h3>{today.eat}</h3><p>不影響集合時間</p></section></div>
      <SectionTitle kicker="DAY NAVIGATION" title="五天行程（唯一導覽）"/><div className="pretrip-overview">{days.map(d=><button key={d.id} onClick={()=>switchDay(d.id)}><span>D{d.id}<small>{d.date.split(" ")[0]}</small></span><div><b>{d.title}</b><p>{d.route.join(" → ")}</p></div><i>›</i></button>)}</div>
    </section>}

    {tab==="days" && <section className="view pad-top"><SectionTitle kicker="THE JOURNEY" title="五天，一眼看懂"/><div className="journey">{days.map(d=><button key={d.id} onClick={()=>switchDay(d.id)} style={{backgroundImage:`linear-gradient(90deg,rgba(10,30,45,.88),rgba(10,30,45,.2)),url(${d.hero})`}}><span>DAY {d.id} · {d.date}</span><h2>{d.title}</h2><p>{d.area}</p><i>→</i></button>)}</div></section>}

    {tab==="day" && <DayView day={day} checked={checked} toggle={toggle} expanded={expanded} setExpanded={setExpanded} showReplan={showReplan} setShowReplan={setShowReplan} now={now} setNow={setNow} meeting={meeting} setMeeting={setMeeting} wait={wait} setWait={setWait} replan={replan} onOpenSakae={openSakaeWalk} onOpenParentsMustBuy={openParentsMustBuy}/>}

    {tab==="flights" && <section className="view pad-top"><SectionTitle kicker="FLIGHT CENTER" title="航班中心"/><p className="intro">完整保留正式站的去回程表定資訊；即時狀態只透過航空公司與機場官方頁面查看，本站不串接航班 API。</p><div className="flight-list">{flights.map(f=><FlightCard key={f.id} flight={f}/>)}</div><section className="flight-source"><b>固定班表來源</b><p>STARLUX JX838／JX839 表定時間可由中部國際機場 2026 夏季官方班表交叉確認。</p><External href={officialTimetableUrl}>開啟官方班表</External></section><SectionTitle kicker="AIRPORT GUIDE" title="機場實用資訊"/><AirportInfo/><SectionTitle kicker="BEFORE YOU GO" title="行前準備"/><PreflightChecklist checked={checked} toggle={toggle}/></section>}

    {tab==="updates" && <LiveUpdates onOpenFlights={openFlightCenter}/>}

    {tab==="maps" && <section className="view pad-top"><SectionTitle kicker="DAILY MAPS" title="每天一張全日地圖"/><p className="intro">一鍵打開當日多點路線；卡片內用顏色分類景點、美食、購物、飯店、集合與已預約活動。園區內請優先看下方官方攻略版。</p><div className="daily-map-grid">{dayMapBundles.map(m=><DailyMapCard key={m.day} bundle={m} compact/>)}</div><SectionTitle kicker="PARK & MALL" title="官方地圖＋繁中攻略版"/><div className="venue-route-list">{routeVenues.map(v=><VenueRoute key={v.id} venue={v}/>)}</div></section>}

    {tab==="reservations" && <section className="view pad-top"><SectionTitle kicker="RESERVATION CENTER" title="所有固定時間，一次管理"/><p className="intro">Apple 行事曆檔內含前一天與 30 分鐘前提醒；Google／Outlook 可在加入時確認提醒設定。</p><section className="reservation-flights"><div><span>航班提醒 · 無須另行預約</span><h3>JX838 8/9 14:55 ／ JX839 8/13 19:55</h3><p>航班狀態尚未開放；出發當日由 Flight Center 開啟指定航班查詢。</p></div><button className="button primary" onClick={openFlightCenter}>前往航班中心 <span>→</span></button></section><div className="reservation-list">{reservations.map(r=><ReservationCard key={r.id} item={r}/>)}</div><section className="no-booking"><b>無須預約／無須購買 Pass</b><p>航班已按團體訂位資料顯示；鈴鹿一般遊樂設施、甲賀忍者修行、伊賀博物館個人參觀、LEGOLAND 09:00–15:00 新版主線、Outlet／AEON 購物、Beachland 一般展區。</p><small>LEGOLAND 已由導遊確認不需要購買 Pass；旅行團的團體票與集合安排仍以領隊公告為準。</small></section></section>}

    {tab==="guide" && <section className="view pad-top"><SectionTitle kicker="MUST BUY" title="完整 Shopping Guide"/><ShoppingGuide items={mustBuyItems} category={shopCategory} setCategory={setShopCategory} checked={checked} toggle={toggle}/><SectionTitle kicker="NAGOYA FOOD" title="這趟真正吃得到"/><div className="guide-grid">{foodGuides.map(x=><FoodGuideCard key={x.id} item={x} checked={!!checked[`food-${x.id}`]} toggle={()=>toggle(`food-${x.id}`)}/>)}</div><SectionTitle kicker="TRIP TOOLS" title="旅行工具"/><section className="tool-card"><span>匯率換算 · 手動</span><div className="rate"><b>¥1 = NT$</b><input type="number" step="0.001" value={rate} onChange={e=>setRate(Number(e.target.value))}/></div><div className="conversion">{[1000,5000,10000].map(y=><p key={y}><span>¥{y.toLocaleString()}</span><b>NT${Math.round(y*rate).toLocaleString()}</b></p>)}</div><small>即時 API 尚未串接，可依信用卡或換匯價格手動調整。</small></section><button className="install-card" onClick={async()=>{if(install){await install.prompt();setInstall(null)}else setToast("iPhone：點分享，再選「加入主畫面」")}}><span>＋</span><div><b>加入手機主畫面</b><small>旅行時像 App 一樣開啟</small></div><i>→</i></button></section>}

    {sakaeWalk&&<SakaeWalkOverlay focus={sakaeWalk.focus} onBack={()=>setSakaeWalk(null)}/>}
    <nav className="bottom-nav">{nav.map(n=><button key={n.id} className={tab===n.id||(n.id==="days"&&tab==="day")?"active":""} onClick={()=>{setTab(n.id);window.scrollTo({top:0,behavior:"smooth"})}}><span>{n.icon}</span><small>{n.label}</small></button>)}</nav>
    {toast&&<div className="toast">{toast}</div>}
  </main>
}

function SectionTitle({kicker,title}:{kicker:string;title:string}){return <div className="section-title"><span>{kicker}</span><h2>{title}</h2></div>}

function DailyMapCard({bundle,compact=false}:{bundle:typeof dayMapBundles[number];compact?:boolean}){return <article className={`daily-map-card ${compact?"compact-map":""}`}><div className="daily-map-head"><span>D{bundle.day}</span><div><small>ONE-DAY MAP</small><h3>{bundle.title}</h3></div></div><div className="marker-list">{bundle.markers.map((m,i)=><a key={`${m.name}-${i}`} href={gm(m.query)} target="_blank" rel="noreferrer" className={`marker-row ${m.type}`}><span>{markerMeta[m.type].icon}</span><div><b>{m.name}</b><small>{markerMeta[m.type].label} · {m.note}</small></div><i>導航</i></a>)}</div><External href={bundle.route} className="primary">開啟全日多點 Google Maps</External><p>Google Maps 顯示標準路線標記；分類顏色與預約星號以本站卡片為準。</p></article>}

function ReservationCard({item}:{item:Reservation}){const status=statusMeta[item.status];return <article className={`reservation-card ${item.status}`}><div className="reservation-head"><span>{item.day}</span><div><small>{status.icon} {status.label}</small><h3>{item.title}</h3></div><b>{item.time}</b></div><p>{item.note}</p><dl><div><dt>日期</dt><dd>{item.date}</dd></div><div><dt>提醒</dt><dd>{item.calendarReady?"已建立行程提醒":"確認時間後開放"}</dd></div>{item.details?.map(x=><div key={x.label}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>{item.calendarReady&&<div className="calendar-actions"><button onClick={()=>downloadIcs(item)}>Apple Calendar</button><External href={calendarUrl(item,"google")}>Google Calendar</External><External href={calendarUrl(item,"outlook")}>Outlook</External></div>}<div className="reservation-links"><External href={item.official}>官方說明</External>{item.secondaryOfficial&&<External href={item.secondaryOfficial}>官方購票入口</External>}<External href={item.map}>Google Maps</External></div></article>}

function ShoppingGuide({items,category,setCategory,checked,toggle}:{items:MustBuyItem[];category:(typeof shoppingCategories)[number];setCategory:(x:(typeof shoppingCategories)[number])=>void;checked:Record<string,boolean>;toggle:(key:string)=>void}){
  const purchased=items.filter(x=>checked[`buy-${x.id}`]).length;
  const visible=category==="⭐ 我的必買 Shopping List"?items.filter(x=>x.priority):items.filter(x=>x.category===category);
  return <>
    <section className="shopping-progress"><div><span>SHOPPING PROGRESS</span><h2>{purchased} / {items.length} 已購買</h2><p>勾選狀態會保留在這支手機；重新整理不會消失。</p></div><b>{Math.round(purchased/items.length*100)}%</b><i><span style={{width:`${purchased/items.length*100}%`}}/></i></section>
    <div className="shopping-tabs" role="tablist">{shoppingCategories.map(x=>{const count=x.startsWith("⭐")?items.filter(i=>i.priority).length:items.filter(i=>i.category===x).length;return <button key={x} className={category===x?"active":""} onClick={()=>setCategory(x)}>{x}<small>{count}</small></button>})}</div>
    <section className="shopping-list-head"><span>{category.startsWith("⭐")?"★★★★★":"SHOP BY USE"}</span><h2>{category}</h2><p>{category.startsWith("⭐")?"依指定品、旅行實用性與本次可順路購買，自動整理的最終清單。":"依用途分類，不必在店內重新搜尋。"}</p></section>
    <div id="parents-must-buy" className="must-buy-grid">{visible.map(x=><MustBuyCard key={x.id} item={x} checked={!!checked[`buy-${x.id}`]} toggle={()=>toggle(`buy-${x.id}`)}/>)}</div>
  </>
}

function MustBuyCard({item,checked,toggle}:{item:MustBuyItem;checked:boolean;toggle:()=>void}){return <article className={`must-buy-card ${checked?"purchased":""}`}><img src={item.image} alt={`${item.brand} ${item.name}`}/><div><div className="must-buy-meta"><span>{item.day}</span><b>{item.category}</b></div><h3>{item.name}</h3><small className="brand">{item.brand}</small><p>{item.reason}</p><dl><div><dt>建議售價</dt><dd>{item.price}</dd></div><div><dt>購買地點</dt><dd>{item.place}</dd></div><div><dt>安排日期</dt><dd>{item.day}</dd></div></dl><div className="product-tags">{item.tags.map(tag=><span key={tag} className={tag==="爸媽指定"?"parents-badge":undefined}>{tag}</span>)}</div><div className="must-buy-actions"><External href={item.map}>Google Maps</External><button className={checked?"done":""} onClick={toggle}>{checked?"☑ 已購買":"□ 未購買"}</button></div></div></article>}

function DailyShoppingReminder({day,checked,toggle}:{day:number;checked:Record<string,boolean>;toggle:(key:string)=>void}){
  const all=mustBuyItems.filter(x=>x.day===`D${day}`);
  const list=[...all.filter(x=>x.priority),...all.filter(x=>!x.priority)].slice(0,day===2?18:day===5?10:8);
  if(!list.length)return null;
  return <section className="daily-buy-reminder"><div className="daily-buy-head"><span>{day===5?"LAST CALL":"TODAY'S PICKS"}</span><h3>{day===5?"最後採買建議":"今日推薦購買"}</h3><small>{list.filter(x=>checked[`buy-${x.id}`]).length}/{list.length} 已完成</small></div>{list.map(x=><label key={x.id} className={checked[`buy-${x.id}`]?"done":""}><input type="checkbox" checked={!!checked[`buy-${x.id}`]} onChange={()=>toggle(`buy-${x.id}`)}/><span>✓</span><div><b>{x.name}</b><small>{x.place}</small></div><em>{x.price}</em></label>)}</section>
}

function ShoppingGuideCard({item,checked,toggle}:{item:ShoppingGuide;checked:boolean;toggle:()=>void}){return <article className="guide-card"><img src={item.image} alt={item.name}/><div><div className="guide-top"><span>{item.day} · {item.category}</span><Stars n={item.rating}/></div><h3>{item.name}</h3><p className="guide-reason">{item.reason}</p><dl><div><dt>商品</dt><dd>{item.buy}</dd></div><div><dt>價格</dt><dd>{item.price}</dd></div><div><dt>適合</dt><dd>{item.audience}</dd></div><div><dt>限定</dt><dd>{item.limited}</dd></div><div><dt>位置</dt><dd>{item.place}</dd></div></dl><div className="source-line"><External href={item.source}>{item.sourceLabel}</External></div><div className="guide-actions"><External href={item.map}>店家位置</External><button className={checked?"added":""} onClick={toggle}>{checked?"✓ 已加入":"＋ 加入今日清單"}</button></div></div></article>}

function SouvenirCard({item,checked,toggle}:{item:SouvenirGuide;checked:boolean;toggle:()=>void}){return <article className="guide-card souvenir-card"><img src={item.image} alt={`${item.name} 官方包裝`}/><div><div className="guide-top"><span>{item.day} · 名古屋／愛知伴手禮</span><Stars n={item.rating}/></div><h3>{item.name}</h3><p className="guide-reason">{item.reason}</p><dl><div><dt>口味</dt><dd>{item.flavor}</dd></div><div><dt>價格</dt><dd>{item.price}</dd></div><div><dt>包裝</dt><dd>{item.pack}</dd></div><div><dt>保存</dt><dd>{item.shelf}</dd></div><div><dt>送誰</dt><dd>{item.recipient}</dd></div><div><dt>數量</dt><dd>{item.quantity}</dd></div><div><dt>位置</dt><dd>{item.place}</dd></div></dl><div className="source-line"><External href={item.source}>官方商品資料</External></div><div className="guide-actions"><External href={item.map}>實際購買地點</External><button className={checked?"added":""} onClick={toggle}>{checked?"✓ 已加入":"＋ 加入伴手禮清單"}</button></div></div></article>}

function FoodGuideCard({item,checked,toggle}:{item:FoodGuide;checked:boolean;toggle:()=>void}){return <article className="guide-card food-guide"><img src={item.image} alt={item.name}/><div><div className="guide-top"><span>{item.day} · {item.kind}</span><Stars n={item.rating}/></div><h3>{item.name}</h3><strong>{item.dish}</strong><p className="guide-reason">{item.reason}</p><dl><div><dt>價格</dt><dd>{item.price}</dd></div><div><dt>時間</dt><dd>{item.time}</dd></div><div><dt>預約</dt><dd>{item.reserve}</dd></div><div><dt>適合</dt><dd>{item.audience}</dd></div><div><dt>不吃牛</dt><dd>{item.beef}</dd></div></dl><div className="guide-actions"><External href={item.map}>餐廳地圖</External><button className={checked?"added":""} onClick={toggle}>{checked?"✓ 已加入":"＋ 加入今日清單"}</button></div></div></article>}

function SuzukaHotelStrategy(){return <section className="hotel-strategy suzuka-day-guardrails"><div className="strategy-head"><span>DAY 2 TIMING</span><h2>鈴鹿入園與離園安排</h2><p>D2 早上從 Comfort 中部國際空港搭團體遊覽車抵達；Suzuka Circuit Hotel 是當晚入住，不能使用 Hotel Gate 或 Early Park In。</p></div><div className="strategy-grid"><article><b>10:00 入園</b><p>先到大門／遊客服務中心快速整理，確認設施開放與等待時間。</p></article><article><b>午餐休息</b><p>The Dining Circuit 保留約 50–55 分鐘室內冷氣休息，不要壓縮。</p></article><article><b>16:00 收尾</b><p>不再排新設施，安排商店、洗手間與集合離園。</p></article><article><b>16:30 離園</b><p>完成集合並準時離園。</p></article></div><div className="strategy-links"><External href={gm("鈴鹿サーキットパーク メインゲート")}>大門／集合點</External><External href="https://platinumaps.jp/d/suzukacircuit_park?floor=G">官方即時電子地圖</External></div></section>}

function DiningCard({item}:{item:typeof diningCards[number]}){return <article className="food-card"><img src={item.image} alt={`${item.name} 既有研究參考圖片`}/><div><span>{item.day} · 建議用餐</span><h3>{item.name}</h3><b>{item.dish}</b><dl><div><dt>價格</dt><dd>{item.price}</dd></div><div><dt>排隊</dt><dd>{item.queue}</dd></div><div><dt>預約</dt><dd>{item.reserve}</dd></div></dl><External href={item.map}>繁中 Google Maps</External><small>先生不吃牛：請確認牛肉與牛高湯。</small></div></article>}

function RouteMapSection({dayId}:{dayId:number}){const ids=venueByDay[dayId]||[];if(!ids.length)return null;return <><SectionTitle kicker="ROUTE MAPS" title="園區繁中路線圖"/><div className="venue-route-list">{ids.map(id=><VenueRoute key={id} venue={routeVenues.find(v=>v.id===id)!}/>)}</div></>}

function SuzukaRouteDetails({steps}:{steps:RouteDetail[]}){return <section className="suzuka-route-details" aria-label="鈴鹿賽道樂園 1 至 9 建議路線">{steps.map(step=><article className="suzuka-route-step" key={step.number}><header><span>{step.number}</span><div>{step.time&&<small>{step.time}</small>}<h4>{step.title}</h4>{step.cooling&&<b>室內冷氣休息</b>}</div></header>{step.facilities&&<div className="suzuka-facilities"><strong>{step.facilityLabel||"建議設施"}</strong>{step.facilities.map(item=><span key={item}>{item}</span>)}</div>}<ul>{step.bullets.map(item=><li key={item}>{item}</li>)}</ul></article>)}</section>}

function VenueRoute({venue}:{venue:RouteVenue}){
  const [mode,setMode]=useState<"full"|"short">("full");
  const [lightbox,setLightbox]=useState<{src:string;title:string}|null>(null);
  const steps=mode==="full"?venue.full:venue.short;
  return <article className={`venue-route-card venue-${venue.id}`}>
    <div className="venue-route-head">
      <div><span>{venue.routeArtwork?"家庭建議路線圖":"官方樓層攻略"}</span><h3>{venue.title}</h3><p>{venue.meta}</p></div>
      <External href={venue.official}>{venue.id==="legoland"?"LEGOLAND 官方地圖頁":venue.id==="suzuka"?"鈴鹿官方網站":"開啟原始官方地圖"}</External>
    </div>
    {venue.callouts&&<div className="map-callouts">{venue.callouts.map(x=><b key={x}>{x}</b>)}</div>}
    {venue.principle&&<section className="suzuka-principle-card"><h4>{venue.principle.title}</h4><p>{venue.principle.text}</p></section>}
    {venue.id!=="legoland"&&venue.id!=="suzuka"&&<div className="route-toggle"><button className={mode==="full"?"active":""} onClick={()=>setMode("full")}>完整版</button><button className={mode==="short"?"active":""} onClick={()=>setMode("short")}>時間不足版</button></div>}
    {venue.interactionHint&&<p className="suzuka-map-hint">{venue.interactionHint}</p>}
    {venue.mapImage&&<button className="route-map-preview" onClick={()=>setLightbox({src:venue.mapImage!,title:`${venue.title}建議路線圖`})} aria-label={`放大查看${venue.title}建議路線圖`}><img src={venue.mapImage} alt={`${venue.title}建議路線圖`} loading="lazy"/></button>}
    {venue.mapImage&&<div className="route-map-actions">
      <button className="button primary" onClick={()=>setLightbox({src:venue.mapImage!,title:`${venue.title}建議路線圖`})}>{venue.id==="legoland"?"放大查看 route_new 路線圖":venue.id==="suzuka"?"全螢幕查看鈴鹿路線圖":"放大查看建議路線圖"} <span>＋</span></button>
      {venue.localOfficial&&venue.localOfficialType==="image"&&<button className="button secondary" onClick={()=>setLightbox({src:venue.localOfficial!,title:`${venue.title}原始樂園地圖`})}>{venue.id==="legoland"?"查看原始樂園地圖":"網站內查看官方原圖"} <span>＋</span></button>}
      {venue.localOfficial&&venue.localOfficialType==="pdf"&&<External href={venue.localOfficial}>網站內查看官方原圖</External>}
    </div>}
    {venue.resources&&<div className="suzuka-resource-list">{venue.resources.map(resource=><a key={resource.title} className="suzuka-resource-link" href={resource.url} target="_blank" rel="noopener noreferrer"><div><strong>{resource.title}</strong><small>{resource.description}</small></div><span aria-hidden="true">外部開啟 ↗</span></a>)}</div>}
    {venue.priorityGroups&&<>{venue.priorityTitle&&<h4 className="route-priority-title">{venue.priorityTitle}</h4>}<div className="route-priority-grid" aria-label={`${venue.title}設施分類`}>{venue.priorityGroups.map(group=><section key={group.label} className={group.tone}><b>{group.label}</b><p>{group.items.join("・")}</p></section>)}</div></>}
    {venue.routeArtwork&&<p className="route-map-disclaimer">此為依官方地圖製作的建議路線；實際設施、開放時間與現場動線以園區公告為準。</p>}
    {venue.id==="aeon"&&<div className="aeon-schematic"><section><b>1F</b><span>南：mont-bell 34</span><span>西：Drug／H&amp;BC</span><span>北：Loft 48・MEGA 51</span><i>洗手間・上樓 ⇧</i></section><section><b>2F</b><span>北：MUJI 244</span><span>未來屋 247</span><span>Dream Capsule 260</span><i>回集合入口 ⇩</i></section></div>}
    {venue.routeDetails?<SuzukaRouteDetails steps={venue.routeDetails}/>:<div className="route-flow" aria-label={`${venue.title}${mode==="full"?"完整版":"時間不足版"}路線`}>{steps.map((step,i)=><div key={`${step}-${i}`}><span>{i===0?"起":i===steps.length-1?"終":String(i+1).padStart(2,"0")}</span><b>{step}</b>{i<steps.length-1&&<i>→</i>}</div>)}</div>}
    {venue.tips&&<div className="map-tips">{venue.tips.map(x=><p key={x}>✓ {x}</p>)}</div>}
    {venue.rain&&<details className="rain-route"><summary>雨天／備用路線</summary><p>{venue.rain}</p></details>}
    {venue.id!=="suzuka"&&<div className="route-legend"><span>● 必玩／必看</span><span>◆ 餐廳／洗手間</span><span>◎ 集合點</span><span>↩ 最後撤退路線</span></div>}
    {lightbox&&((venue.id==="legoland"||venue.id==="suzuka")?<LegolandImageViewer src={lightbox.src} alt={lightbox.title} title={lightbox.title} onClose={()=>setLightbox(null)}/>:<MapLightbox src={lightbox.src} alt={lightbox.title} title={lightbox.title} onClose={()=>setLightbox(null)}/>)}
  </article>
}

function DayView({day,checked,toggle,expanded,setExpanded,showReplan,setShowReplan,now,setNow,meeting,setMeeting,wait,setWait,replan,onOpenSakae,onOpenParentsMustBuy}:{day:Day;checked:Record<string,boolean>;toggle:(k:string)=>void;expanded:string|null;setExpanded:(v:string|null)=>void;showReplan:boolean;setShowReplan:(v:boolean)=>void;now:string;setNow:(v:string)=>void;meeting:string;setMeeting:(v:string)=>void;wait:number;setWait:(v:number)=>void;replan:{must:string[];optional:string[];omit:string[];latest:string};onOpenSakae:(focus?:PlaceId)=>void;onOpenParentsMustBuy:()=>void}){
  const dayMap=dayMapBundles.find(x=>x.day===day.id)!;
  const flight=flights.find(f=>f.day===day.id);
  return <section className={`day-page day-${day.id}`}>
    <div className="day-hero" style={{backgroundImage:`linear-gradient(180deg,rgba(8,26,42,.05),rgba(8,26,42,.86)),url(${day.hero})`}}><button className="back" onClick={()=>history.back()} aria-label="返回">‹</button><div><span className="pill light">DAY {day.id} · {day.date}</span><h2>{day.title}</h2><p>{day.area}</p></div></div>
    <div className="day-body">
      <div className="dashboard"><section><span>下一個活動</span><b>{day.next}</b></section><section><span>集合</span><b>{day.meeting}</b></section><section><span>預估花費</span><b>{day.spend}</b></section><section><span>天氣來源</span><b>日本氣象廳 JMA</b></section></div>
      <DayWeather dayId={day.id}/>
      <section className="lodging-chain"><div><span>今早出發</span><b>{day.lodging.origin}</b></div><i>→</i><div><span>前往第一站</span><b>{day.lodging.transfer}</b></div><i>→</i><div><span>今晚住宿</span><b>{day.lodging.night}</b></div></section>
      {flight&&<><SectionTitle kicker={`${flight.direction.toUpperCase()} FLIGHT`} title={`${flight.direction}航班 ${flight.number}`}/><FlightCard flight={flight} compact/></>}
      <div className="action-row"><External href={dayMap.route} className="primary">⌖ 全日多點 Google Maps</External><button className="button secondary" onClick={()=>setShowReplan(!showReplan)}>↻ 實際時間重排</button></div>
      {showReplan&&<section className="replan"><div className="replan-head"><div><span>TRIP RESCUE</span><h2>現在來得及玩什麼？</h2></div><button onClick={()=>setShowReplan(false)}>×</button></div><div className="form-grid"><label>現在時間<input type="time" value={now} onChange={e=>setNow(e.target.value)}/></label><label>最晚集合<input type="time" value={meeting} onChange={e=>setMeeting(e.target.value)}/></label><label className="wide">主要設施等待時間 <b>{wait} 分</b><input type="range" min="0" max="120" step="5" value={wait} onChange={e=>setWait(Number(e.target.value))}/></label></div><div className="plan-output"><PlanCol type="keep" title="必須保留" items={replan.must}/><PlanCol type="maybe" title="有時間再做" items={replan.optional}/><PlanCol type="skip" title="建議省略" items={replan.omit}/></div><p className="latest">最晚返回：<b>{replan.latest}</b></p></section>}
      <SectionTitle kicker="TOP THREE" title="今日三件必做"/><div className="must-list compact">{day.highlights.map((x,i)=><label key={x} className={checked[`d${day.id}-h${i}`]?"done":""}><input type="checkbox" checked={!!checked[`d${day.id}-h${i}`]} onChange={()=>toggle(`d${day.id}-h${i}`)}/><span className="number">0{i+1}</span><b>{x}</b></label>)}</div>
      <SectionTitle kicker="BEST ROUTE" title={day.id===4?"09:00–15:00 route_new 主線":day.id===2?"10:00 入園｜16:30 離園":"PDF 原始順序＋補充動線"}/><div className="route"><div className="route-line"/>{day.route.map((r,i)=><div key={r}><span>{i+1}</span><p><b>{r}</b>{i===0&&<small>{day.id===4?"新版主線起點":day.id===2?"新版 1–9 路線起點":"PDF 主行程起點"}</small>}</p></div>)}</div>
      <SectionTitle kicker="ONE-DAY MAP" title="今日全部地點"/><DailyMapCard bundle={dayMap}/>
      {day.id===2&&<SuzukaHotelStrategy/>}
      <RouteMapSection dayId={day.id}/>
      {day.id===3&&<><ParentsMustBuyItineraryCard onOpenList={onOpenParentsMustBuy}/><SakaeEveningEntry onOpen={onOpenSakae}/></>}
      <SectionTitle kicker="PLACES" title="景點與設施"/><div className="stop-list">{day.stops.map((s,i)=>{const key=`d${day.id}-s${i}`,open=expanded===key;return <article className="stop-card" key={s.name}><img src={s.image} alt={s.name}/><div className="stop-content"><div className="stop-top"><div><Stars n={s.rating.length}/><h3>{s.name}</h3><p>{s.meta}</p></div><label className="check-circle"><input type="checkbox" checked={!!checked[key]} onChange={()=>toggle(key)}/><span>✓</span></label></div><div className="fit"><span>9歲：{s.child}</span><span>全家：{s.family}</span><span>排隊：{s.queue}</span></div><button className="expand" onClick={()=>setExpanded(open?null:key)}>{open?"收起":"看攻略"}<span>{open?"−":"＋"}</span></button>{open&&<div className="detail"><p>{s.detail}</p>{s.facts&&<dl className="stop-facts">{s.facts.map(x=><div key={x.label}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>}{s.warning&&<strong className="critical-warning">{s.warning}</strong>}<div className="detail-actions">{s.map&&<External href={s.map}>Google Maps</External>}{s.official&&<External href={s.official}>官方地圖</External>}</div></div>}</div></article>})}</div>
      {(day.officialMaps?.length||day.official)&&<section className="official-map"><div><span>OFFICIAL MAP</span><h2>Google Maps／官方圖／中文路線圖互相對照</h2><p>Google Maps 找入口；園內看官方圖；實際順序看上方繁中旁註。</p></div><div className="official-links">{day.officialMaps?.map(m=><div key={m.name}><External href={m.url}>{m.name}</External><small>{m.note}</small></div>)||<External href={day.official!} className="primary">開啟官方地圖</External>}</div></section>}
      <SectionTitle kicker="SHOPPING" title="今日購物攻略"/><section className="rank-list">{day.shopping.map(([s,x])=><div key={x}><Stars n={s}/><b>{x}</b><small>{s===5?"必買":s===4?"值得買":"有時間再買"}</small></div>)}</section><DailyShoppingReminder day={day.id} checked={checked} toggle={toggle}/>
      <SectionTitle kicker="LOCAL FOOD" title="今天最值得吃什麼"/><div className="guide-grid">{foodGuides.filter(x=>x.day===`D${day.id}`).map(x=><FoodGuideCard key={x.id} item={x} checked={!!checked[`food-${x.id}`]} toggle={()=>toggle(`food-${x.id}`)}/>)}</div><details className="notes dining-notes"><summary>用餐備案與特殊情況 <span>＋</span></summary>{day.dining.map(x=><p key={x.name}><b>{x.name}</b>：{x.note}</p>)}</details>
      <SectionTitle kicker="CHECK BEFORE LEAVING" title="今日 Checklist"/><div className="checklist">{day.checklist.map((x,i)=>{const k=`d${day.id}-c${i}`;return <label key={x} className={checked[k]?"done":""}><input type="checkbox" checked={!!checked[k]} onChange={()=>toggle(k)}/><span>✓</span><b>{x}</b></label>})}</div>
      <details className="notes"><summary>今日注意事項與特殊情況 <span>＋</span></summary>{day.notes.map(n=><p key={n}>• {n}</p>)}</details>
      <SectionTitle kicker="NAVIGATE" title="今日所有地圖"/><div className="map-list">{day.maps.map(m=><External key={m.name} href={m.url}><span className="map-day">⌖</span><b>{m.name}</b></External>)}</div>
    </div>
  </section>
}

function PlanCol({type,title,items}:{type:string;title:string;items:string[]}){return <section className={type}><span>{type==="keep"?"✓":type==="maybe"?"＋":"−"}</span><div><b>{title}</b>{items.length?items.map(x=><p key={x}>{x}</p>):<p>目前沒有</p>}</div></section>}
