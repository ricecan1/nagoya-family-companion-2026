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

test("every Apple Calendar button creates a real ICS Blob with an ICS-only filename", () => {
  assert.match(source, /new Blob\(\[createIcs\(item\)\], \{ type: "text\/calendar;charset=utf-8" \}\)/);
  assert.match(source, /URL\.createObjectURL\(blob\)/);
  assert.match(source, /link\.download = `\$\{item\.id\}\.ics`/);
  assert.match(source, /URL\.revokeObjectURL\(objectUrl\)/);
  assert.doesNotMatch(source, /icsPath/);
  assert.doesNotMatch(source, /\.ics\.html/);
});

test("generated calendars use RFC 5545 components and explicit IANA time zones", () => {
  for (const component of ["BEGIN:VCALENDAR", "VERSION:2.0", "BEGIN:VTIMEZONE", "BEGIN:VEVENT", "END:VEVENT", "END:VCALENDAR"]) {
    assert.ok(source.includes(component), `calendar generator must include ${component}`);
  }
  assert.match(source, /`DTSTART;TZID=\$\{event\.timeZone\}:\$\{event\.localStart\}`/);
  assert.match(source, /`DTEND;TZID=\$\{event\.timeZone\}:\$\{event\.localEnd\}`/);
  assert.match(source, /timeZone === "Asia\/Tokyo"/);
  assert.match(source, /foldIcsLine/);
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
