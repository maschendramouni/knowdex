import React, { useState } from "react";
import {
  Search,
  Filter,
  Kanban,
  FileText,
  Clock,
  Settings,
  ShieldCheck,
  User,
  ExternalLink,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ClipboardList,
  Download,
  Send,
  CheckSquare,
  Tag,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
  FolderOpen
} from "lucide-react";
import { KnowledgeObject, Comment, Integration, AuditLog, SavedSearch, ProjectBoard } from "../types";
import WorkspaceSyncManager from "./WorkspaceSyncManager";

interface CorporateDashboardProps {
  items: KnowledgeObject[];
  comments: Comment[];
  integrations: Integration[];
  logs: AuditLog[];
  savedSearches: SavedSearch[];
  boards: ProjectBoard[];
  onUpdateItem: (id: string, updates: Partial<KnowledgeObject>) => void;
  onDeleteItem: (id: string) => void;
  onAddComment: (itemId: string, content: string, assignee?: string, dueDate?: string) => void;
  onUpdateComment: (commentId: string, updates: Partial<Comment>) => void;
  onToggleIntegration: (id: string) => void;
  onSaveSearch: (name: string, query: string) => void;
  onDeleteSearch: (id: string) => void;
  onAddBoard: (name: string, description: string, category: string) => void;
  onAddCapturedItem: (title: string, content: string, source: string, tags: string[], colorLabel: string) => void;
  onResetDB: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onRefreshIndex: () => void;
}

