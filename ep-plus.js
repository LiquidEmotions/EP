/* ep-plus.js — trust strip, compare, home-page sections and "someone bought" popups.
   Loaded automatically by ep-chrome.js on every page; most of it only acts where the page has the matching pieces. */
(function(){
"use strict";
const CFG = window.EP_CONFIG || {};
const PAGE = document.body.dataset.page || "";
const SLIM = document.body.dataset.chrome === "slim";
const $ = (s, r) => (r || document).querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = n => (typeof leFormatPrice === "function" ? leFormatPrice(n) : "₹" + n);

function boot(){
  trustStrip();
  if(window.EP){ compare(); home(); }
  recentOrders();
}

/* ---------- thin trust strip under the header ---------- */
function trustStrip(){
  if(SLIM || $(".epp-strip")) return;
  const hdr = $(".epc-header"); if(!hdr) return;
  const items = ["100% authentic", "Free shipping on bottles, testers and vials", "Delivery in about 4 to 7 days", "UPI, cards and EMI"];
  const n = parseInt(CFG.ordersCount, 10) || 0;
  if(n > 0) items.unshift(n.toLocaleString("en-IN") + "+ orders delivered");
  hdr.insertAdjacentHTML("afterend", `<div class="epp epp-strip"><ul>${items.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>`);
}

/* ---------- compare (up to 4 perfumes) ---------- */
function compare(){
  const KEY = "ep_cmp", MAX = 4;
  const get = () => { try{ return JSON.parse(sessionStorage.getItem(KEY) || "[]"); }catch(e){ return []; } };
  const set = a => { try{ sessionStorage.setItem(KEY, JSON.stringify(a)); }catch(e){} };
  if(!document.querySelector(".card")) return;       // only pages that show perfume cards
  const bar = document.createElement("div"); bar.className = "epp epp-cbar"; bar.setAttribute("role", "status");
  const ov = document.createElement("div"); ov.className = "epp-sheet-ov";
  const sheet = document.createElement("div"); sheet.className = "epp epp-sheet"; sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-modal", "true"); sheet.setAttribute("aria-label", "Compare perfumes");
  document.body.append(bar, ov, sheet);

  function syncBar(msg){
    const ids = get();
    bar.classList.toggle("on", ids.length > 0);
    bar.innerHTML = `<span>${msg || (ids.length + " selected")}</span><button class="go" type="button" data-c="open"${ids.length < 2 ? " disabled" : ""}>Compare</button><button class="clr" type="button" data-c="clear">Clear</button>`;
    document.querySelectorAll('.card').forEach(c => { const i = c.querySelector('[data-action="cmp"]'); if(i) i.checked = ids.includes(c.dataset.id); });
  }
  function closeSheet(){ sheet.classList.remove("on"); ov.classList.remove("on"); document.body.style.overflow = ""; }
  function list(v){ return Array.isArray(v) ? v.join(", ") : (v || ""); }
  function openSheet(){
    const fs = get().map(id => leFragranceById(id)).filter(Boolean);
    if(fs.length < 2) return;
    const row = (label, fn) => `<tr><th scope="row">${label}</th>${fs.map(f => `<td>${fn(f) || "–"}</td>`).join("")}</tr>`;
    const kinds = f => { const k = new Set(Object.keys(f.prices || {}).filter(sz => !leIsSoldOut(f.id, sz)).map(leSizeKind)); const t = { decant: "Decants", partial: "Partial", vial: "Vials", tester: "Tester", bottle: "New bottle" }; return [...k].map(x => t[x]).join(", "); };
    const sizes = f => Object.keys(f.prices || {}).filter(sz => !leIsSoldOut(f.id, sz)).map(sz => {
      const b = leBottleInfo(f.id, sz); const mrp = b && b.mrp > f.prices[sz] ? `<s>${money(b.mrp)}</s>` : "";
      const ml = EP.mlOf(f, sz), dr = EP.dropOf(f, sz);
      return `${esc(leSizeLabel(sz, f.id))}: <b>${money(f.prices[sz])}</b>${dr ? `<s>${money(dr.was)}</s>` : mrp}${ml ? ` <small>(${EP.fmtMl(f.prices[sz] / ml)}/ml)</small>` : ""}`;
    }).join("<br>");
    const note = k => f => esc(f.notes ? list(f.notes[k]) : "");
    sheet.innerHTML = `<div class="epp-sheet-h"><h3>Compare</h3><button type="button" data-c="close" aria-label="Close">×</button></div>
<div class="epp-sheet-b"><table class="epp-tbl"><tbody>
<tr><th scope="row"></th>${fs.map(f => `<td class="pic">${f.image ? `<img src="${esc(f.image)}" alt="" onerror="this.remove()">` : ""}<small>${esc(f.house)}</small><b>${esc(f.name)}</b><button class="rm" type="button" data-c="rm" data-id="${esc(f.id)}">Remove</button></td>`).join("")}</tr>
${row("Available as", kinds)}
${row("Sizes and prices", sizes)}
${row("Family", f => esc([...EP.tagsOf(f).fam].map(k => (EP.FAMILIES.find(x => x[0] === k) || [0, k])[1]).join(", ")))}
${row("Top notes", note("top"))}
${row("Heart notes", note("heart"))}
${row("Base notes", note("base"))}
<tr><th scope="row"></th>${fs.map(f => `<td><button class="ch" type="button" data-c="pick" data-id="${esc(f.id)}">Choose size</button></td>`).join("")}</tr>
</tbody></table></div>`;
    ov.classList.add("on"); sheet.classList.add("on"); document.body.style.overflow = "hidden";
  }
  document.addEventListener("change", e => {
    const t = e.target; if(!t.matches || !t.matches('[data-action="cmp"]')) return;
    const id = t.closest(".card").dataset.id; let ids = get();
    if(t.checked){
      if(ids.length >= MAX){ t.checked = false; syncBar("You can compare up to " + MAX); setTimeout(() => syncBar(), 2200); return; }
      if(!ids.includes(id)) ids.push(id);
    } else ids = ids.filter(x => x !== id);
    set(ids); syncBar();
  });
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-c]"); if(!b) return;
    const c = b.dataset.c;
    if(c === "open") openSheet();
    else if(c === "clear"){ set([]); syncBar(); closeSheet(); }
    else if(c === "close") closeSheet();
    else if(c === "rm"){ set(get().filter(x => x !== b.dataset.id)); syncBar(); get().length < 2 ? closeSheet() : openSheet(); }
    else if(c === "pick"){ closeSheet(); EP.openPicker(b.dataset.id, "all"); }
  });
  ov.addEventListener("click", closeSheet);
  document.addEventListener("keydown", e => { if(e.key === "Escape") closeSheet(); });
  window.addEventListener("le-data-updated", () => setTimeout(syncBar, 0));
  syncBar();
}

