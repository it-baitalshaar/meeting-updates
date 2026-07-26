import type { MeetingMeta, MeetingUpdate, Organization, Topic } from "./types";

export const MEETING_META: MeetingMeta = {
  company: "Meeting Updater",
  meetingTitle: "Technical Meeting Updates",
  lastMeetingDate: "2026-07-19",
  attendees: ["Aamir (IT)", "Mr. Abdulla", "Mohammed"],
};

export const SEED_ORGS: Organization[] = [
  {
    id: "al-saqiya",
    name: "Al Saqiya Trading",
    short: "Telecom · network · ERP · server · firewall",
    icon: "🏢",
    sortOrder: 1,
  },
  {
    id: "bait-al-shaar",
    name: "Bait Al Shaar",
    short: "Devices · handovers · IT ops",
    icon: "🏠",
    sortOrder: 2,
  },
];

export const SEED_TOPICS: Topic[] = [
  {
    id: "etisalat",
    orgId: "al-saqiya",
    title: "Etisalat Migration",
    short: "Cloud Talk plan · email license gap",
    status: "review",
    statusLabel: "Under Review",
    icon: "📡",
    sortOrder: 1,
    summary:
      "New Etisalat Cloud Talk plan at AED 1,475/month (excl. VAT): 400 Mbps fiber, 4 landlines, 4 Microsoft licenses, Cloud Talk, 2 free devices. Gap: 13 mailboxes in use — only 4 covered.",
    decision: "",
    decisionBy: "",
  },
  {
    id: "saqiya-20",
    orgId: "al-saqiya",
    title: "Saqiya 20 — Telecom Options",
    short: "Current Etisalat vs Du vs Etisalat 840",
    status: "review",
    statusLabel: "Under Review",
    icon: "📞",
    sortOrder: 2,
    summary:
      "Saqiya 20 connectivity review: current Etisalat internet ~AED 761 + 3 landlines (numbers are portable). Option 1 Du Starter AED 279 promo / Option 1b Du Starter Ultra AED 499 (24-mo, 2 landlines, 200 Mbps) — 3 months free if porting from Etisalat. Option 2 Etisalat AED 840 + AED 110 per extra landline.",
    decision: "",
    decisionBy: "",
  },
  {
    id: "router",
    orgId: "al-saqiya",
    title: "Router / Network",
    short: "In-house upgrade decision",
    status: "done",
    statusLabel: "Decision Made",
    icon: "🔀",
    sortOrder: 3,
    summary:
      "Vendor quotes compared. Final path: Linksys Velop WRT Pro 7 (LN6001) or Ruijie EG105G-P-V3 — configure in-house (aged router replacement).",
    decision:
      "Proceed with Linksys Velop WRT Pro 7 (LN6001) or Ruijie EG105G-P-V3 — configure in-house, not via vendor install.",
    decisionBy: "Aamir (IT) / Mr. Abdulla",
  },
  {
    id: "erp",
    orgId: "al-saqiya",
    title: "ERP — Odoo vs ERPNext vs Ours",
    short: "Quotes + build progress",
    status: "progress",
    statusLabel: "In Progress",
    icon: "📦",
    sortOrder: 4,
    summary:
      "145+ requirements across trading, logistics, real estate & construction. Vendor quotes on file; building Our ERP with Cursor AI and tracking coverage vs Odoo CE & ERPNext.",
    decision: "",
    decisionBy: "",
  },
  {
    id: "server",
    orgId: "al-saqiya",
    title: "Server Procurement",
    short: "Quotes on file — decide after router",
    status: "hold",
    statusLabel: "On Hold",
    icon: "🖥️",
    sortOrder: 5,
    summary:
      "Two server quotes retained (Abu Alsudais / Unity). Decision deferred until router upgrade is settled.",
    decision: "Deferred — decide after router upgrade is complete.",
    decisionBy: "",
  },
  {
    id: "firewall",
    orgId: "al-saqiya",
    title: "Sharafudheen — Firewall / Downloads",
    short: "WhatsApp & email file blocks",
    status: "blocked",
    statusLabel: "Still Open",
    icon: "🛡️",
    sortOrder: 6,
    summary:
      "Firewall blocks WhatsApp/email downloads on Sharaf PC and Saqiya 20. Browser email works; WhatsApp still fails even in browser. PDF compressor deployed as interim help.",
    decision: "",
    decisionBy: "",
  },
  {
    id: "device-upgrades-essa-aamir",
    orgId: "bait-al-shaar",
    title: "Device upgrades — Essa & Aamir",
    short: "Hardware refresh for Essa and Aamir",
    status: "progress",
    statusLabel: "In Progress",
    icon: "💻",
    sortOrder: 1,
    summary:
      "Plan and execute device upgrades for Essa and Aamir. Track models, procurement, imaging, and handover dates under Bait Al Shaar IT.",
    decision: "",
    decisionBy: "",
  },
  {
    id: "laptop-handover-usman",
    orgId: "bait-al-shaar",
    title: "Aamir’s laptop → Usman",
    short: "Handover to new engineer Usman",
    status: "review",
    statusLabel: "Under Review",
    icon: "🔄",
    sortOrder: 2,
    summary:
      "Aamir’s laptop is being handed over to the new engineer Usman. Confirm wipe/backup, accounts, VPN access, and asset register update.",
    decision: "",
    decisionBy: "",
  },
];

