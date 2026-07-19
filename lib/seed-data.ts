import type { MeetingMeta, MeetingUpdate, Topic } from "./types";

export const MEETING_META: MeetingMeta = {
  company: "Al Saqiya Trading",
  meetingTitle: "Technical Meeting Updates",
  lastMeetingDate: "2026-07-19",
  attendees: ["Aamir (IT)", "Mr. Abdulla", "Mohammed"],
};

export const SEED_TOPICS: Topic[] = [
  {
    id: "etisalat",
    title: "Etisalat Migration",
    short: "Cloud Talk plan · email license gap",
    status: "review",
    statusLabel: "Under Review",
    icon: "📡",
    sortOrder: 1,
    summary:
      "New Etisalat Cloud Talk plan at AED 1,475/month (excl. VAT): 400 Mbps fiber, 4 landlines, 4 Microsoft licenses, Cloud Talk, 2 free devices. Gap: 13 mailboxes in use — only 4 covered.",
  },
  {
    id: "router",
    title: "Router / Network",
    short: "In-house upgrade decision",
    status: "done",
    statusLabel: "Decision Made",
    icon: "🔀",
    sortOrder: 2,
    summary:
      "Vendor quotes compared. Final path: Linksys Velop WRT Pro 7 (LN6001) or Ruijie EG105G-P-V3 — configure in-house (aged router replacement).",
  },
  {
    id: "erp",
    title: "ERP — Odoo vs ERPNext vs Ours",
    short: "Quotes + build progress",
    status: "progress",
    statusLabel: "In Progress",
    icon: "📦",
    sortOrder: 3,
    summary:
      "145+ requirements across trading, logistics, real estate & construction. Vendor quotes on file; building Our ERP with Cursor AI and tracking coverage vs Odoo CE & ERPNext.",
  },
  {
    id: "server",
    title: "Server Procurement",
    short: "Quotes on file — decide after router",
    status: "hold",
    statusLabel: "On Hold",
    icon: "🖥️",
    sortOrder: 4,
    summary:
      "Two server quotes retained (Abu Alsudais / Unity). Decision deferred until router upgrade is settled.",
  },
  {
    id: "firewall",
    title: "Sharafudheen — Firewall / Downloads",
    short: "WhatsApp & email file blocks",
    status: "blocked",
    statusLabel: "Still Open",
    icon: "🛡️",
    sortOrder: 5,
    summary:
      "Firewall blocks WhatsApp/email downloads on Sharaf PC and Saqiya 20. Browser email works; WhatsApp still fails even in browser. PDF compressor deployed as interim help.",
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
];
