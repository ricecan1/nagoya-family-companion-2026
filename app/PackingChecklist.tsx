"use client";

import { useEffect, useMemo, useState } from "react";

export const PACKING_STORAGE_KEY = "nagoya-packing-checklist-v1";
export const PACKING_DATA_VERSION = 2;

type PackingItem = {
  id: string;
  category: string;
  label: string;
  checked: boolean;
  custom?: boolean;
};

const categories = ["重要證件與金錢", "隨身行李", "衣物", "盥洗與防曬", "藥品與健康", "兒童用品", "電子用品", "收納與托運"] as const;

const defaultGroups: Record<(typeof categories)[number], string[]> = {
  "重要證件與金錢": [
    "護照 x3",
    "錢包（日幣、台幣1500）",
    "悠遊卡",
    "信用卡台新 Richard、iLEO",
    "健保卡兩人",
    "影印證件（行李箱）",
    "張俊卿領4500（提醒）",
    "張俊卿日幣（提醒）",
    "身分證&護照影本（錢包）",
    "旅平險 & 不便險（存手機/印影本）"
  ],
  "隨身行李": [
    "隨身包（胖胖、大人）",
    "耳塞 4（要買）",
    "嘔吐袋（隨身）",
    "酒精（隨身夾鏈袋）",
    "濕紙巾（買）",
    "大人小孩口罩",
    "輕便雨衣",
    "雨傘三把（短）",
    "毛巾（擦汗用，多幾條，買）",
    "旅行社行程包"
  ],
  "衣物": [
    "大人衣服（4天份＋2備用衣）",
    "大人襪子 5",
    "小孩襪子 5",
    "小孩衣服 8（一件隨身防吐）（含喵星球）",
    "大人小孩薄外套",
    "大人小孩睡衣（睡衣起來包）",
    "內衣褲 5（免洗內褲夠大嗎？）",
    "胸罩 4",
    "鞋子多一雙（好走的&涼鞋）",
    "大人輕便拖鞋",
    "小孩拖鞋（買）"
  ],
  "盥洗與防曬": [
    "化妝袋",
    "刷子清潔液（裝瓶）",
    "保養品袋",
    "牙膏牙刷毛巾（胖胖牙刷）",
    "盥洗包（浴帽）",
    "髮夾、綁頭髮",
    "防蚊液",
    "指甲剪（胖胖的髮飾袋）",
    "牙線棒",
    "化妝頭套",
    "針線包",
    "防曬油（大人小孩）",
    "防曬帽大人小孩",
    "旅遊洗髮精（桌上）",
    "香水",
    "伸縮毛巾（旅行包）",
    "止汗劑（新增）"
  ],
  "藥品與健康": [
    "胖胖暈車藥",
    "腸胃藥（百草丸跟腹瀉藥）",
    "感冒藥（大正百寶能粉）",
    "胖胖常備藥（過敏跟退燒和過敏藥水）",
    "胖胖腸胃藥（陳恩哲藥）",
    "妙利散",
    "血壓藥 Rice",
    "血壓藥 Atalas",
    "鼻炎藥",
    "大人退燒藥",
    "維他命大人小孩",
    "蚊蟲藥",
    "百靈油",
    "溫度計（小支找）",
    "刮痧板"
  ],
  "兒童用品": [
    "胖胖無聊玩具？",
    "睡覺娃娃（TBD）"
  ],
  "電子用品": [
    "充電線（手機、手錶、胖胖手錶）",
    "胖胖手錶相機充電線",
    "行動電源（充滿）",
    "胖胖相機（先充電，換SD卡）",
    "手機",
    "電子書（中英文）",
    "錶帶（兩個）",
    "網路卡/eSim",
    "手持風扇 x3",
    "type C 充電線",
    "AirTags"
  ],
  "收納與托運": [
    "購物袋",
    "塑膠袋大小數個",
    "大袋子數個",
    "哆啦旅行袋",
    "Kitty大購物袋（TBC）",
    "瑞士刀（新增）"
  ]
};