export default function CorporateDashboard({
  items,
  comments,
  integrations,
  logs,
  savedSearches,
  boards,
  onUpdateItem,
  onDeleteItem,
  onAddComment,
  onUpdateComment,
  onToggleIntegration,
  onSaveSearch,
  onDeleteSearch,
  onAddBoard,
  onAddCapturedItem,
  onResetDB,
  searchQuery,
  setSearchQuery,
  onRefreshIndex,
}: CorporateDashboardProps) {
  // Tabs: "index" (Kanban/List), "timeline" (Chronology), "integrations" (Connectors), "compliance" (Audit logs), "saved-searches" (Alerts)
  const [activeTab, setActiveTab] = useState<"index" | "timeline" | "integrations" | "compliance">("index");
  const [viewStyle, setViewStyle] = useState<"kanban" | "table">("kanban");
  
  // Filtering & Selection State
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [tagFilter, setTagFilter] = useState<string>("all");
  const [selectedItem, setSelectedItem] = useState<KnowledgeObject | null>(items[0] || null);

  // New comments states
  const [newCommentText, setNewCommentText] = useState("");
  const [taskAssignee, setTaskAssignee] = useState("");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [isTaskMode, setIsTaskMode] = useState(false);

  // Create Project states
  const [showAddProject, setShowAddProject] = useState(false);
  const [newProjName, setNewProjName] = useState("");
  const [newProjDesc, setNewProjDesc] = useState("");

  // Ingestion Widget simulator states
  const [showIngestForm, setShowIngestForm] = useState(false);
  const [ingestTitle, setIngestTitle] = useState("");
  const [ingestContent, setIngestContent] = useState("");
  const [ingestSource, setIngestSource] = useState("Google Drive");
  const [ingestTags, setIngestTags] = useState("");

  // Feedback Tracking
  const [aiFeedback, setAiFeedback] = useState<Record<string, "up" | "down" | null>>({});

  // Export audit logs as CSV
  const handleExportCSV = () => {
    const csvContent = [
      ["Log ID", "Timestamp", "User Identity", "Category Activity", "Audit Detail Strings", "IP Address"],
      ...logs.map((log) => [
        log.id,
        log.timestamp,
        log.user,
        log.action,
        log.details.replace(/,/g, ";"), // avoid split issues
        log.ipAddress,
      ]),
    ]
      .map((row) => row.map((val) => `"${val}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.getAnimations();
    link.href = url;
    link.setAttribute("download", `KNOWDEX_ComplianceAuditLog_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Process unique tags for filtering options
  const allTags = Array.from(new Set(items.flatMap((item) => item.tags)));

  // Filter items logic
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
      item.entities.some((e) => e.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesSource = sourceFilter === "all" || item.source.toLowerCase() === sourceFilter.toLowerCase();
    const matchesTag = tagFilter === "all" || item.tags.includes(tagFilter);

    return matchesSearch && matchesSource && matchesTag;
  });

  // Unique connected integrations summary
  const connectedCount = integrations.filter((idx) => idx.status === "connected").length;

  const handleUpdateNotes = (notesText: string) => {
    if (selectedItem) {
      onUpdateItem(selectedItem.id, { userNotes: notesText });
      setSelectedItem((prev) => ({ ...prev!, userNotes: notesText }));
    }
  };

  const handleStageChange = (itemId: string, newStage: "To Research" | "Draft" | "Review" | "Approved") => {
    onUpdateItem(itemId, { stage: newStage });
    if (selectedItem && selectedItem.id === itemId) {
      setSelectedItem((prev) => ({ ...prev!, stage: newStage }));
    }
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || !selectedItem) return;

    onAddComment(
      selectedItem.id,
      newCommentText,
      isTaskMode && taskAssignee ? taskAssignee : undefined,
      isTaskMode && taskDueDate ? taskDueDate : undefined
    );

    setNewCommentText("");
    setTaskAssignee("");
    setTaskDueDate("");
    setIsTaskMode(false);
  };

  const handleItemClick = (item: KnowledgeObject) => {
    setSelectedItem(item);
  };

  const handleSaveSearchQuery = () => {
    if (!searchQuery) return;
    onSaveSearch(`Search alert: ${searchQuery}`, searchQuery);
  };

  const executeIngest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ingestContent) return;
    
    // Set appropriate icon
    let icon = "Drive";
    if (ingestSource.toLowerCase().includes("slack")) icon = "Slack";
    if (ingestSource.toLowerCase().includes("mail")) icon = "Gmail";

    const tagList = ingestTags
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0);

    onAddCapturedItem(ingestTitle || "Quick Captured Record", ingestContent, ingestSource, tagList, "blue");

    setIngestTitle("");
    setIngestContent("");
    setIngestTags("");
    setShowIngestForm(false);
  };

  const getSourceBadgeColor = (source: string) => {
    switch (source.toLowerCase()) {
      case "slack":
        return "bg-purple-500/10 text-purple-400 border-purple-500/20";
      case "google drive":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case "gmail":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      case "figma":
        return "bg-orange-500/10 text-orange-400 border-orange-500/20";
      case "instagram":
        return "bg-rose-500/10 text-rose-400 border-rose-500/20";
      default:
        return "bg-blue-500/10 text-blue-400 border-blue-500/20";
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900 font-sans" id="corporate-dashboard">
      {/* Upper Navigation Header */}
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4 shadow-sm" id="corporate-header">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-slate-900 text-white rounded-lg font-display font-bold text-lg tracking-tight select-none">
            K
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-display font-semibold text-slate-900 tracking-tight">KNOWDEX Workspace</h2>
              <span className="text-[10px] uppercase tracking-wider font-mono px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200 font-bold">
                PRO ACTIVE
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">Unified Knowledge Indexing & Audit Console</p>
          </div>
        </div>

        {/* Global Controls & Mode Activators */}
        <div className="flex items-center gap-3" id="header-tabs">
          <button
            type="button"
            id="tab-index"
            onClick={() => setActiveTab("index")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === "index" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Kanban className="w-4 h-4" /> Index Canvas
          </button>
          <button
            type="button"
            id="tab-timeline"
            onClick={() => setActiveTab("timeline")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === "timeline" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Clock className="w-4 h-4" /> Timeline Log
          </button>
          <button
            type="button"
            id="tab-connectors"
            onClick={() => setActiveTab("integrations")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === "integrations" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Settings className="w-4 h-4" /> Connectors ({connectedCount})
          </button>
          <button
            type="button"
            id="tab-compliance"
            onClick={() => setActiveTab("compliance")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === "compliance" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <ShieldCheck className="w-4 h-4" /> Audit Guard
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6" id="corporate-main-content">
        {/* Metric Summary Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="corporate-metrics-bento">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm" id="metric-items">
            <span className="text-xs font-semibold font-mono text-slate-400 uppercase">Normalized Objects</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-bold text-slate-950">{items.length}</span>
              <span className="text-xs text-emerald-600 font-semibold">+2 today</span>
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm" id="metric-comments">
            <span className="text-xs font-semibold font-mono text-slate-400 uppercase">Assigned Actions</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-bold text-slate-950">
                {comments.filter((c) => c.assignee && !c.isResolved).length}
              </span>
              <span className="text-xs text-amber-600 font-semibold">Active tasks</span>
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm" id="metric-pipeline">
            <span className="text-xs font-semibold font-mono text-slate-400 uppercase">Index Health</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-bold text-slate-950">99.8%</span>
              <span className="text-xs text-slate-500">Uptime</span>
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm" id="metric-logs">
            <span className="text-xs font-semibold font-mono text-slate-400 uppercase">Security Vault</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-bold text-slate-950">{logs.length}</span>
              <span className="text-xs text-emerald-600 font-semibold">SECURE</span>
            </div>
          </div>
        </div>

        {/* Tab 1: Index Canvas (Kanban / Table) */}
        {activeTab === "index" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="index-tab-container">
            {/* Search, Filter & List/Kanban Section (Left 2 Col) */}
            <div className="lg:col-span-2 space-y-6">
              {/* Filter and Query bar */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-4" id="corporate-filter-panel">
                <div className="flex flex-col md:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      id="search-input-corp"
                      placeholder="Search index keywords, tags, or entities (e.g. '$2.5M')..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-900 focus:outline-none focus:border-slate-900 focus:bg-white"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      id="btn-alert-search"
                      onClick={handleSaveSearchQuery}
                      disabled={!searchQuery}
                      className={`px-3 py-2 rounded-lg border text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all ${
                        searchQuery
                          ? "border-slate-300 text-slate-700 hover:bg-slate-50"
                          : "border-slate-100 text-slate-400 cursor-not-allowed"
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Save Query Alert
                    </button>
                    <button
                      type="button"
                      id="btn-trigger-ingest"
                      onClick={() => setShowIngestForm(!showIngestForm)}
                      className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Ingest
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs font-medium border-t border-slate-100 pt-3 text-slate-600">
                  <div className="flex items-center gap-1 text-slate-400">
                    <Filter className="w-3.5 h-3.5" /> Sorting filters:
                  </div>

                  {/* Source select */}
                  <div className="flex items-center gap-1.5">
                    <span>Source:</span>
                    <select
                      id="filter-source"
                      value={sourceFilter}
                      onChange={(e) => setSourceFilter(e.target.value)}
                      className="bg-slate-100 border border-slate-200 rounded px-2 py-0.5 text-xs text-slate-700 focus:outline-none"
                    >
                      <option value="all">All Connected</option>
                      <option value="Slack">Slack Chats</option>
                      <option value="Google Drive">Google Drive Docs</option>
                      <option value="Gmail">Gmail Threads</option>
                      <option value="Figma">Figma Designs</option>
                      <option value="Instagram">Instagram Socials</option>
                    </select>
                  </div>

                  {/* Tag select */}
                  <div className="flex items-center gap-1.5 overflow-hidden">
                    <span>Tag metadata:</span>
                    <select
                      id="filter-tag"
                      value={tagFilter}
                      onChange={(e) => setTagFilter(e.target.value)}
                      className="bg-slate-100 border border-slate-200 rounded px-2 py-0.5 text-xs text-slate-700 focus:outline-none max-w-[140px]"
                    >
                      <option value="all">All Tags</option>
                      {allTags.map((tag) => (
                        <option key={tag} value={tag}>
                          #{tag}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="ml-auto flex items-center bg-slate-100 rounded-lg p-0.5 text-xs border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setViewStyle("kanban")}
                      className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                        viewStyle === "kanban" ? "bg-white text-slate-950 shadow-sm" : "text-slate-500"
                      }`}
                    >
                      Kanban Board
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewStyle("table")}
                      className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                        viewStyle === "table" ? "bg-white text-slate-950 shadow-sm" : "text-slate-500"
                      }`}
                    >
                      Flat List
                    </button>
                  </div>
                </div>
              </div>

              {/* Ingest Form Panel */}
              {showIngestForm && (
                <div className="bg-slate-900 text-white rounded-xl border border-slate-800 p-5 shadow-inner space-y-4" id="simulated-ingest-widget">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                    <h3 className="font-display font-medium text-sm text-slate-100 flex items-center gap-2">
                      <FolderOpen className="w-4 h-4 text-indigo-400" /> Ingest New Content Object
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowIngestForm(false)}
                      className="text-slate-400 hover:text-slate-200 text-xs"
                    >
                      Cancel
                    </button>
                  </div>

                  <form onSubmit={executeIngest} className="space-y-3 text-xs">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-mono text-slate-400">Object Title</label>
                        <input
                          type="text"
                          required
                          value={ingestTitle}
                          onChange={(e) => setIngestTitle(e.target.value)}
                          placeholder="e.g. Q3 Pipeline Approvals"
                          className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-mono text-slate-400">App Segment Source</label>
                        <select
                          value={ingestSource}
                          onChange={(e) => setIngestSource(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded px-2 text-slate-300 py-1.5 focus:outline-none focus:border-indigo-500"
                        >
                          <option value="Google Drive">Google Drive (PDF, Sheet)</option>
                          <option value="Slack">Slack Communication Room</option>
                          <option value="Gmail">Gmail Communications</option>
                          <option value="Figma">Figma Graphics Export</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-mono text-slate-400">Payload Document Content (Raw or OCR String)</label>
                      <textarea
                        required
                        value={ingestContent}
                        onChange={(e) => setIngestContent(e.target.value)}
                        placeholder="Paste email receipts, Slack chat transcripts, or spreadsheet data..."
                        rows={3}
                        className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-mono text-slate-400">Custom Tags (comma separated)</label>
                      <input
                        type="text"
                        value={ingestTags}
                        onChange={(e) => setIngestTags(e.target.value)}
                        placeholder="e.g. marketing, retainer, alpha-2"
                        className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:opacity-90 font-semibold rounded text-white"
                    >
                      Process with AI Semantic Pipe
                    </button>
                  </form>
                </div>
              )}

              {/* Saved Searches Info Alert bar if query matches */}
              {savedSearches.length > 0 && searchQuery && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 flex justify-between items-center" id="saved-searches-quickalert">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
                    <span>
                      Matching alert: You have a saved search tracking <strong>"{searchQuery}"</strong> queries.
                    </span>
                  </div>
                  <div className="flex gap-2">
                    {savedSearches
                      .filter((s) => s.query.toLowerCase() === searchQuery.toLowerCase())
                      .map((s) => (
                        <button
                          key={s.id}
                          onClick={() => onDeleteSearch(s.id)}
                          className="font-semibold underline text-amber-950 hover:text-amber-800 cursor-pointer text-[10px]"
                        >
                          Remove Monitor
                        </button>
                      ))}
                  </div>
                </div>
              )}

              {/* Kanban Columns View */}
              {viewStyle === "kanban" ? (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4" id="corp-kanban-board-grid">
                  {(["To Research", "Draft", "Review", "Approved"] as const).map((stage) => {
                    const stageItems = filteredItems.filter((i) => i.stage === stage);
                    return (
                      <div key={stage} className="bg-slate-100 rounded-xl p-3 space-y-3 min-h-[420px]" id={`kanban-stage-${stage.replace(/\s+/g, "")}`}>
                        <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                          <h4 className="text-xs font-semibold font-display text-slate-800 uppercase tracking-tight flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-900" />
                            {stage}
                          </h4>
                          <span className="text-[10px] font-bold font-mono px-1.5 py-0.5 rounded bg-white text-slate-500 border border-slate-200">
                            {stageItems.length}
                          </span>
                        </div>

                        <div className="space-y-3.5 max-h-[500px] overflow-y-auto pr-1" id={`items-corp-stage-${stage.replace(/\s+/g, "")}`}>
                          {stageItems.length === 0 ? (
                            <div className="text-center py-8 text-[11px] text-slate-400 font-medium">Empty Stage</div>
                          ) : (
                            stageItems.map((item) => (
                              <div
                                key={item.id}
                                id={`item-corp-card-${item.id}`}
                                onClick={() => handleItemClick(item)}
                                className={`p-3 bg-white border rounded-xl shadow-sm hover:shadow transition-all duration-200 cursor-pointer ${
                                  selectedItem?.id === item.id ? "border-slate-900 ring-1 ring-slate-900" : "border-slate-200"
                                }`}
                              >
                                <div className="flex justify-between items-start gap-2 mb-1.5">
                                  <span className={`text-[9px] font-semibold border rounded-full px-2 py-0.5 ${getSourceBadgeColor(item.source)}`}>
                                    {item.source}
                                  </span>
                                  {item.isPinned && (
                                    <span className="text-[9px] uppercase font-bold font-mono text-indigo-600 px-1 hover:underline">
                                      PIN
                                    </span>
                                  )}
                                </div>
                                <h5 className="text-xs font-semibold text-slate-800 line-clamp-1 mb-1 font-display leading-tight">{item.title}</h5>
                                <p className="text-[11px] text-slate-400 line-clamp-2 leading-normal mb-2.5">
                                  {item.content}
                                </p>

                                <div className="flex flex-wrap gap-1.5 mb-2">
                                  {item.tags.slice(0, 3).map((t) => (
                                    <span key={t} className="text-[9px] text-slate-500 bg-slate-50 hover:bg-slate-100 rounded px-1.5 py-0.2 select-none border border-slate-100">
                                      #{t}
                                    </span>
                                  ))}
                                </div>

                                <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono pt-1.5 border-t border-slate-50">
                                  <span>{new Date(item.created_at).toLocaleDateString()}</span>
                                  <span className="font-semibold text-slate-600">Conf: {(item.confidenceScore * 100).toFixed(0)}%</span>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* Flat Table List View */
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm" id="corp-flat-table-wrapper">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 font-mono uppercase text-[10px]">
                        <th className="p-3">Source Channel</th>
                        <th className="p-3">Normalized Title</th>
                        <th className="p-3">Lifecycle Stage</th>
                        <th className="p-3">Metadata Tags</th>
                        <th className="p-3">Created</th>
                        <th className="p-3 text-right">Confidence</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredItems.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center py-8 text-slate-400">
                            No records matching your filters.
                          </td>
                        </tr>
                      ) : (
                        filteredItems.map((item) => (
                          <tr
                            key={item.id}
                            id={`table-row-${item.id}`}
                            onClick={() => handleItemClick(item)}
                            className={`border-b border-slate-100 cursor-pointer hover:bg-slate-50 transition-colors ${
                              selectedItem?.id === item.id ? "bg-slate-50 font-medium" : ""
                            }`}
                          >
                            <td className="p-3">
                              <span className={`text-[9px] border rounded-full px-2 py-0.5 ${getSourceBadgeColor(item.source)}`}>
                                {item.source}
                              </span>
                            </td>
                            <td className="p-3">
                              <div className="font-semibold text-slate-800 truncate max-w-[240px]">{item.title}</div>
                              <div className="text-[10px] text-slate-400 truncate max-w-[240px]">{item.content}</div>
                            </td>
                            <td className="p-3">
                              <select
                                value={item.stage}
                                id={`select-stage-table-${item.id}`}
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) => handleStageChange(item.id, e.target.value as any)}
                                className="bg-slate-50 border border-slate-200 text-[11px] rounded px-1.5 py-0.5"
                              >
                                <option value="To Research">To Research</option>
                                <option value="Draft">Draft</option>
                                <option value="Review">Review</option>
                                <option value="Approved">Approved</option>
                              </select>
                            </td>
                            <td className="p-3">
                              <div className="flex flex-wrap gap-1">
                                {item.tags.slice(0, 2).map((t) => (
                                  <span key={t} className="text-[9px] text-slate-500 bg-slate-50 px-1 py-0.2 rounded">
                                    #{t}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="p-3 text-slate-500 font-mono text-[10px]">
                              {new Date(item.created_at).toLocaleDateString()}
                            </td>
                            <td className="p-3 text-right font-semibold text-slate-600 font-mono">
                              {(item.confidenceScore * 100).toFixed(0)}%
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* In-Depth Detail Console Panel (Right 1 Col) */}
            <div className="space-y-6" id="corporate-preview-console">
              {selectedItem ? (
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden" id="item-details-panel">
                  {/* Title & Provenance link */}
                  <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex justify-between items-start gap-4" id="details-pane-header">
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className={`text-[10px] font-semibold border rounded-full px-2.5 py-0.5 ${getSourceBadgeColor(selectedItem.source)}`}>
                          {selectedItem.source}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          Ref: {selectedItem.id}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold font-display text-slate-900 leading-snug">
                        {selectedItem.title}
                      </h3>
                    </div>
                    <a
                      href={selectedItem.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 text-slate-500 hover:text-slate-900 bg-white border border-slate-200 rounded hover:bg-slate-55 border-slate-200 shrink-0"
                      title="Open Original Provenance link"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>

                  {/* Body Content Details */}
                  <div className="p-4 space-y-4 text-xs" id="details-pane-content">
                    {/* Lifecycle stage toggler */}
                    <div className="flex justify-between items-center bg-slate-100 p-2.5 rounded-lg border border-slate-200">
                      <span className="font-semibold text-slate-700">Lifecycle Stage:</span>
                      <select
                        id="details-stage-selector"
                        value={selectedItem.stage}
                        onChange={(e) => handleStageChange(selectedItem.id, e.target.value as any)}
                        className="bg-white border border-slate-300 rounded px-2.5 py-1 text-xs text-slate-800 font-semibold focus:outline-none"
                      >
                        <option value="To Research">To Research</option>
                        <option value="Draft">Draft</option>
                        <option value="Review">Review</option>
                        <option value="Approved">Approved</option>
                      </select>
                    </div>

                    {/* Auto summary section */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-[10px] text-slate-400 uppercase tracking-wider font-mono">
                        <span>AI Document TL;DR Summary</span>
                        <div className="flex items-center gap-1.5 shrink-0" id="ai-fidelity-feedback">
                          <button
                            type="button"
                            onClick={() => setAiFeedback((prev) => ({ ...prev, [selectedItem.id]: "up" }))}
                            className={`p-0.5 rounded hover:bg-slate-100 ${
                              aiFeedback[selectedItem.id] === "up" ? "text-emerald-500" : "text-slate-400"
                            }`}
                          >
                            <ThumbsUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setAiFeedback((prev) => ({ ...prev, [selectedItem.id]: "down" }))}
                            className={`p-0.5 rounded hover:bg-slate-100 ${
                              aiFeedback[selectedItem.id] === "down" ? "text-rose-500" : "text-slate-400"
                            }`}
                          >
                            <ThumbsDown className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <blockquote className="p-3 border-l-2 border-indigo-500 bg-indigo-50/30 text-indigo-950 rounded-r-lg leading-relaxed italic text-xs">
                        "{selectedItem.summary}"
                      </blockquote>
                    </div>

                    {/* Bullets outline */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Fidelity Bullet Highlights</span>
                      <ul className="space-y-1.5 pl-4 list-disc text-slate-700 leading-relaxed">
                        {selectedItem.summaryPoints.map((pt, i) => (
                          <li key={i}>{pt}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Ingestion Payload */}
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Ingested Raw Ingest</span>
                      <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg text-[11px] text-slate-600 max-h-[120px] overflow-y-auto leading-relaxed font-mono">
                        {selectedItem.content}
                      </div>
                    </div>

                    {/* Extracted entities */}
                    {selectedItem.entities.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Extracted Key Entities (AI Layer)</span>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedItem.entities.map((ent, t) => (
                            <span key={t} className="px-2 py-0.5 rounded bg-slate-100 font-mono text-[10px] font-bold text-slate-800 border border-slate-200">
                              {ent}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Metadata tags */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono font-bold">Metadata Category Tags</span>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedItem.tags.map((tag) => (
                          <span key={tag} className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-[10px] flex items-center gap-1">
                            <Tag className="w-2.5 h-2.5 text-slate-400" /> #{tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* User annotations */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Internal User Annotations</span>
                      <textarea
                        id="user-annotations-box"
                        placeholder="Add personal draft comments, project assignees, or feedback context..."
                        value={selectedItem.userNotes || ""}
                        onChange={(e) => handleUpdateNotes(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-slate-900 focus:bg-white resize-none"
                        rows={3}
                      />
                    </div>

                    {/* Threaded discussion Comments Section */}
                    <div className="border-t border-slate-200 pt-4 space-y-3" id="discussion-comments-wrapper">
                      <div className="flex justify-between items-center text-[10px] text-slate-400 uppercase tracking-wider font-mono">
                        <span className="flex items-center gap-1">
                          <CheckSquare className="w-3.5 h-3.5 text-indigo-500" /> Linked Discussion & Task Assignee
                        </span>
                        <span>{comments.filter((c) => c.itemId === selectedItem.id).length} replies</span>
                      </div>

                      {/* Display replies list */}
                      <div className="space-y-3 max-h-[180px] overflow-y-auto pr-1" id="comments-timeline">
                        {comments.filter((c) => c.itemId === selectedItem.id).length === 0 ? (
                          <div className="text-center py-4 text-slate-400 italic">No comments. Initiate discussion above.</div>
                        ) : (
                          comments
                            .filter((c) => c.itemId === selectedItem.id)
                            .map((comment) => (
                              <div key={comment.id} className="p-2.5 rounded-lg border border-slate-100 bg-slate-50/50 space-y-1.5">
                                <div className="flex justify-between items-center text-[10px] text-slate-500">
                                  <div className="flex items-center gap-1.5">
                                    <span className={`w-4 h-4 rounded-full ${comment.avatarColor} text-[8px] text-white flex items-center justify-center font-bold`}>
                                      {comment.author.slice(0, 2).toUpperCase()}
                                    </span>
                                    <span className="font-bold text-slate-800">{comment.author}</span>
                                  </div>
                                  <span className="font-mono text-[9px]">{new Date(comment.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                </div>
                                <p className="text-[11px] text-slate-700 leading-normal">{comment.content}</p>

                                {/* Action Assignee block */}
                                {comment.assignee && (
                                  <div className="flex items-center justify-between text-[9px] bg-amber-50 border border-amber-100 text-amber-900 p-1.5 rounded">
                                    <span className="flex items-center gap-1">
                                      <ClipboardList className="w-3 h-3 text-amber-600" />
                                      Task: <strong>{comment.assignee}</strong>
                                    </span>
                                    <span>Due: {comment.dueDate ? new Date(comment.dueDate).toLocaleDateString() : "N/A"}</span>
                                    <button
                                      type="button"
                                      onClick={() => onUpdateComment(comment.id, { isResolved: !comment.isResolved })}
                                      className={`px-1 rounded-sm select-none font-bold ${
                                        comment.isResolved ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800 hover:bg-amber-200"
                                      }`}
                                    >
                                      {comment.isResolved ? "COMPLETED" : "RESOLVE"}
                                    </button>
                                  </div>
                                )}
                              </div>
                            ))
                        )}
                      </div>

                      {/* Add comment form */}
                      <form onSubmit={handleCommentSubmit} className="space-y-2 pt-2 border-t border-slate-100">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            required
                            id="comment-input"
                            value={newCommentText}
                            onChange={(e) => setNewCommentText(e.target.value)}
                            placeholder="Add thread reply or task spec..."
                            className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-slate-900 focus:bg-white"
                          />
                          <button
                            type="submit"
                            className="p-1.5 bg-slate-900 rounded-lg text-white hover:bg-slate-800 cursor-pointer"
                          >
                            <Send className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Action parameters checkbox */}
                        <div className="flex items-center gap-2">
                          <label className="flex items-center gap-1 text-[10px] text-slate-500 font-medium cursor-pointer">
                            <input
                              type="checkbox"
                              checked={isTaskMode}
                              onChange={(e) => setIsTaskMode(e.target.checked)}
                              className="rounded border-slate-300 text-slate-905"
                            />
                            Convert to Action Task Assignment
                          </label>
                        </div>

                        {isTaskMode && (
                          <div className="grid grid-cols-2 gap-2 p-2 bg-slate-55 border border-slate-200 rounded-lg text-[10px]">
                            <div className="space-y-1">
                              <label className="text-slate-400 font-bold block">ASSIGNEE PARTY</label>
                              <input
                                type="text"
                                value={taskAssignee}
                                onChange={(e) => setTaskAssignee(e.target.value)}
                                placeholder="e.g. Richard Finance"
                                className="w-full bg-white border border-slate-200 rounded px-1.5 py-1 text-[10px]"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-slate-400 font-bold block">CALCULATED DUE DATE</label>
                              <input
                                type="date"
                                value={taskDueDate}
                                onChange={(e) => setTaskDueDate(e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded px-1.5 py-1 text-[10px]"
                              />
                            </div>
                          </div>
                        )}
                      </form>
                    </div>

                    {/* Delete item button */}
                    <div className="border-t border-slate-200 pt-3 flex justify-between">
                      <button
                        type="button"
                        id="btn-pin-item"
                        onClick={() => {
                          onUpdateItem(selectedItem.id, { isPinned: !selectedItem.isPinned });
                          setSelectedItem((prev) => ({ ...prev!, isPinned: !prev!.isPinned }));
                        }}
                        className={`px-3 py-1.5 border rounded-lg font-semibold cursor-pointer transition-all ${
                          selectedItem.isPinned
                            ? "border-violet-500 text-violet-600 bg-violet-50"
                            : "border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {selectedItem.isPinned ? "Unpin from Boards" : "Pin of Boards"}
                      </button>

                      <button
                        type="button"
                        id="btn-delete-item"
                        onClick={() => {
                          const conf = window.confirm(`Permanently wipe '${selectedItem.title}' from this index?`);
                          if (conf) {
                            onDeleteItem(selectedItem.id);
                            setSelectedItem(items.find((i) => i.id !== selectedItem.id) || null);
                          }
                        }}
                        className="px-3 py-1.5 border border-rose-200 text-rose-600 hover:bg-rose-50 rounded-lg font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Purge Index Object
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-400 font-medium tracking-wide">
                  <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  Select metadata card block on the left to reveal index schema, summary highlights, and conversation tracks.
                </div>
              )}

              {/* Reset seed details helper */}
              <div className="p-3 bg-slate-100 border border-slate-200 rounded-xl text-center text-[10px] text-slate-500 flex justify-between items-center uppercase tracking-wide">
                <span>INDEX SYNC STATS OK</span>
                <button
                  type="button"
                  id="btn-reset-db-corp"
                  onClick={() => {
                    const confirmRes = window.confirm("Restore entire seed database representing multiapp syncs?");
                    if (confirmRes) {
                      onResetDB();
                      alert("Database restored.");
                    }
                  }}
                  className="px-2 py-1 bg-white hover:bg-slate-50 rounded border border-slate-200 text-slate-600 font-semibold cursor-pointer text-[9px]"
                >
                  Restore Seeds
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Chronological Timeline Log */}
        {activeTab === "timeline" && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6" id="timeline-tab-wrapper">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-display font-semibold text-slate-900">Chronology decision timeline stream</h3>
                <p className="text-xs text-slate-500">
                  Cross-app event feed (Slack messages, attachments, Google Doc revisions, emails) in chronological sorting.
                </p>
              </div>
              <span className="text-xs font-mono text-slate-500 bg-slate-100 px-3 py-1 rounded border border-slate-200">
                Tracking: {items.length} Knowledge events
              </span>
            </div>

            <div className="relative border-l-2 border-slate-200 ml-4 space-y-8 py-2" id="chronology-stream">
              {items.map((item, index) => {
                const itemComments = comments.filter((c) => c.itemId === item.id);
                return (
                  <div key={item.id} className="relative pl-8" id={`timeline-event-${item.id}`}>
                    {/* Circle timeline anchor */}
                    <div className="absolute -left-[11px] top-1.5 w-5 h-5 rounded-full bg-slate-950 border-4 border-slate-50 flex items-center justify-center text-white" />

                    <div className="space-y-1.5 max-w-3xl">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono text-slate-400">{new Date(item.created_at).toLocaleString()}</span>
                        <span className="text-slate-300">•</span>
                        <span className={`text-[9px] border rounded px-2 py-0.2 ${getSourceBadgeColor(item.source)} font-semibold`}>
                          {item.source}
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="text-slate-600 font-medium">Stage: {item.stage}</span>
                      </div>
                      <h4 className="text-sm font-semibold text-slate-900 font-display">{item.title}</h4>
                      <p className="text-xs text-slate-600 leading-relaxed font-mono bg-slate-50 hover:bg-slate-100 p-3 rounded-lg border border-slate-200 max-w-2xl">
                        {item.content}
                      </p>

                      <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
                        {item.entities.length > 0 && (
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] text-slate-400">Entities:</span>
                            {item.entities.slice(0, 2).map((ent) => (
                              <span key={ent} className="text-[9px] bg-slate-100 text-slate-800 px-1.5 py-0.2 rounded font-mono font-bold">
                                {ent}
                              </span>
                            ))}
                          </div>
                        )}
                        {itemComments.length > 0 && (
                          <span className="text-slate-400 text-[10px]">
                            {itemComments.length} active discussion comment threads
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 3: Connectors Setup */}
        {activeTab === "integrations" && (
          <div className="space-y-6" id="connectors-tab-wrapper">
            {/* Live OAuth active synchronization interface */}
            <WorkspaceSyncManager onRefreshIndex={onRefreshIndex} />

            {/* Simulated environment connectors mapping */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-display font-semibold text-slate-900">Sandbox Playground Connectors</h3>
                <p className="text-xs text-slate-500">
                  Quick-toggle simulated index feeds across typical SaaS and team communication streams.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="connectors-mesh">
                {integrations.map((item) => {
                  const isConnected = item.status === "connected";
                  const isWarning = item.status === "reauthorize";
                  return (
                    <div
                      key={item.id}
                      id={`connector-mesh-${item.id}`}
                      className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                        isConnected
                          ? "border-slate-200 bg-white"
                          : isWarning
                          ? "border-amber-300 bg-amber-50/10"
                          : "border-slate-100 bg-slate-50/50 opacity-60"
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-3">
                            <span className="p-2.5 bg-slate-100 text-slate-800 rounded-lg text-xs font-mono font-bold uppercase select-none">
                              {item.name.slice(0, 2)}
                            </span>
                            <div>
                              <h4 className="text-xs font-semibold text-slate-800 font-display">{item.name}</h4>
                              <span className="text-[10px] text-slate-400 uppercase font-mono">{item.category}</span>
                            </div>
                          </div>
                          <span
                            className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full ${
                              isConnected
                                ? "bg-emerald-100 text-emerald-800"
                                : isWarning
                                ? "bg-amber-100 text-amber-800"
                                : "bg-slate-200 text-slate-600"
                            }`}
                          >
                            {item.status.toUpperCase()}
                          </span>
                        </div>

                        <div className="text-xs text-slate-500 leading-relaxed space-y-1 pt-1 font-mono">
                          {isConnected ? (
                            <>
                              <div className="flex justify-between">
                                <span>Total Index records:</span>
                                <strong className="text-slate-800">{item.itemCount} objects</strong>
                              </div>
                              <div className="flex justify-between">
                                <span>Sync loop state:</span>
                                <span>{item.lastSynced || "Active"}</span>
                              </div>
                            </>
                          ) : isWarning ? (
                            <div className="text-amber-800 flex items-center gap-1 text-[10px]">
                              <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" /> Token expired. Please reauthorize connector connection.
                            </div>
                          ) : (
                            <div className="text-slate-400 italic text-[11px]">Sync interface disabled. Ready for OAUTH connect scope.</div>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        id={`btn-toggle-conn-${item.id}`}
                        onClick={() => onToggleIntegration(item.id)}
                        className={`w-full text-center py-2 rounded-lg font-semibold text-xs mt-5 cursor-pointer transition-colors ${
                          isConnected
                            ? "bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200"
                            : isWarning
                            ? "bg-amber-500 hover:bg-amber-600 text-white shadow"
                            : "bg-slate-900 hover:bg-slate-800 text-white shadow"
                        }`}
                      >
                        {isConnected ? "Deactivate API Connector" : isWarning ? "Reauthorize Token" : "Activate OAuth Sync"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Compliance & Security Vault */}
        {activeTab === "compliance" && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6" id="compliance-tab-wrapper">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-display font-semibold text-slate-900">Enterprise Compliance Activity audit logs</h3>
                <p className="text-xs text-slate-500">
                  Granular role-based audit trail tracking user SSO access, item deletions, export bundles, and stage modifications for legal holds.
                </p>
              </div>
              <button
                type="button"
                id="btn-export-audit-csv"
                onClick={handleExportCSV}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow"
              >
                <Download className="w-4 h-4" /> Export CSV Audit Log
              </button>
            </div>

            <div className="bg-slate-950 text-slate-350 border border-slate-800 rounded-xl overflow-hidden font-mono" id="audit-logs-terminal-viewport">
              <div className="bg-slate-900 border-b border-slate-800 px-4 py-2 flex justify-between text-[10px] uppercase font-bold text-slate-400">
                <span>SYSTEM LOG MONITOR — K_AUDIT_DAEMON_v0.9</span>
                <span className="text-emerald-400">● LIVE CONNECTION OK</span>
              </div>
              <div className="p-4 space-y-3.5 max-h-[360px] overflow-y-auto text-xs leading-relaxed" id="audit-logs-output">
                {logs.map((log) => (
                  <div key={log.id} className="hover:bg-slate-900/50 py-1 px-2 rounded transition-colors" id={`log-event-${log.id}`}>
                    <div className="flex flex-wrap items-center gap-2 text-slate-500 text-[10px]">
                      <span>[{new Date(log.timestamp).toISOString()}]</span>
                      <span className="text-indigo-400 font-bold">{log.ipAddress}</span>
                      <span className="text-slate-300">•</span>
                      <span className="text-slate-400 font-bold">{log.user}</span>
                    </div>
                    <div className="text-slate-100 font-semibold text-[11px] mt-0.5">
                      Action flag: <span className="text-amber-300 font-bold uppercase">{log.action}</span>
                    </div>
                    <div className="text-slate-400 text-[11px] leading-tight ml-2 border-l border-slate-800 pl-2">
                      {log.details}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