/* ---------- home page sections ---------- */
function home(){
  if(PAGE !== "home") return;
  const budget = $("#eppBudget");
  if(budget) budget.innerHTML = `<div class="epp-sec-h"><h2>Shop by budget</h2></div><div class="epp-budget">${EP.BUDGETS.map(n => `<a href="shop.html?under=${n}">Under ${money(n)}</a>`).join("")}</div>`;

  function row(el, title, sub, link, mode){
    if(!el) return;
    const all = FRAGRANCES.filter(f => EP.visible(f, mode) && !EP.fromPrice(f, mode).soldOut);
    const order = new Map(FRAGRANCES.map((f, i) => [f.id, i]));
    all.sort((a, b) => (!!b.isNew - !!a.isNew) || (order.get(b.id) - order.get(a.id)));   // new first, then the latest added
    const pick = all.slice(0, 8);
    el.hidden = !pick.length; if(!pick.length) return;
    el.innerHTML = `<div class="epp-sec-h"><h2>${title}</h2><a href="${link}">View all →</a></div><p class="epp-sec-sub">${sub}</p><div class="epp-row${pick.length > 4 ? "" : " fit"}">${pick.map(f => EP.cardHtml(f, mode)).join("")}</div>`;
    const r = $(".epp-row", el);
    EP.wireCards(r, () => "all");
  }
  function draw(){
    const dr = $("#eppDrops");
    if(dr){
      const hits = FRAGRANCES.filter(f => EP.visible(f, "all") && EP.bestDrop(f)).sort((a, b) => EP.bestDrop(b).pct - EP.bestDrop(a).pct).slice(0, 8);
      dr.hidden = !hits.length;
      if(hits.length){
        dr.innerHTML = `<div class="epp-sec-h"><h2>Price drops</h2><a href="shop.html?drops=1">View all →</a></div><p class="epp-sec-sub">Prices that just came down. They go back to normal after a while, so don't wait.</p><div class="epp-row${hits.length > 4 ? "" : " fit"}">${hits.map(f => EP.cardHtml(f, "all")).join("")}</div>`;
        EP.wireCards($(".epp-row", dr), () => "all");
      }
    }
    row($("#eppTesters"), "New testers", "Same scent as the retail bottle, in a plain box. Every one says whether it has its box.", "bottles.html?type=tester", "testers");
    row($("#eppVials"), "Try it by the vial", "Official vials of the big names, so you can wear a scent for days before you own it.", "bottles.html?type=vial", "vials");
  }
  const wa = $("#eppWa");
  if(wa && CFG.whatsappCommunity) wa.innerHTML = `<div class="epp-wa"><div><h2>Restocks and rare drops, first</h2><p>Join the Enigma WhatsApp community for new arrivals, tester restocks and offers before they go on the site.</p></div><a href="${esc(CFG.whatsappCommunity)}" target="_blank" rel="noopener">Join the community</a></div>`;
  const fo = $("#eppFounder"), F = CFG.founder;
  if(fo){ if(F && F.paragraphs && F.paragraphs.length) fo.innerHTML = `<div class="epp-founder"><h2>${esc(F.heading || "")}</h2>${F.paragraphs.map(p => `<p>${esc(p)}</p>`).join("")}${F.signoff ? `<p class="sig">${esc(F.signoff)}</p>` : ""}</div>`; else fo.hidden = true; }
  draw();
  window.addEventListener("le-data-updated", draw);
}