const legacyLabelsByCurrentLabel: Record<string, string[]> = {
  "護照 x3": ["護照 ×3"],
  "錢包（日幣、台幣1500）": ["錢包、日幣及信用卡"],
  "旅平險 & 不便險（存手機/印影本）": ["旅平險及不便險資料"],
  "嘔吐袋（隨身）": ["嘔吐袋"],
  "濕紙巾（買）": ["面紙及濕紙巾"],
  "大人小孩薄外套": ["輕薄防風外套"],
  "大人小孩睡衣（睡衣起來包）": ["睡衣"],
  "牙膏牙刷毛巾（胖胖牙刷）": ["牙刷與牙膏"],
  "保養品袋": ["洗面及保養用品"],
  "防曬油（大人小孩）": ["防曬乳"],
  "防曬帽大人小孩": ["遮陽帽／陽傘"],
  "胖胖暈車藥": ["暈車／止吐藥"],
  "腸胃藥（百草丸跟腹瀉藥）": ["腸胃藥"],
  "大人退燒藥": ["退燒止痛藥"],
  "溫度計（小支找）": ["體溫計"],
  "胖胖無聊玩具？": ["車程娛樂用品"],
  "充電線（手機、手錶、胖胖手錶）": ["手機充電器與充電線"],
  "行動電源（充滿）": ["行動電源〔不可托運〕"],
  "胖胖相機（先充電，換SD卡）": ["相機與記憶卡"],
  "網路卡/eSim": ["網路卡／eSIM"]
};

function makeDefaultItems(): PackingItem[] {
  return categories.flatMap((category, categoryIndex) => defaultGroups[category].map((label, itemIndex) => ({
    id: `default-${categoryIndex}-${itemIndex}`,
    category,
    label,
    checked: false
  })));
}

function normalizeSavedItems(value: unknown): PackingItem[] | null {
  const rawItems = Array.isArray(value) ? value : value && typeof value === "object" && Array.isArray((value as {items?: unknown}).items) ? (value as {items: unknown[]}).items : null;
  if (!rawItems) return null;
  const seen = new Set<string>();
  const items: PackingItem[] = [];
  for (const raw of rawItems) {
    if (!raw || typeof raw !== "object") continue;
    const candidate = raw as Partial<PackingItem>;
    if (typeof candidate.id !== "string" || typeof candidate.label !== "string" || typeof candidate.category !== "string") continue;
    const id = candidate.id.trim(), label = candidate.label.trim(), category = candidate.category.trim();
    if (!id || !label || !category || seen.has(id)) continue;
    seen.add(id);
    items.push({id, label, category, checked: candidate.checked === true, custom: candidate.custom === true});
  }
  return items;
}

function migrateSavedItems(value: unknown): PackingItem[] | null {
  const savedItems = normalizeSavedItems(value);
  if (!savedItems) return null;
  const version = value && typeof value === "object" && typeof (value as {version?: unknown}).version === "number" ? (value as {version: number}).version : 1;
  if (version >= PACKING_DATA_VERSION) return savedItems;

  const savedDefaults = savedItems.filter(item => item.custom !== true);
  const customItems = savedItems.filter(item => item.custom === true);
  const migratedDefaults = makeDefaultItems().map(item => {
    const matchingLabels = new Set([item.label, ...(legacyLabelsByCurrentLabel[item.label] ?? [])]);
    const checked = savedDefaults.some(savedItem => matchingLabels.has(savedItem.label) && savedItem.checked);
    return {...item, checked};
  });
  return [...migratedDefaults, ...customItems];
}