export const SEED_UPDATES: MeetingUpdate[] = [
  {
    id: "e1",
    topicId: "etisalat",
    date: "2026-07-19",
    author: "Aamir",
    text: "Received Etisalat Cloud Talk plan (AED 1,475 base). Documented current billing vs promo vs Year-1 savings. Confirmed 13 emails on alsaqiauae.ae vs only 4 Microsoft licenses included.",
  },
  {
    id: "s20-1",
    topicId: "saqiya-20",
    date: "2026-07-26",
    author: "Aamir",
    text: "Opened Saqiya 20 telecom review. Current Etisalat: internet ~AED 761 + 3 landlines from bill. Option 1: Du Business Starter (AED 279 promo / Telbiz) — 3 months free if porting from Etisalat. Option 2: Etisalat AED 840 + AED 110 per extra landline.",
  },
  {
    id: "s20-2",
    topicId: "saqiya-20",
    date: "2026-07-26",
    author: "Aamir",
    text: "Confirmed Saqiya 20 numbers ARE portable to Du. Added Du Starter Ultra flyer: AED 499/mo on 24-month contract (was 799) or AED 549 on 12-month, 40% off first 3 months (pay 299/329). Includes 5G up to 200 Mbps, 5G router, 2 landlines (desk phone + 250 mins), .ae domain, 5x M365 licenses, 5x antivirus.",
  },
  {
    id: "r1",
    topicId: "router",
    date: "2026-07-19",
    author: "Aamir",
    text: "Router decision closed: Linksys Velop WRT Pro 7 (LN6001, OpenWrt/LuCI/Wi-Fi 7) or Ruijie EG105G-P-V3 — configure in-house, not via vendor install.",
  },
  {
    id: "erp1",
    topicId: "erp",
    date: "2026-07-19",
    author: "Aamir",
    text: "Compared vendor module quotes. Updated living HTML progress tracker (Our ERP vs Odoo CE 19 vs ERPNext v16). Keep building in-house; vendor options remain reference.",
  },
  {
    id: "s1",
    topicId: "server",
    date: "2026-07-19",
    author: "Aamir",
    text: "Server quotes kept on file. Decision will be communicated separately after the router path is locked.",
  },
  {
    id: "f1",
    topicId: "firewall",
    date: "2026-07-19",
    author: "Aamir",
    text: "Discussed with Mr. Abdulla and Mohammed. Issue confirmed on Saqiya 20 too. Browser email works; WhatsApp send/download still failing. Compressor tool deployed for large PDFs.",
  },
  {
    id: "b1",
    topicId: "device-upgrades-essa-aamir",
    date: "2026-07-19",
    author: "Aamir",
    text: "Logged device upgrade track for Essa and Aamir under Bait Al Shaar. Next: confirm specs and procurement path.",
  },
  {
    id: "b2",
    topicId: "laptop-handover-usman",
    date: "2026-07-19",
    author: "Aamir",
    text: "Aamir’s laptop will be handed over to new engineer Usman. Need backup/wipe checklist and asset reassignment.",
  },
];

export function slugifyTopicId(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  return base || `issue-${Date.now().toString(36)}`;
}
