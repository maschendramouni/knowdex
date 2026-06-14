export interface KnowledgeObject {
  id: string;
  title: string;
  content: string;
  source: string; // "Slack", "Google Drive", "Gmail", "Notion", "Figma", "Instagram", "Zoom", "Clipboard"
  sourceIcon: string; // Lucide icon name or helper identifier
  url: string; // Provenance link back to original app
  originalFileName?: string;
  created_at: string;
  indexed_at: string;
  author: string;
  mime_type: string;
  tags: string[];
  summary: string;
  summaryPoints: string[];
  confidenceScore: number; // e.g. 0.95
  stage: "To Research" | "Draft" | "Review" | "Approved"; // Kanban stages
  owner: string;
  isPinned: boolean;
  colorLabel?: string; // "blue", "green", "purple", "rose", "amber", "slate" (Gen Z)
  entities: string[]; // KPIs, Companies, Names from AI layer
  // Coordinate positioning for Moodboard Infinite Canvas (Gen Z UI)
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  // User annotations/notes specific to the knowledge object
  userNotes?: string;
}

export interface Comment {
  id: string;
  itemId: string;
  author: string;
  avatarColor: string; // tailwind color class
  content: string;
  timestamp: string;
  assignee?: string;
  dueDate?: string;
  isResolved?: boolean;
}

export interface Integration {
  id: string;
  name: string;
  category: "Productivity" | "Developer" | "Creator" | "Commercial/Social";
  status: "connected" | "disconnected" | "reauthorize";
  lastSynced?: string;
  itemCount: number;
}

export interface UserStreak {
  count: number;
  lastActive: string;
  history: string[]; // dates of capture
}

export interface GamificationBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
}

export interface GamificationMission {
  id: string;
  title: string;
  description: string;
  reward: string;
  progress: number; // 0 to 1
  isCompleted: boolean;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  details: string;
  ipAddress: string;
}

export interface SavedSearch {
  id: string;
  query: string;
  name: string;
  createdAt: string;
  filters?: {
    source?: string;
    tag?: string;
    stage?: string;
  };
}

export interface ProjectBoard {
  id: string;
  name: string;
  description: string;
  category: string;
  itemIds: string[];
  collaborators: string[]; // user initials or names
  createdAt: string;
}

export interface AISession {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}
