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

function Gallery({
  items,
  onOpen,
}: {
  items: { src: string; caption: string }[];
  onOpen: (src: string, alt: string) => void;
}) {
  return (
    <div className="gallery">
      {items.map((item) => (
        <figure key={item.src}>
          <img
            src={item.src}
            alt={item.caption}
            onClick={() => onOpen(item.src, item.caption)}
          />
          <figcaption>{item.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}

export function TopicDetails({
  topicId,
  topic,
  updates,
  onOpenImage,
}: {
  topicId: TopicId | "overview" | "firewall";
  topic?: Topic;
  updates: MeetingUpdate[];
  onOpenImage: (src: string, alt: string) => void;
}) {
  if (topicId === "etisalat" && topic) return <Etisalat topic={topic} updates={updates} onOpenImage={onOpenImage} />;
  if (topicId === "router" && topic) return <Router topic={topic} updates={updates} />;
  if (topicId === "server" && topic) return <Server topic={topic} updates={updates} />;
  if (topicId === "erp" && topic) return <Erp topic={topic} updates={updates} onOpenImage={onOpenImage} />;
  if (topicId === "firewall" && topic) return <Firewall topic={topic} updates={updates} />;
  return null;
}

function Etisalat({
  topic,
  updates,
  onOpenImage,
}: {
  topic: Topic;
  updates: MeetingUpdate[];
  onOpenImage: (src: string, alt: string) => void;
}) {
  const emails = 13;
  const included = 4;
  const extra = emails - included;
  const extraCost = extra * 6;
  const current = 1926.55;
  const promo = 1161.56;
  const regular = 1548.75;

  return (
    <>
      <div className="panel">
        <div className="topic-card-head">
          <h3>{topic.icon} {topic.title}</h3>
          <Badge status={topic.status} label={topic.statusLabel} />
        </div>
        <p>{topic.summary}</p>
        <div className="kv-grid">
          <div className="kv"><span>Base package</span><strong>AED {money(1475)}</strong></div>
          <div className="kv"><span>Promo monthly</span><strong>AED {money(promo)}</strong></div>
          <div className="kv"><span>Regular monthly</span><strong>AED {money(regular)}</strong></div>
          <div className="kv"><span>Current monthly</span><strong>AED {money(current)}</strong></div>
        </div>
      </div>

      <div className="panel">
        <h3>What the new plan includes</h3>
        <div className="feature-grid">
          <div className="feature"><strong>400 Mbps</strong>Fiber internet</div>
          <div className="feature"><strong>4 Landlines</strong>100 flexi mins each + devices</div>
          <div className="feature"><strong>4 MS Licenses</strong>Mailboxes in plan</div>
          <div className="feature"><strong>Cloud Talk</strong>Modern IP phone system</div>
          <div className="feature"><strong>2 Free Devices</strong>Mobile / tablet / signage / AP</div>
          <div className="feature"><strong>25% Off</strong>First 6 months</div>
        </div>
      </div>

      <div className="panel">
        <h3>Email / Microsoft license gap</h3>
        <p>
          Admin panel for <strong style={{ color: "var(--ink)" }}>alsaqiauae.ae</strong> shows{" "}
          <strong style={{ color: "var(--ink)" }}>13 mailboxes in use</strong>. New plan covers only 4.
        </p>
        <div className="kv-grid">
          <div className="kv"><span>Emails in use</span><strong>{emails}</strong></div>
          <div className="kv"><span>Included</span><strong>{included}</strong></div>
          <div className="kv"><span>Extra mailboxes</span><strong>{extra}</strong></div>
          <div className="kv"><span>Extra monthly</span><strong>AED {money(extraCost)}</strong></div>
          <div className="kv"><span>Promo + extras</span><strong>AED {money(promo + extraCost)}</strong></div>
          <div className="kv"><span>Regular + extras</span><strong>AED {money(regular + extraCost)}</strong></div>
        </div>
      </div>

      <div className="panel">
        <h3>Savings (base plan)</h3>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr><th>Scenario</th><th>Current</th><th>New</th><th>Saving</th></tr>
            </thead>
            <tbody>
              <tr>
                <td>Regular month</td>
                <td className="num">{money(current)}</td>
                <td className="num">{money(regular)}</td>
                <td className="num save">{money(377.8)}</td>
              </tr>
              <tr>
                <td>Promo month</td>
                <td className="num">{money(current)}</td>
                <td className="num">{money(promo)}</td>
                <td className="num save">{money(764.99)}</td>
              </tr>
              <tr className="highlight">
                <td>Year 1 total</td>
                <td className="num">23,118.60</td>
                <td className="num">15,940.80</td>
                <td className="num save">9,179.86</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p style={{ fontSize: "0.85rem" }}>
          Months 2 &amp; 4 fully discounted; months 1,3,5,6 at 25% off; months 7–12 regular. Extra mailbox fees are additive.
        </p>
      </div>

      <div className="panel">
        <h3>Reference screenshots</h3>
        <Gallery
          onOpen={onOpenImage}
          items={[
            { src: "/assets/etisalat-cloud-talk-plan.png", caption: "Cloud Talk plan — costs & Year-1 savings" },
            { src: "/assets/etisalat-extra-mailboxes.png", caption: "Extra mailboxes — AED 6.00 each" },
            { src: "/assets/etisalat-current-billing.png", caption: "Current landline / internet bill" },
            { src: "/assets/etisalat-email-admin.png", caption: "13 used / 20 allocated mailboxes" },
          ]}
        />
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
  onOpenImage,
}: {
  topic: Topic;
  updates: MeetingUpdate[];
  onOpenImage: (src: string, alt: string) => void;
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
        <Gallery
          onOpen={onOpenImage}
          items={[{ src: "/assets/erp-vendor-price-comparison.png", caption: "ERP vendor price comparison" }]}
        />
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
