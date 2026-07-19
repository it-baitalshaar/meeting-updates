(() => {
  const STORAGE_KEY = "alsaqiya-meeting-updates-v1";

  const statusClass = {
    done: "badge-done",
    progress: "badge-progress",
    review: "badge-review",
    blocked: "badge-blocked",
    hold: "badge-hold",
  };

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(window.MEETING_SEED);
      const saved = JSON.parse(raw);
      return mergeSeed(window.MEETING_SEED, saved);
    } catch {
      return structuredClone(window.MEETING_SEED);
    }
  }

  function mergeSeed(seed, saved) {
    const out = structuredClone(seed);
    if (saved.meta) out.meta = { ...out.meta, ...saved.meta };
    for (const id of Object.keys(out.topics)) {
      if (!saved.topics?.[id]) continue;
      const s = saved.topics[id];
      out.topics[id].status = s.status || out.topics[id].status;
      out.topics[id].statusLabel = s.statusLabel || out.topics[id].statusLabel;
      if (Array.isArray(s.updates) && s.updates.length) {
        out.topics[id].updates = s.updates;
      }
    }
    return out;
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function money(n) {
    return n.toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function badge(status, label) {
    return `<span class="badge ${statusClass[status] || "badge-hold"}">${label}</span>`;
  }

  function fmtDate(iso) {
    try {
      return new Date(iso + "T12:00:00").toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return iso;
    }
  }

  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), 2200);
  }

  function renderTimeline(updates) {
    if (!updates?.length) return `<div class="empty">No updates logged yet.</div>`;
    return `<div class="timeline">${updates
      .slice()
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .map(
        (u) => `
      <div class="tl-item">
        <div class="tl-dot"></div>
        <div class="tl-body">
          <div class="when">${fmtDate(u.date)}</div>
          <div class="who">${escapeHtml(u.author || "Team")}</div>
          <p>${escapeHtml(u.text)}</p>
        </div>
      </div>`
      )
      .join("")}</div>`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function countByStatus() {
    const counts = { done: 0, progress: 0, review: 0, blocked: 0, hold: 0 };
    Object.values(state.topics).forEach((t) => {
      counts[t.status] = (counts[t.status] || 0) + 1;
    });
    return counts;
  }

  /* ---------- Views ---------- */

  function renderOverview() {
    const c = countByStatus();
    const cards = Object.values(state.topics)
      .map((t) => {
        const latest = t.updates?.[0];
        return `
        <button class="topic-card" data-goto="${t.id}">
          <div class="topic-card-head">
            <h3>${t.icon} ${escapeHtml(t.title)}</h3>
            ${badge(t.status, t.statusLabel)}
          </div>
          <p>${escapeHtml(t.summary)}</p>
          <div class="latest">
            ${
              latest
                ? `<strong>Latest:</strong> ${escapeHtml(latest.text.slice(0, 140))}${latest.text.length > 140 ? "…" : ""}`
                : "No updates yet"
            }
          </div>
        </button>`;
      })
      .join("");

    return `
      <div class="stat-row">
        <div class="stat ok"><label>Decided / Done</label><strong>${c.done}</strong></div>
        <div class="stat info"><label>In Progress</label><strong>${c.progress + c.review}</strong></div>
        <div class="stat open"><label>Blocked / Open</label><strong>${c.blocked}</strong></div>
        <div class="stat warn"><label>On Hold</label><strong>${c.hold}</strong></div>
      </div>
      <div class="panel">
        <h3>Meeting snapshot — ${escapeHtml(state.meta.company)}</h3>
        <p>Last updated: <strong style="color:var(--ink)">${fmtDate(state.meta.lastMeetingDate)}</strong>
        · Attendees discussed: ${state.meta.attendees.map(escapeHtml).join(", ")}</p>
        <p>Five technical tracks from this meeting cycle. Open a topic to see full cost sheets, decisions, issues, and the update log. Use <strong style="color:var(--ink)">Add Update</strong> after every discussion.</p>
      </div>
      <div class="topic-grid">${cards}</div>
    `;
  }

  function renderEtisalat() {
    const t = state.topics.etisalat;
    const emails = 13;
    const included = 4;
    const extra = emails - included;
    const extraCost = extra * 6;
    const current = 1926.55;
    const promo = 1161.56;
    const regular = 1548.75;
    const newWithExtraPromo = promo + extraCost;
    const newWithExtraRegular = regular + extraCost;

    return `
      <div class="panel">
        <div class="topic-card-head">
          <h3>${t.icon} ${escapeHtml(t.title)}</h3>
          ${badge(t.status, t.statusLabel)}
        </div>
        <p>${escapeHtml(t.summary)}</p>
        <div class="kv-grid">
          <div class="kv"><span>Base package</span><strong>AED ${money(1475)}</strong></div>
          <div class="kv"><span>Promo monthly (inc VAT)</span><strong>AED ${money(promo)}</strong></div>
          <div class="kv"><span>Regular monthly (inc VAT)</span><strong>AED ${money(regular)}</strong></div>
          <div class="kv"><span>Current monthly</span><strong>AED ${money(current)}</strong></div>
        </div>
      </div>

      <div class="panel">
        <h3>What the new plan includes</h3>
        <div class="feature-grid">
          <div class="feature"><strong>400 Mbps</strong>Fiber internet</div>
          <div class="feature"><strong>4 Landlines</strong>100 flexi mins each + devices</div>
          <div class="feature"><strong>4 MS Licenses</strong>Mailboxes covered in plan</div>
          <div class="feature"><strong>Cloud Talk</strong>Modern IP phone system</div>
          <div class="feature"><strong>2 Free Devices</strong>Mobile / tablet / signage / AP</div>
          <div class="feature"><strong>25% Off</strong>First 6 months promo</div>
        </div>
      </div>

      <div class="panel">
        <h3>Email / Microsoft license gap</h3>
        <p>Admin panel for <strong style="color:var(--ink)">alsaqiauae.ae</strong> shows <strong style="color:var(--ink)">13 mailboxes in use</strong> (allocated 20). New plan covers only 4.</p>
        <div class="kv-grid">
          <div class="kv"><span>Emails in use</span><strong>${emails}</strong></div>
          <div class="kv"><span>Included licenses</span><strong>${included}</strong></div>
          <div class="kv"><span>Extra mailboxes</span><strong>${extra}</strong></div>
          <div class="kv"><span>Extra rate</span><strong>AED 6.00 / mailbox</strong></div>
          <div class="kv"><span>Extra monthly cost</span><strong class="cost">AED ${money(extraCost)}</strong></div>
          <div class="kv"><span>Promo + extras</span><strong>AED ${money(newWithExtraPromo)}</strong></div>
          <div class="kv"><span>Regular + extras</span><strong>AED ${money(newWithExtraRegular)}</strong></div>
        </div>
        <p style="margin-top:8px;font-size:0.85rem">Formula: (extra staff mailboxes) × AED 6.00 / month → ${extra} × 6 = <strong style="color:var(--ink)">AED ${money(extraCost)}</strong>.</p>
      </div>

      <div class="panel">
        <h3>Current monthly billing (reference)</h3>
        <div class="table-wrap">
          <table class="data">
            <thead><tr><th>Service</th><th>Detail</th><th>AED</th></tr></thead>
            <tbody>
              <tr><td>Landline</td><td>Delivery Post Outside (Saqiya 72)</td><td class="num">196.46</td></tr>
              <tr><td>Landline</td><td>Reception Sales (Saqiya 72)</td><td class="num">102.59</td></tr>
              <tr><td>Business in a Box</td><td>Internet, telephony, add-ons</td><td class="num">1,627.50</td></tr>
              <tr class="highlight"><td colspan="2">Total current (inc. 5% VAT)</td><td class="num">1,926.55</td></tr>
            </tbody>
          </table>
        </div>
        <h4>Sites & lines currently active</h4>
        <ul>
          <li><strong>Saqiya 72:</strong> 025515665, 025511781, 025511818 (Business in a Box)</li>
          <li><strong>Saqiya 20:</strong> 025553157, 025512554, 025512564</li>
          <li><strong>Internet & Data:</strong> 943424532101 — AED 761.25 (in detailed bill view)</li>
          <li>New plan includes <strong>4 landlines</strong> — current estate has <strong>6 landline numbers</strong> across sites. Confirm which 4 migrate and what happens to Saqiya 20 lines.</li>
        </ul>
      </div>

      <div class="panel">
        <h3>Savings (base plan, before extra mailboxes)</h3>
        <div class="table-wrap">
          <table class="data">
            <thead><tr><th>Scenario</th><th>Current</th><th>New</th><th>Saving</th></tr></thead>
            <tbody>
              <tr><td>Regular month</td><td class="num">${money(current)}</td><td class="num">${money(regular)}</td><td class="num save">${money(377.8)}</td></tr>
              <tr><td>Promo month</td><td class="num">${money(current)}</td><td class="num">${money(promo)}</td><td class="num save">${money(764.99)}</td></tr>
              <tr><td>First 6 months total</td><td class="num">—</td><td class="num">—</td><td class="num save">4,589.94</td></tr>
              <tr class="highlight"><td>Year 1 total</td><td class="num">23,118.60</td><td class="num">15,940.80</td><td class="num save">9,179.86</td></tr>
            </tbody>
          </table>
        </div>
        <p style="font-size:0.85rem">Year-1 promo structure from quote: months 2 &amp; 4 fully discounted (AED 0); months 1,3,5,6 at 25% off; months 7–12 at regular rate. Extra mailbox fees are additive.</p>
      </div>

      <div class="panel">
        <h3>Reference screenshots</h3>
        <div class="gallery">
          <figure>
            <img src="assets/etisalat-cloud-talk-plan.png" alt="Cloud Talk plan cost analysis" data-lightbox />
            <figcaption>Cloud Talk plan — costs, features, Year-1 savings</figcaption>
          </figure>
          <figure>
            <img src="assets/etisalat-extra-mailboxes.png" alt="Extra mailbox pricing" data-lightbox />
            <figcaption>Extra mailboxes — AED 6.00 each beyond 4 licenses</figcaption>
          </figure>
          <figure>
            <img src="assets/etisalat-current-billing.png" alt="Current Etisalat billing" data-lightbox />
            <figcaption>Current landline / internet / Business in a Box bill</figcaption>
          </figure>
          <figure>
            <img src="assets/etisalat-email-admin.png" alt="Email admin panel" data-lightbox />
            <figcaption>alsaqiauae.ae — 13 used / 20 allocated mailboxes</figcaption>
          </figure>
        </div>
      </div>

      <div class="panel">
        <h3>Update log</h3>
        ${renderTimeline(t.updates)}
      </div>
    `;
  }

  function renderRouter() {
    const t = state.topics.router;
    return `
      <div class="panel">
        <div class="topic-card-head">
          <h3>${t.icon} ${escapeHtml(t.title)}</h3>
          ${badge(t.status, t.statusLabel)}
        </div>
        <p>${escapeHtml(t.summary)}</p>
        <p><strong style="color:var(--ink)">Background:</strong> Aged router is unstable. Two vendor approaches were received — Abu Alsudais Safety Equipment and Unity Technologies — then simplified into comparison sheets.</p>
      </div>

      <div class="panel">
        <h3>Router / VPN quotes received</h3>
        <div class="compare-cols">
          <div class="compare-col">
            <h4>Abu Alsudais — Q28363</h4>
            <div class="price">AED 7,140.00</div>
            <ul>
              <li>Wi-Fi 6 access point network</li>
              <li>1 KM wireless point-to-point link</li>
              <li>PoE switch + rack</li>
              <li>Incl. VAT</li>
              <li>Client bears TRA radio-licensing for wireless link</li>
            </ul>
          </div>
          <div class="compare-col winner">
            <h4>Unity Technologies — UT-17371</h4>
            <div class="price">AED 6,352.50</div>
            <ul>
              <li>Site-to-site VPN (DrayTek)</li>
              <li>Vigor3910 (HQ) + Vigor2927AX (Branch)</li>
              <li>Remote SSL / SmartVPN access</li>
              <li>Incl. VAT</li>
              <li>Only quote delivering real secure site-to-site VPN</li>
            </ul>
          </div>
        </div>
        <div class="decision">
          <strong>Vendor analysis:</strong> Unity’s DrayTek VPN was the more suitable vendor quote (true site-to-site VPN, lower price than Abu Alsudais Wi-Fi build-out).
        </div>
      </div>

      <div class="panel">
        <h3>Final router decision (in-house)</h3>
        <p>We will proceed with either of these and configure ourselves — not through vendor installation:</p>
        <div class="feature-grid">
          <div class="feature">
            <strong>Option A</strong>
            Linksys Velop WRT Pro 7 (LN6001)<br>
            OpenWrt · LuCI · Wi-Fi 7
          </div>
          <div class="feature">
            <strong>Option B</strong>
            Ruijie EG105G-P-V3<br>
            Configure in-house
          </div>
        </div>
        <div class="decision">
          <strong>Status:</strong> Router track marked decided. Next: pick final unit, procure, and configure internally after confirming site requirements.
        </div>
      </div>

      <div class="panel">
        <h3>Update log</h3>
        ${renderTimeline(t.updates)}
      </div>
    `;
  }

  function renderServer() {
    const t = state.topics.server;
    return `
      <div class="panel">
        <div class="topic-card-head">
          <h3>${t.icon} ${escapeHtml(t.title)}</h3>
          ${badge(t.status, t.statusLabel)}
        </div>
        <p>${escapeHtml(t.summary)}</p>
      </div>

      <div class="panel">
        <h3>Server quotes on file</h3>
        <div class="compare-cols">
          <div class="compare-col">
            <h4>Abu Alsudais — Q28370</h4>
            <div class="price">AED 36,560.00</div>
            <ul>
              <li>Dell PowerEdge R450 rack server</li>
              <li>Windows Server 2025</li>
              <li>Fortinet 40F VPN appliance</li>
            </ul>
          </div>
          <div class="compare-col">
            <h4>Unity Technologies — UT-17372</h4>
            <div class="price">AED 35,988.75</div>
            <ul>
              <li>Dell PowerEdge T550 tower server</li>
              <li>Full OS / Active Directory install</li>
              <li>UPS + 15U cabinet + service</li>
              <li>Incl. VAT</li>
            </ul>
          </div>
        </div>
        <div class="decision">
          <strong>Decision:</strong> Keep both quotes on file. Communicate server choice separately after the router upgrade path is complete.
        </div>
      </div>

      <div class="panel">
        <h3>Update log</h3>
        ${renderTimeline(t.updates)}
      </div>
    `;
  }

  function renderFirewall() {
    const t = state.topics.firewall;
    return `
      <div class="panel">
        <div class="topic-card-head">
          <h3>${t.icon} ${escapeHtml(t.title)}</h3>
          ${badge(t.status, t.statusLabel)}
        </div>
        <p>${escapeHtml(t.summary)}</p>
        <p>Discussed with <strong style="color:var(--ink)">Mr. Abdulla</strong> and <strong style="color:var(--ink)">Mohammed</strong>. Logged as a technical issue with actions taken.</p>
      </div>

      <div class="panel">
        <h3>Issue faced</h3>
        <div class="issue-box">
          <h4>1. Firewall blocking downloads</h4>
          <p>On Sharafudheen’s PC, file downloads from WhatsApp and email are blocked by the firewall. Checked with Mohammed and reported in the group.</p>
        </div>
        <div class="issue-box">
          <h4>2. Same issue on Saqiya 20</h4>
          <p>Verified from Saqiya 20 computers — same block on WhatsApp / email file downloads. Mohammed confirmed this is a firewall policy issue.</p>
        </div>
        <div class="issue-box">
          <h4>3. Remaining open problem</h4>
          <p>WhatsApp file sending and downloading still fails — including when using WhatsApp in the browser.</p>
        </div>
      </div>

      <div class="panel">
        <h3>Solutions tried</h3>
        <div class="issue-box solution">
          <h4>Browser email login — working</h4>
          <p>Mohammed’s suggestion: log into email via browser. Email attachments work this way now.</p>
        </div>
        <div class="issue-box solution">
          <h4>PDF compressor tool — partial relief</h4>
          <p>Built a compressing utility for Sharafudheen’s PC so large PDFs can be compressed before sharing — makes email/WhatsApp sharing slightly easier when transfers succeed.</p>
        </div>
        <div class="issue-box partial">
          <h4>WhatsApp — still blocked</h4>
          <p>Even browser WhatsApp cannot reliably send/download files. Needs firewall exception / policy change for WhatsApp media traffic (coordinate with Mohammed).</p>
        </div>
      </div>

      <div class="panel">
        <h3>Next action</h3>
        <ul>
          <li>Request firewall allow-list / rule review for WhatsApp media (desktop + browser) with Mohammed.</li>
          <li>Confirm whether block is category-based (file type / cloud storage) or app signature.</li>
          <li>Keep compressor tool as interim workaround for large PDFs.</li>
          <li>Retest from Sharafudheen PC and one Saqiya 20 machine after rule change.</li>
        </ul>
      </div>

      <div class="panel">
        <h3>Update log</h3>
        ${renderTimeline(t.updates)}
      </div>
    `;
  }

  function renderErp() {
    const t = state.topics.erp;
    const erpHtml = "../ERP_SYSTEM/comparision_and_update/ERP_Comparison_Our_Progress.html";
    return `
      <div class="panel">
        <div class="topic-card-head">
          <h3>${t.icon} ${escapeHtml(t.title)}</h3>
          ${badge(t.status, t.statusLabel)}
        </div>
        <p>${escapeHtml(t.summary)}</p>
        <div class="link-row">
          <a class="btn btn-primary" href="${erpHtml}" target="_blank" rel="noopener">Open live coverage HTML</a>
        </div>
      </div>

      <div class="panel">
        <h3>Where we are now</h3>
        <div class="kv-grid">
          <div class="kv"><span>Requirements</span><strong>145+</strong></div>
          <div class="kv"><span>Modules</span><strong>16+</strong></div>
          <div class="kv"><span>Business lines</span><strong>4</strong></div>
          <div class="kv"><span>Our ERP (latest)</span><strong>32 ✅ · 60 ⚠️ · 55 ❌</strong></div>
        </div>
        <p>Business lines: trading, logistics, real estate, construction. Spec grew from Focus V6 upgrade into a full enterprise requirements set.</p>
        <h4>Coverage snapshot (Our ERP vs free editions)</h4>
        <div class="table-wrap">
          <table class="data">
            <thead><tr><th>System</th><th>Full</th><th>Partial</th><th>Missing</th><th>Note</th></tr></thead>
            <tbody>
              <tr><td>Odoo Community 19</td><td class="num">56 (38%)</td><td class="num">64</td><td class="num">27</td><td>Best commercial value historically</td></tr>
              <tr><td>ERPNext v16</td><td class="num">83 (56%)</td><td class="num">56</td><td class="num">8</td><td>Strongest out-of-box match</td></tr>
              <tr class="highlight"><td>Our ERP (Bait Al Shaar)</td><td class="num">32 (22%)</td><td class="num">60</td><td class="num">55</td><td>Building with Cursor AI — living tracker</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="panel">
        <h3>Vendor price quotes (one-time, AED)</h3>
        <div class="table-wrap">
          <table class="data">
            <thead><tr><th>Module / Fee</th><th>ERPNext</th><th>Odoo</th><th>Focus X / CentraHub</th></tr></thead>
            <tbody>
              <tr><td>CRM</td><td class="num">55,000</td><td class="num">28,500</td><td class="num">80,500</td></tr>
              <tr><td>Sales</td><td class="num">—</td><td class="num">—</td><td class="num">128,000</td></tr>
              <tr><td>Property / Real Estate</td><td class="num">35,000</td><td class="num">195,000</td><td class="num">—</td></tr>
              <tr><td>Logistics / Transport / WH</td><td class="num">25,000</td><td class="num">—</td><td class="num">18,400</td></tr>
              <tr><td>Production</td><td class="num">—</td><td class="num">—</td><td class="num">21,700</td></tr>
              <tr><td>HR &amp; Payroll</td><td class="num">25,000</td><td class="num">60,000</td><td class="num">53,000</td></tr>
              <tr><td>Project Management</td><td class="num">—</td><td class="num">45,000</td><td class="num">—</td></tr>
              <tr><td>Fleet Management</td><td class="num">—</td><td class="num">45,000</td><td class="num">—</td></tr>
              <tr><td>API / 3rd-party</td><td class="num">—</td><td class="num">—</td><td class="num">6,400</td></tr>
              <tr><td>Custom Development (T&amp;M)</td><td class="num">18,500</td><td class="num">—</td><td class="num">—</td></tr>
              <tr class="highlight"><td>Total one-time</td><td class="num">158,500</td><td class="num">373,500</td><td class="num">308,000</td></tr>
              <tr><td>Stated timeline</td><td>~12–21 weeks</td><td>16–18 weeks</td><td>~3 months</td></tr>
            </tbody>
          </table>
        </div>
        <p style="font-size:0.85rem">Focus X also lists software license AED 224,000 + setup AED 84,000 in alternate fee view. ERPNext is lowest vendor quote; Odoo highest (property module alone AED 195K).</p>
        <div class="gallery">
          <figure>
            <img src="assets/erp-vendor-price-comparison.png" alt="ERP vendor price comparison" data-lightbox />
            <figcaption>ERP vendor price comparison sheet</figcaption>
          </figure>
        </div>
      </div>

      <div class="panel">
        <h3>Journey so far (condensed)</h3>
        <ol>
          <li><strong>Feb 2026</strong> — Requirements gathering from Focus V6 (72 bilingual requirements).</li>
          <li><strong>Feb–Mar</strong> — Compared 5 ERPs (Odoo, ERPNext, Dynamics, Zoho, Focus).</li>
          <li><strong>Mar</strong> — Added logistics + API requirements (grew to 117).</li>
          <li><strong>Apr–May</strong> — Real estate, PRO, critical gap modules (FIN, CON, INV, PRC, CRM, BI, IT…).</li>
          <li><strong>May–Jun</strong> — Vendor outreach packs (Zoho letter, 145-req checklist).</li>
          <li><strong>Now</strong> — Vendor quotes in + building Our ERP with Cursor; living HTML comparison is the working scorecard.</li>
        </ol>
        <div class="decision">
          <strong>Meeting outcome:</strong> Last meeting focused on Odoo vs ERPNext vs our build progress. Keep the HTML tracker current whenever features ship. Vendor quotes remain reference pricing while in-house ERP continues.
        </div>
      </div>

      <div class="panel">
        <h3>Update log</h3>
        ${renderTimeline(t.updates)}
      </div>
    `;
  }

  function renderIssuesBoard() {
    return `
      <div class="panel">
        <h3>Technical issues board</h3>
        <p>Open IT problems from this meeting cycle. Status syncs with topic statuses.</p>
        <div class="table-wrap">
          <table class="data">
            <thead>
              <tr><th>Issue</th><th>Owner / Discussed</th><th>Workaround</th><th>Status</th></tr>
            </thead>
            <tbody>
              <tr>
                <td>WhatsApp file send/download blocked by firewall (Sharaf + Saqiya 20)</td>
                <td>Aamir · Mohammed · Mr. Abdulla</td>
                <td>Email via browser works; PDF compressor for large files</td>
                <td>${badge("blocked", "Open")}</td>
              </tr>
              <tr>
                <td>Etisalat: 13 mailboxes vs 4 included licenses (+ landline count mismatch)</td>
                <td>Aamir · Etisalat quote</td>
                <td>Budget AED 54/mo for 9 extra mailboxes; confirm which 4 lines migrate</td>
                <td>${badge("review", "Review")}</td>
              </tr>
              <tr>
                <td>Aged router unstable — upgrade needed</td>
                <td>IT in-house</td>
                <td>Decision: Linksys LN6001 or Ruijie EG105G-P-V3, self-configure</td>
                <td>${badge("done", "Decided")}</td>
              </tr>
              <tr>
                <td>Server procurement pending</td>
                <td>IT / Management</td>
                <td>Quotes on file (Abu Alsudais / Unity) — decide after router</td>
                <td>${badge("hold", "Hold")}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      ${renderFirewall()}
    `;
  }

  const views = {
    overview: {
      title: "Meeting Overview",
      sub: "Al Saqiya Trading — technical tracks, decisions, and open issues from the latest meeting.",
      render: renderOverview,
    },
    etisalat: {
      title: "Etisalat Migration",
      sub: "Cloud Talk plan, current bill, email license gap, and Year-1 savings.",
      render: renderEtisalat,
    },
    router: {
      title: "Router / Network",
      sub: "Vendor quotes compared — final in-house router decision.",
      render: renderRouter,
    },
    erp: {
      title: "ERP Comparison & Build",
      sub: "Odoo vs ERPNext vs Our ERP — quotes, journey, and live coverage link.",
      render: renderErp,
    },
    server: {
      title: "Server Procurement",
      sub: "Quotes retained — decision after router.",
      render: renderServer,
    },
    firewall: {
      title: "Technical Issues",
      sub: "Firewall / WhatsApp / email download blocks and workarounds.",
      render: renderIssuesBoard,
    },
  };

  let currentView = "overview";

  function setView(id) {
    if (!views[id]) id = "overview";
    currentView = id;
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === id);
    });
    const v = views[id];
    document.getElementById("viewTitle").textContent = v.title;
    document.getElementById("viewSub").textContent = v.sub;
    const root = document.getElementById("viewRoot");
    root.innerHTML = v.render();
    root.querySelectorAll("[data-goto]").forEach((el) => {
      el.addEventListener("click", () => setView(el.dataset.goto));
    });
    root.querySelectorAll("[data-lightbox]").forEach((img) => {
      img.addEventListener("click", () => openLightbox(img.src, img.alt));
    });
  }

  /* ---------- Modals ---------- */

  function openModal(id) {
    document.getElementById(id).classList.add("open");
  }
  function closeModal(id) {
    document.getElementById(id).classList.remove("open");
  }

  function openLightbox(src, alt) {
    const img = document.getElementById("lightboxImg");
    img.src = src;
    img.alt = alt || "";
    openModal("lightboxModal");
  }

  function populateUpdateForm() {
    const sel = document.getElementById("updateTopic");
    sel.innerHTML = Object.values(state.topics)
      .map((t) => `<option value="${t.id}">${t.icon} ${escapeHtml(t.title)}</option>`)
      .join("");
    document.getElementById("updateDate").value = new Date().toISOString().slice(0, 10);
    document.getElementById("updateAuthor").value = "Aamir";
    document.getElementById("updateText").value = "";
    document.getElementById("updateStatus").value = "";
  }

  function submitUpdate(e) {
    e.preventDefault();
    const topicId = document.getElementById("updateTopic").value;
    const date = document.getElementById("updateDate").value;
    const author = document.getElementById("updateAuthor").value.trim() || "Team";
    const text = document.getElementById("updateText").value.trim();
    const newStatus = document.getElementById("updateStatus").value;

    if (!text) {
      toast("Write an update first.");
      return;
    }

    const topic = state.topics[topicId];
    topic.updates.unshift({
      id: "u_" + Date.now(),
      date,
      author,
      text,
    });

    if (newStatus) {
      topic.status = newStatus;
      const labels = {
        done: "Decision Made",
        progress: "In Progress",
        review: "Under Review",
        blocked: "Still Open",
        hold: "On Hold",
      };
      topic.statusLabel = labels[newStatus] || topic.statusLabel;
    }

    state.meta.lastMeetingDate = date;
    saveState();
    closeModal("updateModal");
    setView(currentView === "overview" ? "overview" : topicId === "firewall" ? "firewall" : topicId);
    toast("Meeting update saved.");
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `meeting-updates-${state.meta.lastMeetingDate}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast("Exported JSON backup.");
  }

  function resetData() {
    if (!confirm("Reset all meeting updates to the original seed data?")) return;
    localStorage.removeItem(STORAGE_KEY);
    state = structuredClone(window.MEETING_SEED);
    setView(currentView);
    toast("Reset to seed data.");
  }

  function wire() {
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => setView(btn.dataset.view));
    });

    document.getElementById("btnAddUpdate").addEventListener("click", () => {
      populateUpdateForm();
      if (currentView !== "overview" && state.topics[currentView]) {
        document.getElementById("updateTopic").value = currentView;
      }
      openModal("updateModal");
    });

    document.getElementById("btnVoice").addEventListener("click", () => openModal("voiceModal"));
    document.getElementById("btnExport").addEventListener("click", exportJson);
    document.getElementById("btnReset").addEventListener("click", resetData);
    document.getElementById("btnPrint").addEventListener("click", () => window.print());

    document.getElementById("updateForm").addEventListener("submit", submitUpdate);

    document.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.close));
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) backdrop.classList.remove("open");
      });
    });

    setView("overview");
  }

  document.addEventListener("DOMContentLoaded", wire);
})();
