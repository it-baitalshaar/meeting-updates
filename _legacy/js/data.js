window.MEETING_SEED = {
  meta: {
    company: "Al Saqiya Trading",
    meetingTitle: "Technical Meeting Updates",
    lastMeetingDate: "2026-07-19",
    attendees: ["Aamir (IT)", "Mr. Abdulla", "Mohammed"],
  },

  topics: {
    etisalat: {
      id: "etisalat",
      title: "Etisalat Migration",
      short: "Cloud Talk plan · email license gap",
      status: "review",
      statusLabel: "Under Review",
      icon: "📡",
      summary:
        "New Etisalat Cloud Talk / Kiosk plan received at AED 1,475/month (excl. VAT). Includes 400 Mbps fiber, 4 landlines, 4 Microsoft licenses, Cloud Talk, and 2 free devices. Gap: we have 13 mailboxes in use — only 4 are covered.",
      updates: [
        {
          id: "e1",
          date: "2026-07-19",
          author: "Aamir",
          text: "Received Etisalat Cloud Talk plan quote (AED 1,475 base). Documented current billing vs promo vs Year-1 savings. Confirmed 13 emails in use on alsaqiauae.ae vs only 4 Microsoft licenses included.",
        },
      ],
    },

    router: {
      id: "router",
      title: "Router / Network",
      short: "In-house upgrade decision",
      status: "done",
      statusLabel: "Decision Made",
      icon: "🔀",
      summary:
        "Vendor VPN/router quotes compared. Unity Technologies DrayTek VPN was the better vendor option, but final decision is to proceed in-house with Linksys Velop WRT Pro 7 (LN6001) or Ruijie EG105G-P-V3.",
      updates: [
        {
          id: "r1",
          date: "2026-07-19",
          author: "Aamir",
          text: "Router decision closed: proceed with Linksys Velop WRT Pro 7 (LN6001, OpenWrt/LuCI/Wi-Fi 7) or Ruijie EG105G-P-V3 — configure in-house, not via vendor install. Aged router is the driver for upgrade.",
        },
      ],
    },

    erp: {
      id: "erp",
      title: "ERP — Odoo vs ERPNext vs Ours",
      short: "Quotes + build progress",
      status: "progress",
      statusLabel: "In Progress",
      icon: "📦",
      summary:
        "145+ requirements across trading, logistics, real estate & construction. Vendor quotes received (ERPNext AED 158.5K / Odoo AED 373.5K / Focus X AED 308K). Also building our own ERP with Cursor AI — latest comparison HTML tracks coverage vs Odoo CE & ERPNext.",
      updates: [
        {
          id: "erp1",
          date: "2026-07-19",
          author: "Aamir",
          text: "Compared vendor module quotes side-by-side. Updated living HTML progress tracker (Our ERP vs Odoo CE 19 vs ERPNext v16). Plan: keep building in-house while vendor options stay on file for reference.",
        },
      ],
    },

    server: {
      id: "server",
      title: "Server Procurement",
      short: "Quotes on file — decide after router",
      status: "hold",
      statusLabel: "On Hold",
      icon: "🖥️",
      summary:
        "Two server quotes retained. Decision deferred until after router upgrade is settled.",
      updates: [
        {
          id: "s1",
          date: "2026-07-19",
          author: "Aamir",
          text: "Server quotes kept on file. Decision will be communicated separately after the router path is locked.",
        },
      ],
    },

    firewall: {
      id: "firewall",
      title: "Sharafudheen — Firewall / Downloads",
      short: "WhatsApp & email file blocks",
      status: "blocked",
      statusLabel: "Still Open",
      icon: "🛡️",
      summary:
        "Firewall blocks WhatsApp and email file downloads on Sharafudheen's PC and Saqiya 20 machines. Browser email workaround works; WhatsApp still broken even in browser. PDF compressor tool provided as temporary relief.",
      updates: [
        {
          id: "f1",
          date: "2026-07-19",
          author: "Aamir",
          text: "Discussed with Mr. Abdulla and Mohammed. Issue confirmed company-side (Saqiya 20 also affected). Browser email login works; WhatsApp send/download still failing. Compressor tool deployed for large PDFs.",
        },
      ],
    },
  },
};