/* ---------- "someone bought" popups: real orders only, off until switched on in ep-config.js ---------- */
function recentOrders(){
  if(!CFG.recentOrders || !CFG.ordersUrl || SLIM || ["cart", "checkout"].includes(PAGE)) return;
  try{ if(sessionStorage.getItem("ep_pop_off")) return; }catch(e){}
  fetch(CFG.ordersUrl + (CFG.ordersUrl.includes("?") ? "&" : "?") + "action=recent").then(r => r.json()).then(list => {
    if(!Array.isArray(list) || !list.length) return;
    const pop = document.createElement("div"); pop.className = "epp epp-pop"; pop.setAttribute("role", "status");
    document.body.appendChild(pop);
    let i = 0, shown = 0;
    const show = () => {
      if(shown >= 3) return;
      const o = list[i++ % list.length]; shown++;
      pop.innerHTML = `<button type="button" aria-label="Close">×</button><b>${esc(o.city ? "Someone in " + o.city + " bought" : "Someone bought")}</b>${esc(o.item || "")}<br><small>${esc(o.ago || "")}</small>`;
      pop.classList.add("on");
      setTimeout(() => { pop.classList.remove("on"); setTimeout(show, 20000); }, 6000);
    };
    pop.addEventListener("click", e => { if(e.target.matches("button")){ pop.remove(); try{ sessionStorage.setItem("ep_pop_off", "1"); }catch(x){} shown = 99; } });
    setTimeout(show, 12000);
  }).catch(() => {});
}

if(document.readyState === "complete") boot(); else window.addEventListener("load", boot);
})();
