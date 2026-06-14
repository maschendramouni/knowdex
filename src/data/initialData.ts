import { KnowledgeObject, Integration, GamificationBadge, GamificationMission, ProjectBoard, AuditLog } from "../types";

export const INITIAL_INTEGRATIONS: Integration[] = [
  { id: "slack", name: "Slack", category: "Productivity", status: "connected", lastSynced: "10 mins ago", itemCount: 42 },
  { id: "drive", name: "Google Drive", category: "Productivity", status: "connected", lastSynced: "2 hours ago", itemCount: 128 },
  { id: "gmail", name: "Gmail", category: "Productivity", status: "connected", lastSynced: "1 hour ago", itemCount: 85 },
  { id: "notion", name: "Notion", category: "Productivity", status: "reauthorize", lastSynced: "3 days ago", itemCount: 37 },
  { id: "jira", name: "Jira", category: "Developer", status: "connected", lastSynced: "5 mins ago", itemCount: 19 },
  { id: "github", name: "GitHub", category: "Developer", status: "disconnected", itemCount: 0 },
  { id: "figma", name: "Figma", category: "Creator", status: "connected", lastSynced: "4 hours ago", itemCount: 14 },
  { id: "instagram", name: "Instagram", category: "Commercial/Social", status: "connected", lastSynced: "1 day ago", itemCount: 22 },
  { id: "zoom", name: "Zoom Records", category: "Productivity", status: "disconnected", itemCount: 0 },
];

export const INITIAL_BADGES: GamificationBadge[] = [
  { id: "first-capture", title: "Instant Archivist", description: "Completed your first frictionless web or clipping capture.", icon: "FolderPlus", unlockedAt: "2026-06-10" },
  { id: "connect-three", title: "Omnipresent Index", description: "Connected three or more corporate or creator content streams.", icon: "Network", unlockedAt: "2026-06-11" },
  { id: "streak-five", title: "Consistent Mind", description: "Maintained a 5-day capture streak.", icon: "Zap", unlockedAt: "2026-06-12" },
  { id: "ai-summarizer", title: "Context Alchemist", description: "Regenerated or processed 10 custom AI item summaries.", icon: "BrainCircuit" },
  { id: "moodboard-master", title: "Creative Synthesizer", description: "Created an infinite board with over 8 active visual cards.", icon: "Palette" },
];

export const INITIAL_MISSIONS: GamificationMission[] = [
  { id: "m1", title: "Daily Sync Quest", description: "Add a clip or upload a screenshot to maintain your streak", reward: "250 Exp + Pro Custom Templates", progress: 0.6, isCompleted: false },
  { id: "m2", title: "Collaboration Spark", description: "Review and respond to a threaded comment from your workspace partner", reward: "Shared Workspace Themes unlocked", progress: 0.0, isCompleted: false },
  { id: "m3", title: "Tag Cleanliness", description: "Add custom annotations (#review, #approved) to 3 items in review stage", reward: "Advanced AI Auto-classification Booster", progress: 1.0, isCompleted: true },
];

export const INITIAL_PROJECT_BOARDS: ProjectBoard[] = [
  { id: "proj-alpha", name: "Project Alpha Launch", description: "Central repository of documents, PRDs, specs, and Slack coordinate approvals for the Q3 expansion campaign.", category: "Corporate", itemIds: ["item-1", "item-2", "item-3"], collaborators: ["MR", "JD", "TH"], createdAt: "2026-05-01" },
  { id: "design-mood", name: "Tokyo Cyberpunk Theme", description: "Creative workspace layout, colors, and asset guidelines generated from Figma prototypes and street-fashion lookbook screens.", category: "Creative", itemIds: ["item-4", "item-5"], collaborators: ["MR", "AY"], createdAt: "2026-06-05" },
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  { id: "log-1", timestamp: "2026-06-13T18:42:00-07:00", user: "maschendra.ramouni@gmail.com", action: "User Index Authentication", details: "Signed in to workspace via Google SSO. Session valid for 24h.", ipAddress: "192.168.1.58" },
  { id: "log-2", timestamp: "2026-06-13T16:15:00-07:00", user: "maschendra.ramouni@gmail.com", action: "Export Knowledge Board", details: "Exported 'Tokyo Cyberpunk Theme' board as a ZIP bundle containing 8 media assets.", ipAddress: "192.168.1.58" },
  { id: "log-3", timestamp: "2026-06-13T14:10:00-07:00", user: "jane.designer@knowdex.com", action: "Update Item Lifecycle", details: "Moved 'Q3 Budget Outlook' from Draft to Review stage.", ipAddress: "192.168.1.92" },
  { id: "log-4", timestamp: "2026-06-12T09:30:00-07:00", user: "system-agent", action: "Incremental Ingestion Pipeline", details: "Ingested 14 new records from Marketing Drive folder: Q3_Outlook_V2.pdf", ipAddress: "10.0.4.15" },
];

