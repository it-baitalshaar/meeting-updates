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

function EditedBy({ topic }: { topic: Topic }) {
  if (!topic.updatedBy?.trim()) return null;
  let when = "";
  if (topic.updatedAt) {
    try {
      when = ` · ${new Date(topic.updatedAt).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })}`;
    } catch {
      when = ` · ${topic.updatedAt}`;
    }
  }
  return (
    <p className="edited-by">
      Edited by {topic.updatedBy}
      {when}
    </p>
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
  if (topicId === "saqiya-20") return <Saqiya20 topic={topic} updates={updates} />;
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
        <EditedBy topic={topic} />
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

function Saqiya20({
  topic,
  updates,
}: {
  topic: Topic;
  updates: MeetingUpdate[];
}) {
  /* Current Saqiya 20 from Etisalat bill */
  const lines = [
    {
      number: "02-5553157",
      raw: "025553157",
      label: "Office — first floor",
      amount: 99.75,
    },
    {
      number: "02-5512554",
      raw: "025512554",
      label: "Reception sales",
      amount: 204.75,
    },
    {
      number: "02-5512564",
      raw: "025512564",
      label: "Reception sales",
      amount: 111.09,
    },
  ];
  const landlineTotal = 415.59;
  const internet = 761.25; // ~AED 760 on bill account 943424532101
  const currentTotal = landlineTotal + internet; // 1,176.84

  /* Option 1 — Du Business Starter (Telbiz flyer) */
  const duPromoExcl = 279;
  const duRegularExcl = 399;
  const duPromoVat = Math.round(duPromoExcl * 1.05 * 100) / 100; // 292.95
  const duRegularVat = Math.round(duRegularExcl * 1.05 * 100) / 100; // 418.95

  /* Option 1b — Du Starter Ultra (2 landlines, 5G up to 200 Mbps) */
  const ultra24 = 499; // 24-month contract (was 799)
  const ultra24Promo = 299; // 40% off first 3 months
  const ultra12 = 549; // 12-month contract (was 899)
  const ultra12Promo = 329;
  const ultra24Vat = Math.round(ultra24 * 1.05 * 100) / 100; // 523.95
  const ultra24PromoVat = Math.round(ultra24Promo * 1.05 * 100) / 100; // 313.95

  /* Option 2 — Etisalat: 840 + 110 per extra landline (assume base includes 1 line) */
  const etiBase = 840;
  const etiExtraEach = 110;
  const etiLineCount = 3;
  const etiExtras = Math.max(0, etiLineCount - 1); // 2 extras if 1 included
  const etiExcl = etiBase + etiExtras * etiExtraEach; // 1,060
  const etiVat = Math.round(etiExcl * 1.05 * 100) / 100; // 1,113.00
  const etiAllExtraExcl = etiBase + etiLineCount * etiExtraEach; // 1,170 if every line is +110

  return (
    <>
      <div className="panel">
        <div className="topic-card-head">
          <h3>{topic.icon} {topic.title}</h3>
          <Badge status={topic.status} label={topic.statusLabel} />
        </div>
        <p>{topic.summary}</p>
        <div className="kv-grid">
          <div className="kv"><span>Current total (est.)</span><strong>AED {money(currentTotal)}</strong></div>
          <div className="kv"><span>Du Starter excl. VAT</span><strong>AED {money(duPromoExcl)}</strong></div>
          <div className="kv"><span>Du Ultra 24-mo excl.</span><strong>AED {money(ultra24)}</strong></div>
          <div className="kv"><span>Etisalat 3-line excl.</span><strong>AED {money(etiExcl)}</strong></div>
        </div>
      </div>

      <div className="panel">
        <h3>Current plan — Saqiya 20 only</h3>
        <p>
          From the current Etisalat bill (green / Saqiya 20 lines). Internet account billed at ~AED 760
          (<strong style={{ color: "var(--ink)" }}> (AED {money(internet)})</strong>.
        </p>
        <div className="kv-grid">
          <div className="kv"><span>Phone numbers</span><strong>3 DIDs</strong></div>
          <div className="kv"><span>Landlines total</span><strong>AED {money(landlineTotal)}</strong></div>
          <div className="kv"><span>Internet &amp; data</span><strong>AED {money(internet)}</strong></div>
          <div className="kv"><span>Combined monthly</span><strong>AED {money(currentTotal)}</strong></div>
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
              {lines.map((line) => (
                <tr key={line.raw}>
                  <td>
                    <strong style={{ color: "var(--ink)" }}>{line.number}</strong>
                    <div style={{ fontSize: "0.75rem", color: "var(--muted)" }}>{line.raw}</div>
                  </td>
                  <td>{line.label}</td>
                  <td>Landline</td>
                  <td className="num">{money(line.amount)}</td>
                </tr>
              ))}
              <tr>
                <td>
                  <strong style={{ color: "var(--ink)" }}>943424532101</strong>
                </td>
                <td>Internet &amp; data (site circuit)</td>
                <td>Internet</td>
                <td className="num">{money(internet)}</td>
              </tr>
              <tr className="highlight">
                <td colSpan={3}>
                  <strong>Saqiya 20 total (landlines + internet, as billed)</strong>
                </td>
                <td className="num">{money(currentTotal)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 style={{ margin: "16px 0 8px", fontSize: "0.95rem" }}>What Saqiya 20 has today</h4>
        <div className="feature-grid">
          <div className="feature">
            <strong>3 direct numbers</strong>
            02-5553157 · 02-5512554 · 02-5512564
          </div>
          <div className="feature">
            <strong>Etisalat internet ~AED 760</strong>
            Account 943424532101 — AED {money(internet)} / month
          </div>
          <div className="feature">
            <strong>Provider</strong>
            Etisalat (e&amp;) — landlines + internet on current bill
          </div>
          <div className="feature">
            <strong>Out of scope here</strong>
            Saqiya 72 lines are tracked under Etisalat Migration
          </div>
        </div>
      </div>

      <div className="panel">
        <h3>Suggested options</h3>
        <div className="compare-cols">
          <div className="compare-col">
            <h4>Option 1 · Du Business Starter</h4>
            <div className="price">
              AED {money(duPromoExcl)}{" "}
              <span style={{ fontSize: "0.85rem", fontWeight: 500, textDecoration: "line-through", opacity: 0.55 }}>
                {money(duRegularExcl)}
              </span>
              <span style={{ fontSize: "0.85rem", fontWeight: 500 }}> excl. VAT</span>
            </div>
            <ul>
              <li>30% off for 6 months → AED {money(duPromoExcl)} (+5% VAT = AED {money(duPromoVat)})</li>
              <li>Regular after promo: AED {money(duRegularExcl)} excl. / AED {money(duRegularVat)} incl. VAT</li>
              <li>Unlimited 5G internet · speed 70–80 Mbps</li>
              <li>Unlimited landline calls · 250 national minutes</li>
              <li><strong>1 business landline number</strong> on the flyer</li>
              <li>Complimentary domain.ae + e-commerce starter kit</li>
              <li>
                <strong>Porting from Etisalat (~AED 760): 3 months free</strong> on the Du bill
              </li>
              <li><strong>Numbers are portable</strong> — Saqiya 20 DIDs can move to Du</li>
              <li>Via Telbiz · 971 4 542 2026 · telesales08@telbiz.ae</li>
            </ul>
            <div className="decision" style={{ marginTop: 10, background: "var(--amber-soft)", borderColor: "rgba(184, 106, 20, 0.3)" }}>
              <strong style={{ color: "var(--amber)" }}>Line-count gap:</strong> Starter includes only{" "}
              <strong>1 landline</strong> vs <strong>3 numbers</strong> today. Porting is confirmed possible —
              still confirm pricing for the 2nd/3rd ported lines, contract term, and what “3 months free” covers.
            </div>
          </div>
          <div className="compare-col winner">
            <h4>Option 1b · Du Starter Ultra</h4>
            <div className="price">
              AED {money(ultra24)}{" "}
              <span style={{ fontSize: "0.85rem", fontWeight: 500, textDecoration: "line-through", opacity: 0.55 }}>
                799
              </span>
              <span style={{ fontSize: "0.85rem", fontWeight: 500 }}> 24-month</span>
            </div>
            <ul>
              <li>24-month: AED {money(ultra24)}/mo (was 799) · first 3 months AED {money(ultra24Promo)} (40% off)</li>
              <li>12-month: AED {money(ultra12)}/mo (was 899) · first 3 months AED {money(ultra12Promo)}</li>
              <li>5G unlimited internet · speed up to <strong>200 Mbps</strong> + 5G router</li>
              <li><strong>2 landlines</strong> (desk phone + 250 mins) — closer to today’s 3</li>
              <li>.ae domain + <strong>5× M365 licenses</strong> + 5× antivirus license</li>
              <li><strong>Numbers portable</strong> · 3 months free on porting from Etisalat (confirm applies to Ultra)</li>
            </ul>
          </div>
          <div className="compare-col">
            <h4>Option 2 · Etisalat (840 + extras)</h4>
            <div className="price">
              AED {money(etiExcl)}{" "}
              <span style={{ fontSize: "0.85rem", fontWeight: 500 }}>excl. VAT</span>
            </div>
            <ul>
              <li>Base AED {money(etiBase)} + AED {money(etiExtraEach)} per <strong>extra</strong> landline</li>
              <li>
                For 3 lines (1 in base + 2 extras): {money(etiBase)} + 2×{money(etiExtraEach)} ={" "}
                <strong>AED {money(etiExcl)}</strong> excl. tax
              </li>
              <li>With 5% VAT: <strong>AED {money(etiVat)}</strong> / month</li>
              <li>If every line is charged as extra: AED {money(etiAllExtraExcl)} excl. (confirm with e&amp;)</li>
              <li>Stays on Etisalat — useful if keeping e&amp; for Saqiya 72 / shared services</li>
            </ul>
          </div>
        </div>
        <div className="decision" style={{ marginTop: 12 }}>
          <strong>Porting (Du):</strong> Saqiya 20 <strong>numbers are portable</strong> to Du, and porting the current
          Etisalat service (~AED 760) earns <strong>3 months free</strong> on the Du bill — then promo / regular rates apply.
          Ultra’s 2 landlines cover two of the three DIDs; confirm cost to port/keep the third number.
        </div>
      </div>

      <div className="panel">
        <h3>Current vs options — Saqiya 20</h3>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Item</th>
                <th>Current (Etisalat)</th>
                <th>Option 1 · Du Starter</th>
                <th>Option 1b · Du Ultra</th>
                <th>Option 2 · Etisalat 840</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Monthly excl. VAT</strong></td>
                <td className="num">— (billed incl. VAT)</td>
                <td className="num">Promo {money(duPromoExcl)} · Reg {money(duRegularExcl)}</td>
                <td className="num">24-mo {money(ultra24)} · 12-mo {money(ultra12)}</td>
                <td className="num">{money(etiBase)} + {etiExtras}×{money(etiExtraEach)} = {money(etiExcl)}</td>
              </tr>
              <tr>
                <td><strong>Monthly incl. VAT</strong></td>
                <td className="num">{money(currentTotal)}</td>
                <td className="num">Promo {money(duPromoVat)} · Reg {money(duRegularVat)}</td>
                <td className="num">24-mo {money(ultra24Vat)}</td>
                <td className="num">{money(etiVat)}</td>
              </tr>
              <tr>
                <td><strong>vs current (regular)</strong></td>
                <td className="num">—</td>
                <td className="num save">{money(currentTotal - duRegularVat)}</td>
                <td className="num save">{money(currentTotal - ultra24Vat)}</td>
                <td className="num save">{money(currentTotal - etiVat)}</td>
              </tr>
              <tr>
                <td><strong>Number portability</strong></td>
                <td>—</td>
                <td colSpan={2} style={{ color: "var(--ok)" }}>
                  <strong>Confirmed portable</strong> — Saqiya 20 numbers can move to Du
                </td>
                <td>Numbers stay on Etisalat</td>
              </tr>
              <tr>
                <td><strong>Porting incentive</strong></td>
                <td>—</td>
                <td colSpan={2}>
                  <strong>3 months free</strong> if porting from Etisalat (~AED 760 internet)
                </td>
                <td>Stay on Etisalat — no Du port offer</td>
              </tr>
              <tr>
                <td><strong>Phone numbers</strong></td>
                <td>
                  3 DIDs<br />
                  02-5553157<br />
                  02-5512554<br />
                  02-5512564
                </td>
                <td>
                  <strong>1</strong> landline in plan
                  <div style={{ color: "var(--amber)", fontSize: "0.8rem", marginTop: 4 }}>
                    2 more lines — pricing TBC
                  </div>
                </td>
                <td>
                  <strong>2</strong> landlines in plan
                  <div style={{ color: "var(--amber)", fontSize: "0.8rem", marginTop: 4 }}>
                    3rd line — pricing TBC
                  </div>
                </td>
                <td>3 landlines at AED {money(etiExcl)} excl. (base + 2 extras)</td>
              </tr>
              <tr>
                <td><strong>Internet</strong></td>
                <td>Etisalat · AED {money(internet)}</td>
                <td>Unlimited 5G · 70–80 Mbps</td>
                <td>Unlimited 5G · up to 200 Mbps + 5G router</td>
                <td>Confirm speed / type in AED {money(etiBase)} base</td>
              </tr>
              <tr>
                <td><strong>Voice</strong></td>
                <td>3 billed landlines</td>
                <td>Unlimited landline calls · 250 national mins</td>
                <td>2 landlines · desk phone + 250 mins</td>
                <td>Per landline on Etisalat package</td>
              </tr>
              <tr>
                <td><strong>Extras</strong></td>
                <td>—</td>
                <td>domain.ae + e-commerce starter kit</td>
                <td>.ae domain · 5× M365 licenses · 5× antivirus</td>
                <td>Confirm domain / devices with e&amp;</td>
              </tr>
              <tr>
                <td><strong>Partner</strong></td>
                <td>Etisalat</td>
                <td colSpan={2}>du · via Telbiz Communication</td>
                <td>Etisalat (e&amp;)</td>
              </tr>
              <tr className="highlight">
                <td><strong>Open points</strong></td>
                <td colSpan={4}>
                  Du (portability confirmed): cost for extra lines beyond plan allowance, SLA, contract term (12 vs 24 months on Ultra), and exact 3-month-free terms.
                  Etisalat 840: confirm whether base includes 1 landline (assumed) or all lines are +AED 110; confirm internet speed in base.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <h3>What the Du plans include (from flyers)</h3>
        <p style={{ fontSize: "0.9rem" }}>
          Source: du Business Starter + Starter Ultra flyers via Telbiz Communication.
          Contact: 971 4 542 2026 · telesales08@telbiz.ae. Numbers are portable; get remaining details in writing before deciding.
        </p>
        <h4 style={{ margin: "12px 0 8px", fontSize: "0.95rem" }}>Starter — AED 279 promo / 399 regular</h4>
        <div className="feature-grid">
          <div className="feature"><strong>Unlimited 5G</strong>70–80 Mbps</div>
          <div className="feature"><strong>Unlimited landline calls</strong>On the plan number</div>
          <div className="feature"><strong>250 national mins</strong>Mobile / national</div>
          <div className="feature"><strong>1 landline</strong>Business number</div>
          <div className="feature"><strong>domain.ae</strong>Complimentary + e-commerce kit</div>
          <div className="feature"><strong>30% off · 6 months</strong>AED 279 vs AED 399</div>
        </div>
        <h4 style={{ margin: "16px 0 8px", fontSize: "0.95rem" }}>Starter Ultra — AED 499 (24-mo) / 549 (12-mo)</h4>
        <div className="feature-grid">
          <div className="feature"><strong>Unlimited 5G</strong>Speed up to 200 Mbps</div>
          <div className="feature"><strong>5G Router</strong>Included</div>
          <div className="feature"><strong>2 Landlines</strong>Desk phone + 250 mins</div>
          <div className="feature"><strong>.ae Domain</strong>+ 5× M365 licenses</div>
          <div className="feature"><strong>5× Antivirus</strong>Licenses included</div>
          <div className="feature"><strong>40% off · 3 months</strong>Pay 299 (24-mo) / 329 (12-mo)</div>
        </div>
        <div className="feature-grid" style={{ marginTop: 10 }}>
          <div className="feature"><strong>Numbers portable</strong>Saqiya 20 DIDs can move to Du</div>
          <div className="feature"><strong>3 months free</strong>If porting from Etisalat (~AED 760)</div>
        </div>
      </div>

      <div className="panel">
        <h3>Savings snapshot (indicative)</h3>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Scenario</th>
                <th>Current</th>
                <th>Du Starter (reg)</th>
                <th>Du Ultra 24-mo</th>
                <th>Etisalat 840 (3 lines)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Month incl. VAT</td>
                <td className="num">{money(currentTotal)}</td>
                <td className="num">{money(duRegularVat)}</td>
                <td className="num">{money(ultra24Vat)}</td>
                <td className="num">{money(etiVat)}</td>
              </tr>
              <tr>
                <td>Saving vs current</td>
                <td className="num">—</td>
                <td className="num save">{money(currentTotal - duRegularVat)}</td>
                <td className="num save">{money(currentTotal - ultra24Vat)}</td>
                <td className="num save">{money(currentTotal - etiVat)}</td>
              </tr>
              <tr>
                <td>Promo month incl. VAT</td>
                <td className="num">—</td>
                <td className="num">{money(duPromoVat)} (6 mo)</td>
                <td className="num">{money(ultra24PromoVat)} (3 mo)</td>
                <td className="num">—</td>
              </tr>
              <tr className="highlight">
                <td>First 3 months (Du port)</td>
                <td className="num">{money(currentTotal)} × 3</td>
                <td colSpan={2} className="num save">
                  AED 0.00 (3 months free) — then promo/regular as contracted
                </td>
                <td className="num">{money(etiVat)} × 3</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p style={{ fontSize: "0.85rem" }}>
          Du savings assume the plan replaces <em>both</em> internet (~AED 760) and voice for Saqiya 20.
          Numbers are portable to Du; Starter covers 1 line and Ultra covers 2 — add the confirmed cost for the remaining
          number(s) once Telbiz replies. Confirm whether the 3-months-free port offer applies to Ultra as well.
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