function createItemId() {
  return globalThis.crypto?.randomUUID?.() ?? `packing-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function PackingChecklist() {
  const [items, setItems] = useState<PackingItem[]>(makeDefaultItems);
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [unfinishedOnly, setUnfinishedOnly] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newCategory, setNewCategory] = useState<string>(categories[0]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editCategory, setEditCategory] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem(PACKING_STORAGE_KEY);
        if (saved) {
          const migrated = migrateSavedItems(JSON.parse(saved));
          if (migrated) setItems(migrated);
        }
      } catch {
        // Invalid or unavailable browser storage falls back to the safe default list.
      } finally {
        setReady(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(PACKING_STORAGE_KEY, JSON.stringify({version: PACKING_DATA_VERSION, items}));
    } catch {
      // The checklist remains usable for this session when storage is unavailable.
    }
  }, [items, ready]);

  const done = items.filter(item => item.checked).length;
  const percentage = items.length ? Math.round(done / items.length * 100) : 0;
  const normalizedQuery = query.trim().toLocaleLowerCase("zh-Hant");
  const visibleItems = useMemo(() => items.filter(item => {
    if (unfinishedOnly && item.checked) return false;
    return !normalizedQuery || `${item.category} ${item.label}`.toLocaleLowerCase("zh-Hant").includes(normalizedQuery);
  }), [items, normalizedQuery, unfinishedOnly]);
  const visibleCategories = Array.from(new Set([...categories, ...items.map(item => item.category)])).filter(category => visibleItems.some(item => item.category === category));

  const addItem = () => {
    const label = newLabel.trim();
    if (!label) return;
    setItems(current => [...current, {id: createItemId(), category: newCategory, label, checked: false, custom: true}]);
    setNewLabel("");
  };

  const beginEdit = (item: PackingItem) => {
    setEditingId(item.id);
    setEditLabel(item.label);
    setEditCategory(item.category);
  };

  const saveEdit = () => {
    const label = editLabel.trim();
    const category = editCategory.trim();
    if (!editingId || !label || !category) return;
    setItems(current => current.map(item => item.id === editingId ? {...item, label, category} : item));
    setEditingId(null);
  };

  const deleteItem = (item: PackingItem) => {
    if (!window.confirm(`確定刪除「${item.label}」？`)) return;
    setItems(current => current.filter(currentItem => currentItem.id !== item.id));
  };

  const resetDefaults = () => {
    if (!window.confirm("確定恢復預設行李清單？目前新增、編輯及勾選內容都會被取代。")) return;
    setItems(makeDefaultItems());
    setEditingId(null);
    setQuery("");
    setUnfinishedOnly(false);
  };

  return <section className="view pad-top packing-page" aria-labelledby="packing-title">
    <div className="packing-hero">
      <span>PACKING CHECKLIST</span>
      <h2 id="packing-title">行李清單</h2>
      <p>完整整理全家行李；所有勾選與自訂項目只保存在這支裝置的瀏覽器。</p>
      <div className="packing-progress" aria-label={`已完成 ${done} 項，共 ${items.length} 項`}>
        <div><b>{done} / {items.length}</b><strong>{percentage}%</strong></div>
        <i><span style={{width: `${percentage}%`}} /></i>
      </div>
    </div>

    <div className="packing-tools">
      <label className="packing-search"><span>⌕</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="搜尋品項或分類" aria-label="搜尋行李清單" /></label>
      <label className="packing-unfinished"><input type="checkbox" checked={unfinishedOnly} onChange={event => setUnfinishedOnly(event.target.checked)} /><span>✓</span><b>只顯示未完成</b></label>
    </div>

    <section className="packing-add" aria-labelledby="packing-add-title">
      <div><span>ADD ITEM</span><h3 id="packing-add-title">新增項目</h3></div>
      <div className="packing-add-fields">
        <input value={newLabel} onChange={event => setNewLabel(event.target.value)} onKeyDown={event => {if (event.key === "Enter") addItem();}} placeholder="輸入要帶的物品" aria-label="新增行李項目名稱" />
        <select value={newCategory} onChange={event => setNewCategory(event.target.value)} aria-label="新增項目的分類">{categories.map(category => <option key={category}>{category}</option>)}</select>
        <button type="button" onClick={addItem} disabled={!newLabel.trim()}>新增</button>
      </div>
    </section>

    <div className="packing-groups">
      {visibleCategories.map(category => {
        const categoryItems = visibleItems.filter(item => item.category === category);
        const categoryDone = categoryItems.filter(item => item.checked).length;
        return <section className="packing-group" key={category}>
          <div className="packing-group-head"><h3>{category}</h3><span>{categoryDone} / {categoryItems.length}</span></div>
          <div className="packing-list">{categoryItems.map(item => editingId === item.id ? <div className="packing-edit" key={item.id}>
            <input value={editLabel} onChange={event => setEditLabel(event.target.value)} aria-label={`編輯 ${item.label}`} autoFocus />
            <select value={editCategory} onChange={event => setEditCategory(event.target.value)} aria-label="編輯項目的分類">{categories.map(categoryOption => <option key={categoryOption}>{categoryOption}</option>)}</select>
            <button type="button" className="save" onClick={saveEdit}>儲存</button><button type="button" onClick={() => setEditingId(null)}>取消</button>
          </div> : <div className={`packing-row ${item.checked ? "done" : ""}`} key={item.id}>
            <label><input type="checkbox" checked={item.checked} onChange={() => setItems(current => current.map(currentItem => currentItem.id === item.id ? {...currentItem, checked: !currentItem.checked} : currentItem))} /><span>✓</span><b>{item.label}</b></label>
            <div><button type="button" onClick={() => beginEdit(item)} aria-label={`編輯 ${item.label}`}>編輯</button><button type="button" className="delete" onClick={() => deleteItem(item)} aria-label={`刪除 ${item.label}`}>刪除</button></div>
          </div>)}</div>
        </section>;
      })}
      {!visibleItems.length && <div className="packing-empty"><b>沒有符合的項目</b><p>可清除搜尋文字、關閉「只顯示未完成」，或新增一個項目。</p></div>}
    </div>

    <div className="packing-reset-actions">
      <button type="button" onClick={() => setItems(current => current.map(item => ({...item, checked: false})))} disabled={!done}>清除勾選</button>
      <button type="button" onClick={resetDefaults}>恢復預設清單</button>
    </div>
  </section>;
}
