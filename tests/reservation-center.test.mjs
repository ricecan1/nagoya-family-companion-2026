import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../app/ReservationCenter.tsx", import.meta.url), "utf8");

test("reservation center contains the three required action cards", () => {
  for (const title of [
    "PARCO Chiikawaland 入店整理券",
    "LEGOLAND Workshop 當日預約",
    "名古屋市科學館｜極寒實驗室整理券",
  ]) assert.match(source, new RegExp(title));
});

test("calendar timestamps and time zones are explicit", () => {
  assert.match(source, /20260807T120000Z/);
  assert.match(source, /20260811T225500Z/);
  assert.match(source, /20260812T060000Z/);
  assert.match(source, /Asia\/Taipei/);
  assert.match(source, /Asia\/Tokyo/);
  assert.match(source, /Apple Calendar（\.ics）/);
  assert.match(source, /ctz: event\.timeZone/);
});

test("static Apple Calendar files include valid local times, alarms and official URLs", async () => {
  const files = {
    "chiikawaland-2026-08-11.ics": ["TZID:Asia/Taipei", "DTSTART;TZID=Asia/Taipei:20260807T200000", "TRIGGER:-PT10M", "chiikawa-info.jp"],
    "legoland-workshop-2026-08-12.ics": ["TZID:Asia/Tokyo", "DTSTART;TZID=Asia/Tokyo:20260812T075500", "TRIGGER:PT0M", "legoland.jp"],
    "science-cold-lab-2026-08-12.ics": ["TZID:Asia/Tokyo", "DTSTART;TZID=Asia/Tokyo:20260812T150000", "TRIGGER:-PT10M", "ncsm.city.nagoya.jp"],
  };
  for (const [file, expected] of Object.entries(files)) {
    const ics = await readFile(new URL(`../public/calendar/${file}`, import.meta.url), "utf8");
    assert.match(ics, /^BEGIN:VCALENDAR/);
    assert.match(ics, /END:VCALENDAR\s*$/);
    for (const value of expected) assert.ok(ics.includes(value), `${file} must contain ${value}`);
  }
});

test("status is user-controlled and persisted", () => {
  for (const status of ["尚未開放", "待處理", "已完成", "不需預約", "已額滿／未取得"]) assert.match(source, new RegExp(status));
  assert.match(source, /localStorage\.setItem\(STATUS_STORAGE_KEY/);
  assert.match(source, /nagoya-reservation-status-v2/);
});

test("science lab is described as an on-site ticket, not an online booking", () => {
  assert.match(source, /現場領取整理券/);
  assert.match(source, /不是線上預約/);
  assert.match(source, /查看官方整理券時段（官方網站）/);
  assert.doesNotMatch(source, /立即預約極寒/);
});
