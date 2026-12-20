'use strict';
// Çok küçük bir DOM benzetimi: app.js'i Node'da açıp ekranları gezmek için (tarayıcı yokken duman testi).
const VOID = new Set(['img', 'input', 'br', 'hr', 'meta', 'link']);
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: '\u00a0' };
const decode = (s) => s.replace(/&(#\d+|#x[0-9a-f]+|\w+);/gi, (m, e) => ENT[e] !== undefined ? ENT[e] : e[0] === '#' ? String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : m);

class ClassList {
  constructor(el) { this.el = el; }
  _get() { return (this.el.getAttribute('class') || '').split(/\s+/).filter(Boolean); }
  _set(a) { this.el.setAttribute('class', a.join(' ')); }
  add(...c) { const a = this._get(); c.forEach((x) => { if (!a.includes(x)) a.push(x); }); this._set(a); }
  remove(...c) { this._set(this._get().filter((x) => !c.includes(x))); }
  contains(c) { return this._get().includes(c); }
  toggle(c, force) { const has = this.contains(c); const want = force === undefined ? !has : Boolean(force); if (want && !has) this.add(c); if (!want && has) this.remove(c); return want; }
}
class Node_ {
  constructor(doc) { this.ownerDocument = doc; this.parentNode = null; this.childNodes = []; }
  get firstChild() { return this.childNodes[0] || null; }
  appendChild(n) { if (n.parentNode) n.parentNode.removeChild(n); n.parentNode = this; this.childNodes.push(n); return n; }
  removeChild(n) { const i = this.childNodes.indexOf(n); if (i >= 0) this.childNodes.splice(i, 1); n.parentNode = null; return n; }
  remove() { if (this.parentNode) this.parentNode.removeChild(this); }
  get textContent() { return this.childNodes.map((c) => c.textContent).join(''); }
  set textContent(v) { this.childNodes = []; if (v !== '') this.appendChild(new Text(this.ownerDocument, String(v))); }
}
class Text extends Node_ { constructor(doc, t) { super(doc); this.data = t; this.nodeType = 3; } get textContent() { return this.data; } set textContent(v) { this.data = v; } }
class Element extends Node_ {
  constructor(doc, tag) {
    super(doc); this.tagName = tag.toUpperCase(); this.localName = tag.toLowerCase(); this.nodeType = 1; this.attrs = {}; this.listeners = {};
    this.classList = new ClassList(this);
    const st = {}; const el = this;
    this.style = new Proxy(st, { get(o, k) { if (k === 'setProperty') return (a, b) => { o[a] = b; }; if (k === 'getPropertyValue') return (a) => o[a] || ''; return o[k] === undefined ? '' : o[k]; }, set(o, k, v) { o[k] = v; return true; } });
    this.dataset = new Proxy({}, { get(o, k) { return el.getAttribute('data-' + String(k).replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())) ?? undefined; }, set(o, k, v) { el.setAttribute('data-' + String(k).replace(/[A-Z]/g, (m) => '-' + m.toLowerCase()), String(v)); return true; } });
    this.scrollTop = 0; this._value = undefined; this._checked = undefined;
  }
  get id() { return this.attrs.id || ''; }
  set id(v) { this.attrs.id = v; }
  get className() { return this.attrs.class || ''; }
  set className(v) { this.attrs.class = v; }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  removeAttribute(k) { delete this.attrs[k]; }
  hasAttribute(k) { return k in this.attrs; }
  get disabled() { return 'disabled' in this.attrs; }
  set disabled(v) { if (v) this.attrs.disabled = ''; else delete this.attrs.disabled; }
  get hidden() { return 'hidden' in this.attrs; }
  set hidden(v) { if (v) this.attrs.hidden = ''; else delete this.attrs.hidden; }
  get value() { return this._value !== undefined ? this._value : (this.localName === 'select' ? (this.querySelectorAll('option').find((o) => 'selected' in o.attrs) || this.querySelector('option') || { value: '' }).value : this.attrs.value || ''); }
  set value(v) { this._value = String(v); }
  get checked() { return this._checked !== undefined ? this._checked : 'checked' in this.attrs; }
  set checked(v) { this._checked = Boolean(v); }
  get src() { return this.attrs.src || ''; }
  set src(v) { this.attrs.src = v; }
  get type() { return this.attrs.type || ''; }
  set type(v) { this.attrs.type = v; }
  get children() { return this.childNodes.filter((c) => c.nodeType === 1); }
  get innerHTML() { return this.childNodes.map(serialize).join(''); }
  set innerHTML(html) { this.childNodes = []; parseInto(this, String(html)); }
  get offsetWidth() { return 100; }
  get clientWidth() { return 900; }
  get clientHeight() { return 600; }
  getBoundingClientRect() { return { left: 0, top: 0, width: 100, height: 120, right: 100, bottom: 120 }; }
  scrollIntoView() {}
  focus() { this.ownerDocument.activeElement = this; }
  blur() {}
  addEventListener(t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); }
  removeEventListener(t, f) { this.listeners[t] = (this.listeners[t] || []).filter((x) => x !== f); }
  dispatchEvent(ev) {
    ev.target = ev.target || this;
    let n = this;
    while (n && !ev._stop) {
      ev.currentTarget = n;
      (n.listeners && n.listeners[ev.type] || []).slice().forEach((f) => f.call(n, ev));
      const prop = n['on' + ev.type];
      if (typeof prop === 'function' && n !== this.ownerDocument) prop.call(n, ev);
      if (!ev.bubbles) break;
      n = n.parentNode;
    }
    return true;
  }
  click() { if (this.disabled) return; this.dispatchEvent(mkEvent('click', true)); }
  change() { this.dispatchEvent(mkEvent('change', true)); }
  matches(sel) { return matchSel(this, parseSel(sel)); }
  closest(sel) { const p = parseSel(sel); let n = this; while (n && n.nodeType === 1) { if (matchSel(n, p)) return n; n = n.parentNode; } return null; }
  querySelectorAll(sel) { const p = parseSel(sel); const out = []; walk(this, (n) => { if (n !== this && matchSel(n, p)) out.push(n); }); return out; }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  getContext() { return new Proxy({}, { get: () => () => {} , set: () => true }); }
  get width() { return Number(this.attrs.width || 0); } set width(v) { this.attrs.width = v; }
  get height() { return Number(this.attrs.height || 0); } set height(v) { this.attrs.height = v; }
}
function mkEvent(type, bubbles) { return { type, bubbles, target: null, preventDefault() { this.defaultPrevented = true; }, stopPropagation() { this._stop = true; } }; }
function walk(n, fn) { n.childNodes.forEach((c) => { if (c.nodeType === 1) { fn(c); walk(c, fn); } }); }
function serialize(n) {
  if (n.nodeType === 3) return n.data.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const attrs = Object.entries(n.attrs).map(([k, v]) => ` ${k}="${String(v).replace(/"/g, '&quot;')}"`).join('');
  if (VOID.has(n.localName)) return `<${n.localName}${attrs}>`;
  return `<${n.localName}${attrs}>${n.childNodes.map(serialize).join('')}</${n.localName}>`;
}
function parseInto(root, html) {
  const doc = root.ownerDocument;
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:\s+[^\s=>\/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|([^<]+)|(<)/g;
  let m; let cur = root;
  while ((m = re.exec(html))) {
    if (m[0].startsWith('<!--')) continue;
    if (m[5] !== undefined || m[6] !== undefined) { cur.appendChild(new Text(doc, decode(m[5] || m[6]))); continue; }
    const [, close, tag, attrStr, self] = m;
    if (close) { let n = cur; while (n && n !== root && n.localName !== tag.toLowerCase()) n = n.parentNode; if (n && n !== root) cur = n.parentNode; continue; }
    const el = doc.createElement(tag);
    for (const a of attrStr.matchAll(/([^\s=>\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) el.attrs[a[1]] = decode(a[2] ?? a[3] ?? a[4] ?? '');
    cur.appendChild(el);
    if (!self && !VOID.has(tag.toLowerCase())) cur = el;
  }
}
// seçiciler: "a b", "tag.cls#id[attr][attr=v]"
function parseSel(sel) {
  return sel.trim().split(/\s+/).map((part) => {
    const c = { tag: null, id: null, cls: [], attrs: [] };
    const re = /([a-zA-Z][a-zA-Z0-9-]*)|#([\w-]+)|\.([\w-]+)|\[([\w-]+)(?:="([^"]*)")?\]/g; let m;
    while ((m = re.exec(part))) { if (m[1]) c.tag = m[1].toLowerCase(); else if (m[2]) c.id = m[2]; else if (m[3]) c.cls.push(m[3]); else c.attrs.push([m[4], m[5]]); }
    return c;
  });
}
function matchOne(n, c) {
  if (c.tag && n.localName !== c.tag) return false;
  if (c.id && n.attrs.id !== c.id) return false;
  for (const k of c.cls) if (!n.classList.contains(k)) return false;
  for (const [k, v] of c.attrs) { if (!(k in n.attrs)) return false; if (v !== undefined && n.attrs[k] !== v) return false; }
  return true;
}
function matchSel(n, parts) {
  if (!matchOne(n, parts[parts.length - 1])) return false;
  let i = parts.length - 2; let p = n.parentNode;
  while (i >= 0 && p && p.nodeType === 1) { if (matchOne(p, parts[i])) i--; p = p.parentNode; }
  return i < 0;
}
class Document extends Element {
  constructor() {
    super(null, '#document'); this.ownerDocument = this;
    this.documentElement = this.createElement('html'); this.appendChild(this.documentElement);
    this.head = this.createElement('head'); this.body = this.createElement('body');
    this.documentElement.appendChild(this.head); this.documentElement.appendChild(this.body);
    this.title = ''; this.activeElement = this.body;
  }
  createElement(t) { return new Element(this, t); }
  getElementById(id) { return this.querySelector('#' + id); }
  write() { throw new Error('document.write kullanılmamalı'); }
}
function memStorage() { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), clear: () => m.clear(), key: (i) => [...m.keys()][i] || null, get length() { return m.size; } }; }
module.exports = { Document, Element, mkEvent, memStorage };
