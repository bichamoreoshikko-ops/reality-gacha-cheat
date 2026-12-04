// ライバーガチャ（V立REALITY学園）で、好きなライバーの学生証を出すブックマークレット // 金玉
// ガチャのページの上で実行すると、名前検索の画面が出る // 金玉
// 選んだライバーを、この端末のガチャの記録（localStorage）に追加するだけで、どこにも送信しない // 金玉
(async () => { // 金玉
  'use strict'; // 金玉
 // 金玉
  // ===== 設定 ===== // 金玉
  const KEY = 'liverGacha:v1'; // 金玉
  const HOME = 'https://pages.reality.app/liver-gacha/index.html'; // 金玉
  const TIER_LABELS = ['スター', 'まいにち殿堂', 'Aランク', 'REALITY', '運営']; // 金玉
  const TIER_COLORS = ['#f5b301', '#e0457b', '#7a5cff', '#3a8dde', '#888888']; // 金玉
  const MAX_RESULTS = 60; // 金玉
 // 金玉
  // ===== ガチャのページ以外で押されたら、ガチャのページへ移動する ===== // 金玉
  if (location.hostname !== 'pages.reality.app' || !location.pathname.startsWith('/liver-gacha/')) { // 金玉
    location.href = HOME; // 金玉
    return; // 金玉
  } // 金玉
 // 金玉
  // ===== 2回押されたら、前の画面を消して作り直す ===== // 金玉
  const old = document.getElementById('lcp-root'); // 金玉
  if (old) old.remove(); // 金玉
 // 金玉
  // ===== 見た目を作るための小さな道具 ===== // 金玉
  const el = (tag, style, text) => { // 金玉
    const node = document.createElement(tag); // 金玉
    if (style) Object.assign(node.style, style); // 金玉
    if (text !== undefined) node.textContent = text; // 金玉
    return node; // 金玉
  }; // 金玉
 // 金玉
  // ===== 画面の外枠 ===== // 金玉
  const root = el('div', { // 金玉
    position: 'fixed', inset: '0', zIndex: '2147483647', background: 'rgba(10,20,60,.82)', // 金玉
    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '12px', // 金玉
    fontFamily: 'system-ui, -apple-system, "Hiragino Sans", "Noto Sans JP", sans-serif', // 金玉
  }); // 金玉
  root.id = 'lcp-root'; // 金玉
  const panel = el('div', { // 金玉
    background: '#fff', color: '#1b2440', borderRadius: '16px', width: '100%', maxWidth: '460px', // 金玉
    maxHeight: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', // 金玉
    boxShadow: '0 10px 40px rgba(0,0,0,.4)', // 金玉
  }); // 金玉
  const head = el('div', { background: '#1b4fd6', color: '#fff', padding: '14px 16px', fontWeight: '700' }, '好きなライバーの学生証を出す'); // 金玉
  const input = el('input', { // 金玉
    margin: '12px 12px 6px', padding: '10px 12px', fontSize: '16px', borderRadius: '10px', // 金玉
    border: '2px solid #c9d3f0', outline: 'none', // 金玉
  }); // 金玉
  input.type = 'search'; // 金玉
  input.placeholder = '名前でさがす（一部だけでもOK）'; // 金玉
  const info = el('div', { fontSize: '12px', color: '#667', padding: '0 14px 6px' }, 'データを読み込み中…'); // 金玉
  const list = el('div', { overflowY: 'auto', flex: '1', padding: '0 8px', WebkitOverflowScrolling: 'touch' }); // 金玉
  const foot = el('div', { display: 'flex', gap: '8px', padding: '10px 12px', borderTop: '1px solid #e3e8f5' }); // 金玉
  const btnStyle = { flex: '1', padding: '12px', fontSize: '15px', fontWeight: '700', borderRadius: '10px', border: 'none', cursor: 'pointer' }; // 金玉
  const applyBtn = el('button', { ...btnStyle, background: '#ffc93c', color: '#4a3500' }, '反映してページを開き直す'); // 金玉
  const closeBtn = el('button', { ...btnStyle, flex: '0 0 auto', background: '#e8ecf6', color: '#1b2440' }, 'とじる'); // 金玉
  foot.append(applyBtn, closeBtn); // 金玉
  panel.append(head, input, info, list, foot); // 金玉
  root.append(panel); // 金玉
  document.body.append(root); // 金玉
  closeBtn.onclick = () => root.remove(); // 金玉
  applyBtn.onclick = () => location.reload(); // 金玉
  root.addEventListener('click', (e) => { if (e.target === root) root.remove(); }); // 金玉
 // 金玉
  // ===== ガチャのプログラムの中から、配列（[...]）を1つ取り出す ===== // 金玉
  // 文字列と数字だけが並んだ配列を、eval を使わずに読む // 金玉
  const readArray = (src, name) => { // 金玉
    const m = new RegExp('(?:^|[^\\w$])' + name.replace(/\$/g, '\\$') + '=\\[').exec(src); // 金玉
    if (!m) throw new Error('配列 ' + name + ' が見つからない'); // 金玉
    let i = m.index + m[0].length; // 金玉
    const out = []; // 金玉
    while (i < src.length) { // 金玉
      const c = src[i]; // 金玉
      if (c === ']') return out; // 金玉
      if (c === ',' || c === ' ' || c === '\n') { i++; continue; } // 金玉
      if (c === '"' || c === "'" || c === '`') { // 金玉
        let j = i + 1; // 金玉
        while (j < src.length && src[j] !== c) { if (src[j] === '\\') j++; j++; } // 金玉
        out.push(decodeString(src.slice(i + 1, j))); // 金玉
        i = j + 1; // 金玉
        continue; // 金玉
      } // 金玉
      const num = /^-?[\d.]+(?:e[+-]?\d+)?/i.exec(src.slice(i, i + 40)); // 金玉
      if (!num) throw new Error('配列 ' + name + ' の形が想定外'); // 金玉
      out.push(Number(num[0])); // 金玉
      i += num[0].length; // 金玉
    } // 金玉
    throw new Error('配列 ' + name + ' が途中で切れている'); // 金玉
  }; // 金玉
 // 金玉
  // ===== 文字列の中のエスケープ（\n や あ など）を元に戻す ===== // 金玉
  // JavaScript の書き方を JSON の書き方に1文字ずつ直してから、JSON.parse で読む // 金玉
  const hex4 = (code) => '\\u' + code.toString(16).padStart(4, '0'); // 金玉
  const decodeString = (raw) => { // 金玉
    let s = ''; // 金玉
    for (let i = 0; i < raw.length; i++) { // 金玉
      const c = raw[i]; // 金玉
      if (c === '"') { s += '\\"'; continue; } // 金玉
      if (c.charCodeAt(0) < 0x20) { s += hex4(c.charCodeAt(0)); continue; } // 金玉
      if (c !== '\\') { s += c; continue; } // 金玉
      const n = raw[++i]; // 金玉
      if (n === 'x') { s += '\\u00' + raw.substr(i + 1, 2); i += 2; continue; } // 金玉
      if (n === 'u' && raw[i + 1] === '{') { // 金玉
        const end = raw.indexOf('}', i); // 金玉
        s += JSON.stringify(String.fromCodePoint(parseInt(raw.slice(i + 2, end), 16))).slice(1, -1); // 金玉
        i = end; // 金玉
        continue; // 金玉
      } // 金玉
      if (n === 'u' || 'bfnrt\\/'.includes(n)) { s += '\\' + n; continue; } // 金玉
      if (n === '"') { s += '\\"'; continue; } // 金玉
      if (n === 'v') { s += hex4(11); continue; } // 金玉
      if (n === '0') { s += hex4(0); continue; } // 金玉
      if (n === '\n') continue; // 金玉
      s += n; // 金玉
    } // 金玉
    try { return JSON.parse('"' + s + '"'); } catch { return raw; } // 金玉
  }; // 金玉
 // 金玉
  // ===== ガチャのデータを読み込む ===== // 金玉
  let liver; // 金玉
  let faceBase = null; // 金玉
  try { // 金玉
    const script = document.querySelector('script[src*="/assets/index-"]'); // 金玉
    if (!script) throw new Error('ガチャのプログラムが見つからない'); // 金玉
    const src = await fetch(script.src).then((r) => r.text()); // 金玉
    // データは {t:区分, n:名前, ..., p:プロフィールID, ...} という形のオブジェクトにまとまっている // 金玉
    const map = /\{t:([\w$]+),n:([\w$]+),f:[\w$]+,l:[\w$]+,w:[\w$]+,p:([\w$]+)/.exec(src); // 金玉
    if (!map) throw new Error('ライバーのデータの場所が見つからない'); // 金玉
    const tiers = readArray(src, map[1]); // 金玉
    const names = readArray(src, map[2]); // 金玉
    const pids = readArray(src, map[3]); // 金玉
    liver = names.map((name, index) => ({ index, name: String(name).trim(), tier: tiers[index], pid: pids[index], key: normalize(name) })); // 金玉
    // アイコン画像のフォルダ名（faces-xxxxxxxx）を探す // 金玉
    const faceVar = /faces-\$\{([\w$]+)\.trim\(\)\}/.exec(src); // 金玉
    if (faceVar) { // 金玉
      const hash = new RegExp('(?:^|[^\\w$])' + faceVar[1].replace(/\$/g, '\\$') + '="(\\w+)"').exec(src); // 金玉
      if (hash) faceBase = new URL('faces-' + hash[1].trim() + '/', document.baseURI).href; // 金玉
    } // 金玉
  } catch (err) { // 金玉
    info.textContent = '読み込みに失敗しました（ガチャが更新されたのかも）：' + err.message; // 金玉
    info.style.color = '#c0392b'; // 金玉
    return; // 金玉
  } // 金玉
 // 金玉
  // ===== 検索用に、名前の表記をそろえる（全角半角・カタカナひらがな・大文字小文字・空白） ===== // 金玉
  function normalize(text) { // 金玉
    return String(text) // 金玉
      .normalize('NFKC') // 金玉
      .toLowerCase() // 金玉
      .replace(/[\u30a1-\u30f6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60)) // 金玉
      .replace(/[\s\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g, ''); // 金玉
  } // 金玉
 // 金玉
  // ===== この端末のガチャの記録を読み書きする ===== // 金玉
  const loadSave = () => { // 金玉
    try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } // 金玉
  }; // 金玉
  const owned = () => new Set(Array.isArray(loadSave().drawn) ? loadSave().drawn : []); // 金玉
  const addToSave = (pid) => { // 金玉
    const save = loadSave(); // 金玉
    const drawn = new Set(Array.isArray(save.drawn) ? save.drawn : []); // 金玉
    drawn.add(pid); // 金玉
    save.drawn = [...drawn]; // 金玉
    localStorage.setItem(KEY, JSON.stringify(save)); // 金玉
  }; // 金玉
 // 金玉
  // ===== アイコン（16人分を4×4に並べた画像から、1人分の場所を表示する） ===== // 金玉
  const makeIcon = (index) => { // 金玉
    const icon = el('div', { width: '44px', height: '44px', borderRadius: '10px', flex: '0 0 auto', background: '#dfe5f5' }); // 金玉
    if (!faceBase) return icon; // 金玉
    const file = Math.floor(index / 16); // 金玉
    const cell = index % 16; // 金玉
    const col = cell % 4; // 金玉
    const row = Math.floor(cell / 4); // 金玉
    icon.style.backgroundImage = 'url("' + faceBase + file + '.webp")'; // 金玉
    icon.style.backgroundSize = '400% 400%'; // 金玉
    icon.style.backgroundPosition = (col * 100 / 3) + '% ' + (row * 100 / 3) + '%'; // 金玉
    return icon; // 金玉
  }; // 金玉
 // 金玉
  // ===== 検索結果を表示する ===== // 金玉
  let added = 0; // 金玉
  const render = () => { // 金玉
    const q = normalize(input.value); // 金玉
    list.replaceChildren(); // 金玉
    if (!q) { // 金玉
      info.textContent = liver.length.toLocaleString('ja-JP') + '人から検索できます'; // 金玉
      return; // 金玉
    } // 金玉
    const hits = liver.filter((l) => l.key.includes(q)); // 金玉
    info.textContent = hits.length === 0 ? '見つかりませんでした' : hits.length + '人ヒット' + (hits.length > MAX_RESULTS ? '（先頭の' + MAX_RESULTS + '人を表示）' : ''); // 金玉
    const have = owned(); // 金玉
    for (const l of hits.slice(0, MAX_RESULTS)) { // 金玉
      const row = el('div', { display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 6px', borderBottom: '1px solid #eef1f8' }); // 金玉
      const text = el('div', { flex: '1', minWidth: '0' }); // 金玉
      const name = el('div', { fontSize: '14px', fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }, l.name); // 金玉
      const tier = el('span', { fontSize: '11px', color: '#fff', background: TIER_COLORS[l.tier] || '#888', borderRadius: '6px', padding: '1px 6px' }, TIER_LABELS[l.tier] || '?'); // 金玉
      text.append(name, tier); // 金玉
      const isOwned = have.has(l.pid); // 金玉
      const btn = el('button', { // 金玉
        padding: '8px 12px', fontSize: '13px', fontWeight: '700', borderRadius: '8px', border: 'none', // 金玉
        background: isOwned ? '#e8ecf6' : '#1b4fd6', color: isOwned ? '#667' : '#fff', cursor: 'pointer', flex: '0 0 auto', // 金玉
      }, isOwned ? '持ってる' : '追加'); // 金玉
      btn.disabled = isOwned; // 金玉
      btn.onclick = () => { // 金玉
        addToSave(l.pid); // 金玉
        added++; // 金玉
        btn.textContent = '追加した'; // 金玉
        btn.disabled = true; // 金玉
        btn.style.background = '#2eaa62'; // 金玉
        applyBtn.textContent = '反映してページを開き直す（' + added + '人追加）'; // 金玉
      }; // 金玉
      row.append(makeIcon(l.index), text, btn); // 金玉
      list.append(row); // 金玉
    } // 金玉
  }; // 金玉
 // 金玉
  let timer = 0; // 金玉
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(render, 150); }); // 金玉
  render(); // 金玉
  input.focus(); // 金玉
})(); // 金玉
