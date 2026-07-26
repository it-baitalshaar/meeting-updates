"use client";

import { Badge } from "./Badge";
import type { MeetingUpdate, Topic, TopicId } from "@/lib/types";

function money(n: number) {
  return n.toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtDate(iso: string) {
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

function Timeline({ updates }: { updates: MeetingUpdate[] }) {
  if (!updates.length) return <div className="panel"><p>No updates logged yet.</p></div>;
  return (
    <div className="panel">
      <h3>Update log</h3>
      <div className="timeline">
        {updates.map((u) => (
          <div className="tl-item" key={u.id}>
            <div className="tl-dot" />
            <div className="tl-body">
              <div className="when">{fmtDate(u.date)}</div>
              <div className="who">{u.author}</div>
              <p>{u.text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TopicDetails({
  topicId,
  topic,
  updates,
}: {
  topicId: TopicId;
  topic?: Topic;
  updates: MeetingUpdate[];
}) {
  if (!topic) return <div className="panel"><p>Issue not found.</p></div>;
  if (topicId === "etisalat") return <Etisalat topic={topic} updates={updates} />;
  if (topicId === "router") return <Router topic={topic} updates={updates} />;
  if (topicId === "server") return <Server topic={topic} updates={updates} />;
  if (topicId === "erp") return <Erp topic={topic} updates={updates} />;
  if (topicId === "firewall") return <Firewall topic={topic} updates={updates} />;
  return <GenericIssue topic={topic} updates={updates} />;
}

function GenericIssue({ topic, updates }: { topic: Topic; updates: MeetingUpdate[] }) {
  return (
    <>
      <div className="panel">
        <div className="topic-card-head">
          <h3>{topic.icon} {topic.title}</h3>
          <Badge status={topic.status} label={topic.statusLabel} />
        </div>
        <p>{topic.summary || topic.short}</p>
        <div className="kv-grid">
          <div className="kv"><span>Organization</span><strong>{topic.orgId}</strong></div>
          <div className="kv"><span>Status</span><strong>{topic.statusLabel}</strong></div>
        </div>
      </div>
      <Timeline updates={updates} />
    </>
  );
}

function Etisalat({
  topic,
  updates,
}: {
  topic: Topic;
  updates: MeetingUpdate[];
}) {
  const emails = 13;
  const included = 4;
  const extra = emails - included;
  const extraCost = extra * 6;
  const current = 1926.55;

  /* Option A — 4 landlines (quoted package) */
  const opt4Excl = 1475;
  const opt4Regular = 1548.75; // 1475 × 1.05
  const opt4Promo = 1161.56; // 25% off + VAT

  /* Option B — 3 numbers only (matches current Saqiya 72 DID count) */
  const opt3Base = 1245;
  const opt3Add = 110;
  const opt3Excl = opt3Base + opt3Add; // 1,355 excl. VAT
  const opt3Regular = Math.round(opt3Excl * 1.05 * 100) / 100; // 1,422.75
  const opt3Promo = Math.round(opt3Excl * 0.75 * 1.05 * 100) / 100; // 1,067.06

  const saqiya72Lines = [
    {
      number: "02-5515665",
      raw: "025515665",
      label: "Delivery post outside",
      service: "Landline",
      amount: 196.46,
    },
    {
      number: "02-5511781",
      raw: "025511781",
      label: "Reception sales",
      service: "Landline",
      amount: 102.59,
    },
    {
      number: "02-5511818",
      raw: "025511818",
      label: "Reception sales · Business in a Box",
      service: "Business in a Box",
      amount: 1627.5,
    },
  ];

  return (
    <>
      <div className="panel">
        <div className="topic-card-head">
          <h3>{topic.icon} {topic.title}</h3>
          <Badge status={topic.status} label={topic.statusLabel} />
        </div>
        <p>{topic.summary}</p>
        <div className="kv-grid">
          <div className="kv"><span>Current Saqiya 72</span><strong>AED {money(current)}</strong></div>
          <div className="kv"><span>Option · 3 numbers</span><strong>AED {money(opt3Excl)} excl.</strong></div>
          <div className="kv"><span>Option · 4 landlines</span><strong>AED {money(opt4Excl)} excl.</strong></div>
          <div className="kv"><span>Extra mailboxes</span><strong>AED {money(extraCost)}/mo</strong></div>
        </div>
      </div>

      <div className="panel">
        <h3>Current plan — Saqiya 72 only</h3>
        <p>
          From the current Etisalat bill. Only <strong style={{ color: "var(--ink)" }}>Saqiya 72</strong> lines
          are included below (Saqiya 20 numbers are excluded from this migration comparison).
        </p>
        <div className="kv-grid">
          <div className="kv"><span>Phone numbers</span><strong>3 DIDs</strong></div>
          <div className="kv"><span>Landlines on bill</span><strong>2 + BIAB</strong></div>
          <div className="kv"><span>Business in a Box</span><strong>AED {money(1627.5)}</strong></div>
          <div className="kv"><span>Monthly total</span><strong>AED {money(current)}</strong></div>
        </div>

        <h4 style={{ margin: "16px 0 8px", fontSize: "0.95rem" }}>Phone numbers &amp; billing</h4>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Number</th>
                <th>Location / use</th>
                <th>Service</th>
                <th>AED / month</th>
              </tr>
            </thead>
            <tbody>
              {saqiya72Lines.map((line) => (
                <tr key={line.raw}>
                  <td>
                    <strong style={{ color: "var(--ink)" }}>{line.number}</strong>
                    <div style={{ fontSize: "0.75rem", color: "var(--muted)" }}>{line.raw}</div>
                  </td>
                  <td>{line.label}</td>
                  <td>{line.service}</td>
                  <td className="num">{money(line.amount)}</td>
                </tr>
              ))}
              <tr className="highlight">
                <td colSpan={3}>
                  <strong>Saqiya 72 total (incl. VAT as billed)</strong>
                </td>
                <td className="num">{money(current)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 style={{ margin: "16px 0 8px", fontSize: "0.95rem" }}>What Saqiya 72 has today</h4>
        <div className="feature-grid">
          <div className="feature">
            <strong>3 direct numbers</strong>
            02-5515665 · 02-5511781 · 02-5511818
          </div>
          <div className="feature">
            <strong>Business in a Box</strong>
            Bundled on 02-5511818 — telephony + related services (AED 1,627.50)
          </div>
          <div className="feature">
            <strong>2 standalone landlines</strong>
            Delivery post + reception sales lines billed separately
          </div>
          <div className="feature">
            <strong>Email (domain-wide)</strong>
            alsaqiauae.ae — 13 mailboxes used / 20 allocated · migratable with same IDs
          </div>
        </div>
        <p style={{ fontSize: "0.85rem", marginTop: 10 }}>
          Note: Separate Internet &amp; Data account <strong style={{ color: "var(--ink)" }}>943424532101</strong> (AED 761.25)
          appears on the full bill but is not counted in the AED 1,926.55 Saqiya 72 telephony / BIAB total used for this comparison.
          Saqiya 20 lines (02-5553157, 02-5512554, 02-5512564) stay out of scope.
        </p>
      </div>

      <div className="panel">
        <h3>Migration rules — important</h3>
        <div className="compare-cols">
          <div className="compare-col" style={{ borderColor: "rgba(194, 59, 59, 0.35)", background: "var(--rose-soft)" }}>
            <h4>Phone numbers — cannot migrate</h4>
            <ul>
              <li><strong>No number porting / migration</strong> on this change</li>
              <li>Current DIDs (02-5515665, 02-5511781, 02-5511818) stay on the old plan until cancelled — they do <strong>not</strong> move to Cloud Talk</li>
              <li>New plan issues <strong>new</strong> landline numbers (3 or 4 depending on option)</li>
              <li>Update stationery, Google/maps, WhatsApp Business, suppliers, and customer contacts with the new numbers</li>
            </ul>
          </div>
          <div className="compare-col winner">
            <h4>Emails — migratable (same IDs)</h4>
            <ul>
              <li>Mailbox addresses on <strong>alsaqiauae.ae</strong> can move with the <strong>same email IDs</strong></li>
              <li>Users keep the same login addresses (e.g. name@alsaqiauae.ae)</li>
              <li>Still only <strong>4 licenses included</strong> — keep paying AED 6.00 for each mailbox beyond 4, or reduce mailbox count</li>
            </ul>
          </div>
        </div>
        <div className="decision" style={{ marginTop: 12, background: "var(--amber-soft)", borderColor: "rgba(184, 106, 20, 0.3)" }}>
          <strong style={{ color: "var(--amber)" }}>Trade licence requirement:</strong> This offer cannot be taken on the
          same company licence as the existing account — a <strong>new trade licence must be provided</strong> to sign up
          for the plan (applies to both the 3-number and 4-landline options).
        </div>
      </div>

      <div className="panel">
        <h3>New plan options — 3 numbers vs 4 landlines</h3>
        <p>
          Saqiya 72 uses <strong style={{ color: "var(--ink)" }}>3 DIDs today</strong>.
          Choose 3 or 4 <em>new</em> numbers on Cloud Talk — existing numbers are not carried over.
        </p>
        <div className="compare-cols">
          <div className="compare-col winner">
            <h4>Option A · 3 new numbers</h4>
            <div className="price">AED {money(opt3Excl)} <span style={{ fontSize: "0.85rem", fontWeight: 500 }}>excl. VAT</span></div>
            <ul>
              <li>Plan AED {money(opt3Base)} + AED {money(opt3Add)} = <strong>AED {money(opt3Excl)}</strong> excl. tax</li>
              <li>With 5% VAT: <strong>AED {money(opt3Regular)}</strong> / month</li>
              <li>Promo @ 25% off: ~AED {money(opt3Promo)} incl. VAT</li>
              <li>Same count as today (3 lines) — new numbers, not the old DIDs</li>
              <li>Same features as Option B: Cloud Talk, fiber, licenses, devices, domain.ae</li>
            </ul>
          </div>
          <div className="compare-col">
            <h4>Option B · 4 new landlines</h4>
            <div className="price">AED {money(opt4Excl)} <span style={{ fontSize: "0.85rem", fontWeight: 500 }}>excl. VAT</span></div>
            <ul>
              <li>Quoted Kiosk / Cloud Talk package</li>
              <li>With 5% VAT: <strong>AED {money(opt4Regular)}</strong> / month</li>
              <li>Promo @ 25% off: AED {money(opt4Promo)} incl. VAT</li>
              <li>4 new landlines · same inclusions as Option A + one extra line</li>
              <li>400 Mbps · 4 MS licenses · Cloud Talk · 2 devices · domain.ae</li>
            </ul>
          </div>
        </div>
        <div className="decision" style={{ marginTop: 12 }}>
          <strong>Recommendation for Saqiya 72:</strong> Option A (3 new numbers) matches today’s line count
          (AED {money(opt3Excl)} excl. VAT / AED {money(opt3Regular)} incl. VAT) and still saves vs current AED {money(current)}.
          Both options include the <strong>same package features</strong> (fiber, Cloud Talk, MS licenses, devices, domain.ae) — difference is 3 vs 4 new landlines only.
          Plan communications for the number change — old DIDs will not transfer.
        </div>
      </div>

      <div className="panel">
        <h3>Current vs new options — Saqiya 72</h3>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Item</th>
                <th>Current (Saqiya 72)</th>
                <th>Option A · 3 numbers</th>
                <th>Option B · 4 landlines</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Monthly excl. VAT</strong></td>
                <td className="num">— (billed incl. VAT)</td>
                <td className="num">{money(opt3Base)} + {money(opt3Add)} = {money(opt3Excl)}</td>
                <td className="num">{money(opt4Excl)}</td>
              </tr>
              <tr>
                <td><strong>Monthly incl. VAT</strong></td>
                <td className="num">{money(current)}</td>
                <td className="num">{money(opt3Regular)}</td>
                <td className="num">{money(opt4Regular)}</td>
              </tr>
              <tr>
                <td><strong>Promo month (incl. VAT)</strong></td>
                <td className="num">—</td>
                <td className="num">~{money(opt3Promo)}</td>
                <td className="num">{money(opt4Promo)}</td>
              </tr>
              <tr>
                <td><strong>Saving vs current (regular)</strong></td>
                <td className="num">—</td>
                <td className="num save">{money(current - opt3Regular)}</td>
                <td className="num save">{money(current - opt4Regular)}</td>
              </tr>
              <tr>
                <td><strong>Phone numbers</strong></td>
                <td>3 DIDs today<br />02-5515665<br />02-5511781<br />02-5511818</td>
                <td>3 <strong>new</strong> numbers<br /><span style={{ color: "var(--rose)" }}>Old DIDs not migrated</span></td>
                <td>4 <strong>new</strong> landlines<br /><span style={{ color: "var(--rose)" }}>Old DIDs not migrated</span></td>
              </tr>
              <tr>
                <td><strong>Number porting</strong></td>
                <td>—</td>
                <td colSpan={2} style={{ color: "var(--rose)" }}>
                  <strong>Not available</strong> — cannot keep / migrate current phone numbers onto the new plan
                </td>
              </tr>
              <tr>
                <td><strong>Trade licence</strong></td>
                <td>Existing company licence</td>
                <td colSpan={2} style={{ color: "var(--amber)" }}>
                  <strong>New licence required</strong> — offer not available on the same company licence (both options)
                </td>
              </tr>
              <tr>
                <td><strong>Telephony</strong></td>
                <td>Legacy landlines + Business in a Box</td>
                <td colSpan={2}>Cloud Talk / Cloud PBX — same on both options</td>
              </tr>
              <tr>
                <td><strong>Internet</strong></td>
                <td>BIAB / separate data on bill</td>
                <td colSpan={2}>400 Mbps fiber included — same on both options</td>
              </tr>
              <tr>
                <td><strong>Domain</strong></td>
                <td>—</td>
                <td colSpan={2}><strong>domain.ae included</strong> — same on both options</td>
              </tr>
              <tr>
                <td><strong>Microsoft / mailboxes</strong></td>
                <td>13 in use (org-wide)</td>
                <td colSpan={2}>
                  Migratable with the <strong>same email IDs</strong> on alsaqiauae.ae.
                  4 licenses included · extras AED 6.00 each (AED {money(extraCost)}/mo if keep 13) — same on both options
                </td>
              </tr>
              <tr className="highlight">
                <td><strong>Best fit</strong></td>
                <td colSpan={3}>
                  Option A if you only need 3 new lines (same count as today).
                  Option B if you want 4 new lines.
                  Features (fiber, Cloud Talk, licenses, devices, domain.ae) are the same — only landline count and price differ.
                  Budget for republishing new phone numbers; emails keep the same addresses.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <h3>What the new plan includes</h3>
        <p style={{ fontSize: "0.9rem" }}>
          Same feature set for <strong style={{ color: "var(--ink)" }}>both</strong> Option A (3 numbers · AED {money(opt3Excl)} excl. VAT)
          and Option B (4 landlines · AED {money(opt4Excl)} excl. VAT). Only the landline count and monthly price differ.
        </p>
        <div className="feature-grid">
          <div className="feature"><strong>400 Mbps</strong>Fiber internet</div>
          <a className="feature feature-link" href="/cloud-pbx.html">
            <strong>3 or 4 Landlines</strong>
            Option A: 3 numbers · Option B: 4 landlines
            <span className="feature-cta">Open Cloud PBX guide →</span>
          </a>
          <div className="feature"><strong>4 MS Licenses</strong>Mailboxes in plan</div>
          <a className="feature feature-link" href="/cloudtalk-mobile.html">
            <strong>Cloud Talk</strong>
            Modern IP phone system
            <span className="feature-cta">Open CloudTalk mobile guide →</span>
          </a>
          <div className="feature"><strong>2 Free Devices</strong>Mobile / tablet / signage / AP</div>
          <div className="feature"><strong>domain.ae</strong>Included on both options</div>
          <div className="feature"><strong>25% Off</strong>First 6 months</div>
        </div>
      </div>

      <div className="panel">
        <h3>Email / Microsoft license gap</h3>
        <p>
          Admin panel for <strong style={{ color: "var(--ink)" }}>alsaqiauae.ae</strong> shows{" "}
          <strong style={{ color: "var(--ink)" }}>13 mailboxes in use</strong> (20 allocated). New plan covers only 4.
          Mailboxes <strong style={{ color: "var(--ink)" }}>can migrate with the same email IDs</strong> — only the license count / billing changes.
        </p>
        <div className="kv-grid">
          <div className="kv"><span>Emails in use</span><strong>{emails}</strong></div>
          <div className="kv"><span>Included</span><strong>{included}</strong></div>
          <div className="kv"><span>Extra mailboxes</span><strong>{extra}</strong></div>
          <div className="kv"><span>Extra monthly</span><strong>AED {money(extraCost)}</strong></div>
          <div className="kv"><span>3-num + extras (VAT)</span><strong>AED {money(opt3Regular + extraCost)}</strong></div>
          <div className="kv"><span>4-line + extras (VAT)</span><strong>AED {money(opt4Regular + extraCost)}</strong></div>
        </div>
        <div className="decision" style={{ marginTop: 12 }}>
          <strong>Email migration:</strong> Keep the same addresses (same IDs) on alsaqiauae.ae.
          Unlike phone numbers, mailboxes do not need new identities — plan only for the 4-license cap and AED 6 extras.
        </div>
      </div>

      <div className="panel">
        <h3>Savings vs current Saqiya 72</h3>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Scenario</th>
                <th>Current</th>
                <th>Option A · 3 numbers</th>
                <th>Saving A</th>
                <th>Option B · 4 landlines</th>
                <th>Saving B</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Regular month (incl. VAT)</td>
                <td className="num">{money(current)}</td>
                <td className="num">{money(opt3Regular)}</td>
                <td className="num save">{money(current - opt3Regular)}</td>
                <td className="num">{money(opt4Regular)}</td>
                <td className="num save">{money(current - opt4Regular)}</td>
              </tr>
              <tr>
                <td>Promo month (~25% off)</td>
                <td className="num">{money(current)}</td>
                <td className="num">{money(opt3Promo)}</td>
                <td className="num save">{money(current - opt3Promo)}</td>
                <td className="num">{money(opt4Promo)}</td>
                <td className="num save">{money(current - opt4Promo)}</td>
              </tr>
              <tr className="highlight">
                <td>Excl. VAT (quoted)</td>
                <td className="num">—</td>
                <td className="num">{money(opt3Excl)}</td>
                <td className="num">1,245 + 110</td>
                <td className="num">{money(opt4Excl)}</td>
                <td className="num">Quoted package</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p style={{ fontSize: "0.85rem" }}>
          Option A figures: AED {money(opt3Base)} + AED {money(opt3Add)} = AED {money(opt3Excl)} without tax;
          VAT line uses × 1.05. Promo for Option A uses the same 25% rule as Option B.
          Extra mailbox fees (AED {money(extraCost)}/mo) are additive on both options. Year-1 promo calendar (free months 2 &amp; 4, etc.) apply as per the written quote.
          Package features (including domain.ae) are the same on both options.
        </p>
      </div>

      <Timeline updates={updates} />
    </>
  );
}

function Router({ topic, updates }: { topic: Topic; updates: MeetingUpdate[] }) {
  return (
    <>
      <div className="panel">
        <div className="topic-card-head">
          <h3>{topic.icon} {topic.title}</h3>
          <Badge status={topic.status} label={topic.statusLabel} />
        </div>
        <p>{topic.summary}</p>
      </div>

      <div className="panel">
        <h3>Router / VPN quotes</h3>
        <div className="compare-cols">
          <div className="compare-col">
            <h4>Abu Alsudais — Q28363</h4>
            <div className="price">AED 7,140.00</div>
            <ul>
              <li>Wi-Fi 6 AP network + 1KM PtP link</li>
              <li>PoE switch + rack (incl. VAT)</li>
              <li>Client bears TRA radio licensing</li>
            </ul>
          </div>
          <div className="compare-col winner">
            <h4>Unity Technologies — UT-17371</h4>
            <div className="price">AED 6,352.50</div>
            <ul>
              <li>DrayTek site-to-site VPN</li>
              <li>Vigor3910 HQ + Vigor2927AX Branch</li>
              <li>Remote SSL / SmartVPN (incl. VAT)</li>
            </ul>
          </div>
        </div>
        <div className="decision">
          <strong>Vendor analysis:</strong> Unity’s DrayTek was the better vendor quote (true VPN, lower price).
        </div>
      </div>

      <div className="panel">
        <h3>Final decision — in-house</h3>
        <div className="feature-grid">
          <div className="feature">
            <strong>Option A</strong>
            Linksys Velop WRT Pro 7 (LN6001)<br />OpenWrt · LuCI · Wi-Fi 7
          </div>
          <div className="feature">
            <strong>Option B</strong>
            Ruijie EG105G-P-V3<br />Configure in-house
          </div>
        </div>
        <div className="decision">
          <strong>Status:</strong> Proceed with either unit and configure ourselves — not vendor install.
        </div>
      </div>

      <Timeline updates={updates} />
    </>
  );
}

function Server({ topic, updates }: { topic: Topic; updates: MeetingUpdate[] }) {
  return (
    <>
      <div className="panel">
        <div className="topic-card-head">
          <h3>{topic.icon} {topic.title}</h3>
          <Badge status={topic.status} label={topic.statusLabel} />
        </div>
        <p>{topic.summary}</p>
      </div>

      <div className="panel">
        <h3>Server quotes on file</h3>
        <div className="compare-cols">
          <div className="compare-col">
            <h4>Abu Alsudais — Q28370</h4>
            <div className="price">AED 36,560.00</div>
            <ul>
              <li>Dell PowerEdge R450 rack</li>
              <li>Windows Server 2025</li>
              <li>Fortinet 40F VPN appliance</li>
            </ul>
          </div>
          <div className="compare-col">
            <h4>Unity Technologies — UT-17372</h4>
            <div className="price">AED 35,988.75</div>
            <ul>
              <li>Dell PowerEdge T550 tower</li>
              <li>OS / AD install + UPS + 15U cabinet</li>
              <li>Incl. VAT</li>
            </ul>
          </div>
        </div>
        <div className="decision">
          <strong>Decision:</strong> Keep on file — communicate choice after router upgrade.
        </div>
      </div>

      <Timeline updates={updates} />
    </>
  );
}

function Erp({
  topic,
  updates,
}: {
  topic: Topic;
  updates: MeetingUpdate[];
}) {
  return (
    <>
      <div className="panel">
        <div className="topic-card-head">
          <h3>{topic.icon} {topic.title}</h3>
          <Badge status={topic.status} label={topic.statusLabel} />
        </div>
        <p>{topic.summary}</p>
      </div>

      <div className="panel">
        <h3>Where we are now</h3>
        <div className="kv-grid">
          <div className="kv"><span>Requirements</span><strong>145+</strong></div>
          <div className="kv"><span>Modules</span><strong>16+</strong></div>
          <div className="kv"><span>Business lines</span><strong>4</strong></div>
          <div className="kv"><span>Our ERP</span><strong>32 ✅ · 60 ⚠️ · 55 ❌</strong></div>
        </div>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr><th>System</th><th>Full</th><th>Partial</th><th>Missing</th></tr>
            </thead>
            <tbody>
              <tr><td>Odoo Community 19</td><td className="num">56</td><td className="num">64</td><td className="num">27</td></tr>
              <tr><td>ERPNext v16</td><td className="num">83</td><td className="num">56</td><td className="num">8</td></tr>
              <tr className="highlight"><td>Our ERP</td><td className="num">32</td><td className="num">60</td><td className="num">55</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <h3>Vendor one-time quotes (AED)</h3>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr><th>Vendor</th><th>Total</th><th>Timeline</th></tr>
            </thead>
            <tbody>
              <tr><td>ERPNext</td><td className="num">158,500</td><td>~12–21 weeks</td></tr>
              <tr><td>Focus X / CentraHub</td><td className="num">308,000</td><td>~3 months</td></tr>
              <tr><td>Odoo</td><td className="num">373,500</td><td>16–18 weeks</td></tr>
            </tbody>
          </table>
        </div>
        <div className="decision" style={{ marginTop: 12 }}>
          <strong>Meeting outcome:</strong> Compare Odoo vs ERPNext vs our build; keep in-house ERP moving with Cursor while vendor quotes stay as reference.
        </div>
      </div>

      <Timeline updates={updates} />
    </>
  );
}

function Firewall({ topic, updates }: { topic: Topic; updates: MeetingUpdate[] }) {
  return (
    <>
      <div className="panel">
        <h3>Technical issues board</h3>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr><th>Issue</th><th>Workaround</th><th>Status</th></tr>
            </thead>
            <tbody>
              <tr>
                <td>WhatsApp files blocked (Sharaf + Saqiya 20)</td>
                <td>Browser email works; PDF compressor</td>
                <td><Badge status="blocked" label="Open" /></td>
              </tr>
              <tr>
                <td>13 mailboxes vs 4 licenses</td>
                <td>Budget AED 54/mo for 9 extras</td>
                <td><Badge status="review" label="Review" /></td>
              </tr>
              <tr>
                <td>Aged router</td>
                <td>Linksys LN6001 or Ruijie — in-house</td>
                <td><Badge status="done" label="Decided" /></td>
              </tr>
              <tr>
                <td>Server procurement</td>
                <td>Quotes on file — after router</td>
                <td><Badge status="hold" label="Hold" /></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <div className="topic-card-head">
          <h3>{topic.icon} {topic.title}</h3>
          <Badge status={topic.status} label={topic.statusLabel} />
        </div>
        <p>{topic.summary}</p>
        <p>Discussed with <strong style={{ color: "var(--ink)" }}>Mr. Abdulla</strong> and <strong style={{ color: "var(--ink)" }}>Mohammed</strong>.</p>
      </div>

      <div className="panel">
        <h3>Issue faced</h3>
        <div className="issue-box">
          <h4>1. Firewall blocking downloads</h4>
          <p>WhatsApp and email file downloads blocked on Sharafudheen’s PC. Reported with Mohammed.</p>
        </div>
        <div className="issue-box">
          <h4>2. Same on Saqiya 20</h4>
          <p>Confirmed company-side firewall policy, not a single-PC problem.</p>
        </div>
        <div className="issue-box">
          <h4>3. Still open</h4>
          <p>WhatsApp send/download still fails — including browser WhatsApp.</p>
        </div>
      </div>

      <div className="panel">
        <h3>Solutions tried</h3>
        <div className="issue-box solution">
          <h4>Browser email — working</h4>
          <p>Email attachments work via browser login.</p>
        </div>
        <div className="issue-box solution">
          <h4>PDF compressor — partial relief</h4>
          <p>Custom compressor on Sharaf’s PC for large PDFs before sharing.</p>
        </div>
        <div className="issue-box partial">
          <h4>WhatsApp — still blocked</h4>
          <p>Needs firewall exception with Mohammed; retest Sharaf + Saqiya 20 after.</p>
        </div>
      </div>

      <Timeline updates={updates} />
    </>
  );
}
