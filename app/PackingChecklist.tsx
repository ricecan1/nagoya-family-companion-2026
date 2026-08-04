"use client";

import { useEffect, useMemo, useState } from "react";

export const PACKING_STORAGE_KEY = "nagoya-packing-checklist-v1";

type PackingItem = {
  id: string;
  category: string;
  label: string;
  checked: boolean;
  custom?: boolean;
};

const categories = ["重要證件與金錢", "隨身行李", "衣物", "盥洗與防曬", "藥品與健康", "兒童用品", "電子用品", "收納與托運"] as const;

const defaultGroups: Record<(typeof categories)[number], string[]> = {
  "重要證件與金錢": ["護照 ×3", "機票與團體資料", "旅平險及不便險資料", "Visit Japan Web 截圖", "錢包、日幣及信用卡", "重要資料雲端備份"],
  "隨身行李": ["手機", "網路卡／eSIM", "行動電源〔不可托運〕", "胖胖當日藥物", "嘔吐袋", "胖胖備用衣物", "面紙及濕紙巾", "水壺與輕食", "帽子與薄外套"],
  "衣物": ["每日上衣", "短褲／長褲", "內衣褲與襪子", "睡衣", "輕薄防風外套", "泳衣／快乾衣", "舒適步行鞋", "備用鞋或拖鞋"],
  "盥洗與防曬": ["牙刷與牙膏", "洗面及保養用品", "洗髮與沐浴用品", "防曬乳", "遮陽帽／陽傘", "毛巾與手帕", "梳子與髮用品"],
  "藥品與健康": ["處方藥與用藥說明", "暈車／止吐藥", "退燒止痛藥", "腸胃藥", "過敏藥", "OK 繃與簡易護理用品", "體溫計", "口罩與乾洗手"],
  "兒童用品": ["胖胖的隨身小包", "兒童水壺", "兒童防曬與防蚊", "車程娛樂用品", "小零食", "姓名與家長聯絡卡"],
  "電子用品": ["手機充電器與充電線", "相機與記憶卡", "相機充電器／備用電池", "多孔充電器", "轉接頭", "耳機"],
  "收納與托運": ["行李箱與行李束帶", "摺疊旅行袋", "衣物收納袋", "髒衣袋", "液體密封袋", "伴手禮緩衝袋", "行李秤", "雨具"]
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
  return items.length ? items : null;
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
          const normalized = normalizeSavedItems(JSON.parse(saved));
          if (normalized) setItems(normalized);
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
      localStorage.setItem(PACKING_STORAGE_KEY, JSON.stringify({version: 1, items}));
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