export const INITIAL_KNOWLEDGE_OBJECTS: KnowledgeObject[] = [
  {
    id: "item-1",
    title: "Q3 Budget Review and Financial Spec",
    content: "The marketing pipeline expansion requires $2.5M in custom funds. Approved by CFO on condition of weekly performance checkins. The primary growth drivers include Southeast Asia search positioning and European creator agreements.",
    source: "Google Drive",
    sourceIcon: "Drive",
    url: "https://drive.google.com/open?id=spec-grow-0239",
    originalFileName: "Q3_Budget_Review_Final.pdf",
    created_at: "2026-06-12T14:24:00-07:00",
    indexed_at: "2026-06-12T14:30:00-07:00",
    author: "Richard Finance",
    mime_type: "application/pdf",
    tags: ["budget", "finance", "q3-expansion", "approved"],
    summary: "Marketing portfolio expansion approved at $2.5M. Subject to CFO rules on recurring performance reviews.",
    summaryPoints: [
      "Total budget cap set at $2.5M.",
      "Requires Southeast Asia search prioritization.",
      "Approval relies on weekly tracking metrics."
    ],
    confidenceScore: 0.98,
    stage: "Approved",
    owner: "Richard Finance",
    isPinned: true,
    colorLabel: "green",
    entities: ["$2.5M", "Richard Finance", "Southeast Asia", "Growth campaign"],
    x: 80,
    y: 100,
    w: 280,
    h: 210,
    userNotes: "Keep this ready for Monday's executive board review."
  },
  {
    id: "item-2",
    title: "Slack coordinate check-in: Project Alpha launch roadmap",
    content: "Jane Designer: Hey folks! Quick heads up @channel, the competitor analysis deck is fully linked underneath the marketing drive folder. Let's make sure we review the timeline. Mark: Agree, the budget is tentatively approved at $2.5M, wait for CEO final note.",
    source: "Slack",
    sourceIcon: "Slack",
    url: "https://slack.com/archives/C12049/202606130940",
    created_at: "2026-06-13T09:40:00-07:00",
    indexed_at: "2026-06-13T09:45:00-07:00",
    author: "Jane Designer",
    mime_type: "text/plain",
    tags: ["slack-chat", "alpha-launch", "competitor-research"],
    summary: "Jane confirms competitor analysis deck availability. Mark highlights $2.5M tentative budget awaiting CEO review.",
    summaryPoints: [
      "Jane linked the competitor strategy deck to Google Drive.",
      "Mark comments that the $2.5M budget awaits executive signature."
    ],
    confidenceScore: 0.95,
    stage: "Review",
    owner: "Mark Boss",
    isPinned: true,
    colorLabel: "blue",
    entities: [" Jane Designer", "$2.5M", "Competitor Deck"],
    x: 400,
    y: 120,
    w: 300,
    h: 220,
    userNotes: "Cites our initial draft assumptions. Helpful for context."
  },
  {
    id: "item-3",
    title: "Client Pitch & Retainer Terms - Marketing Campaign",
    content: "This document establishes the retainer parameters for agency expansion. Basic terms include $25k monthly base fees, 3 deliverables per week (TikTok formats, Instagram layouts), and recurring analytics reviews with high retention focus.",
    source: "Gmail",
    sourceIcon: "Gmail",
    url: "https://mail.google.com/mail/u/0/#inbox/18ad6",
    created_at: "2026-06-11T11:05:00-07:00",
    indexed_at: "2026-06-11T11:15:00-07:00",
    author: "Sarah Agency Liaison",
    mime_type: "message/rfc822",
    tags: ["client-terms", "retainer", "pitch"],
    summary: "$25k/month agency agreement outlining 3 creative formats per week with deep retention review parameters.",
    summaryPoints: [
      "Establishes a base pricing of $25,000 monthly.",
      "Requires steady output of short-form contents to dynamic platforms (TikTok, Insta).",
      "Demands high performance tracking."
    ],
    confidenceScore: 0.96,
    stage: "Draft",
    owner: "Sarah Liaison",
    isPinned: false,
    colorLabel: "purple",
    entities: ["$25k/month", "Sarah Agency Liaison", "Retainer terms"],
    x: 120,
    y: 350,
    w: 280,
    h: 220
  },
  {
    id: "item-4",
    title: "Tokyo Techwear InspoLook - Shot #04",
    content: "[Image OCR: cyber-gear reflective fabric, waterproof pockets, cyberpunk street apparel. 2026 trends show 45% growth in modular pockets.] Beautiful technical urban lookbook showing Tokyo dark streets with reflective materials.",
    source: "Instagram",
    sourceIcon: "Instagram",
    url: "https://instagram.com/p/TokyoCyberFashion",
    created_at: "2026-06-10T16:00:00-07:00",
    indexed_at: "2026-06-10T16:10:00-07:00",
    author: "TokyoCreative",
    mime_type: "image/jpeg",
    tags: ["inspo", "streetwear", "fall-2026", "street-fashion"],
    summary: "Visual lookbook capture demonstrating waterproof modular pockets and Tokyo tactical visual styles. Reflects 45% trend growth.",
    summaryPoints: [
      "Showcases technical street apparel with reflective gear.",
      "OCR reveals 45% increase in industry utility focus."
    ],
    confidenceScore: 0.91,
    stage: "To Research",
    owner: "maschendra.ramouni@gmail.com",
    isPinned: true,
    colorLabel: "rose",
    entities: ["Reflective fabric", "Modular pockets", "45% growth"],
    x: 740,
    y: 140,
    w: 320,
    h: 270,
    userNotes: "Creative theme asset. Highly visual for the Tokyo Cyberpunk Moodboard."
  },
  {
    id: "item-5",
    title: "Figma Component System: Carbon Theme Rails",
    content: "[Design Specification Export] Design token system utilizing variables: Space Grey #121214, Hyper Acid Green #CCFF00, Electric Grape #6B11FF. Includes high contrast toggle rails, bento boxes, and gesture cards.",
    source: "Figma",
    sourceIcon: "Figma",
    url: "https://figma.com/file/CarbonThemeSpecs",
    created_at: "2026-06-12T17:30:00-07:00",
    indexed_at: "2026-06-12T17:40:00-07:00",
    author: "Jane Designer",
    mime_type: "application/vnd.figma",
    tags: ["bento-ui", "figma-spec", "design-tokens"],
    summary: "Figma UI specification tokens highlighting space grey base values and neon yellow/grape custom visual styles for bento structures.",
    summaryPoints: [
      "Specifies CSS variables for gray backgrounds and glowing interactive edges.",
      "Features specific templates for clean desktop dashboard representations."
    ],
    confidenceScore: 0.97,
    stage: "To Research",
    owner: "Jane Designer",
    isPinned: false,
    colorLabel: "amber",
    entities: ["#121214 Space Grey", "Acid Green #CCFF00", "Bento cards"],
    x: 440,
    y: 380,
    w: 290,
    h: 220
  }
];
