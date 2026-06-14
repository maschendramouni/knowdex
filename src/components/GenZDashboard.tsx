import React, { useState, useRef, useEffect } from "react";
import {
  Sparkles,
  Zap,
  Flame,
  Palette,
  Layout,
  Share2,
  Trash2,
  CheckCircle,
  Plus,
  HelpCircle,
  FolderPlus,
  Compass,
  Layers,
  Award,
  Video,
  FileCheck,
  RotateCcw
} from "lucide-react";
import { KnowledgeObject, GamificationBadge, GamificationMission, Integration } from "../types";

interface GenZDashboardProps {
  items: KnowledgeObject[];
  badges: GamificationBadge[];
  missions: GamificationMission[];
  streak: { count: number; lastActive: string; history: string[] };
  onUpdateItem: (id: string, updates: Partial<KnowledgeObject>) => void;
  onDeleteItem: (id: string) => void;
  onAddCapturedItem: (title: string, content: string, source: string, tags: string[], colorLabel: string) => void;
  onResetDB: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

export default function GenZDashboard({
  items,
  badges,
  missions,
  streak,
  onUpdateItem,
  onDeleteItem,
  onAddCapturedItem,
  onResetDB,
  searchQuery,
  setSearchQuery,
}: GenZDashboardProps) {
  // Tabs: "canvas" (Infinite Moodboard), "pinboard" (Grid layout of tiles), "gamify" (Streaks & Achievements)
  const [activeTab, setActiveTab] = useState<"canvas" | "pinboard" | "gamify">("canvas");
  
  // Custom templates aspect ratio filters: "free" | "9:16" | "1:1"
  const [aspectRatioPreset, setAspectRatioPreset] = useState<"free" | "9:16" | "1:1">("free");
  
  // Hover & selection states
  const [activeResizingId, setActiveResizingId] = useState<string | null>(null);
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  // Reaction trackers local states (simulated collaboration sync)
  const [localReactions, setLocalReactions] = useState<Record<string, { likes: number; fire: number; reacted: boolean }>>({});

  // Floating quick capture form states
  const [showQuickForm, setShowQuickForm] = useState(false);
  const [quickTitle, setQuickTitle] = useState("");
  const [quickContent, setQuickContent] = useState("");
  const [quickColor, setQuickColor] = useState("rose");
  const [quickTags, setQuickTags] = useState("");

  const canvasRef = useRef<HTMLDivElement>(null);

  // Initialize simulated reaction points for seed items
  useEffect(() => {
    const init: Record<string, { likes: number; fire: number; reacted: boolean }> = {};
    items.forEach((it) => {
      init[it.id] = {
        likes: Math.floor(Math.random() * 12 + 2),
        fire: Math.floor(Math.random() * 8 + 1),
        reacted: false,
      };
    });
    setLocalReactions(init);
  }, [items.length]);

  const handleReact = (id: string, type: "likes" | "fire") => {
    setLocalReactions((prev) => {
      const current = prev[id] || { likes: 0, fire: 0, reacted: false };
      return {
        ...prev,
        [id]: {
          ...current,
          [type]: current[type] + 1,
          reacted: true,
        },
      };
    });
  };

  // Draggable Coordinate Logic for Infinite Moodboard Canvas
  const handleMouseDown = (e: React.MouseEvent, item: KnowledgeObject) => {
    if (activeResizingId) return; // ignore drag during resize triggers
    setDraggedItemId(item.id);
    setOffset({
      x: e.clientX - (item.x || 100),
      y: e.clientY - (item.y || 100),
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggedItemId) return;
    const item = items.find((it) => it.id === draggedItemId);
    if (!item) return;

    let newX = e.clientX - offset.x;
    let newY = e.clientY - offset.y;

    // Bounds limit checking
    if (canvasRef.current) {
      const bounds = canvasRef.current.getBoundingClientRect();
      const parentWidth = bounds.width;
      const parentHeight = bounds.height;
      
      newX = Math.max(10, Math.min(newX, parentWidth - (item.w || 280) - 10));
      newY = Math.max(10, Math.min(newY, parentHeight - (item.h || 220) - 10));
    }

    onUpdateItem(draggedItemId, { x: newX, y: newY });
  };

  const handleMouseUp = () => {
    setDraggedItemId(null);
  };

  // Corner Resize Handler
  const startResizing = (e: React.MouseEvent, itemId: string) => {
    e.stopPropagation();
    setActiveResizingId(itemId);
  };

  useEffect(() => {
    const stopResizingGlobal = () => {
      setActiveResizingId(null);
    };
    window.addEventListener("mouseup", stopResizingGlobal);
    return () => window.removeEventListener("mouseup", stopResizingGlobal);
  }, []);

  const handleResizeMove = (e: React.MouseEvent) => {
    if (!activeResizingId) return;
    const item = items.find((it) => it.id === activeResizingId);
    if (!item) return;

    const currentWidth = item.w || 280;
    const currentHeight = item.h || 220;
    const currentX = item.x || 100;
    const currentY = item.y || 100;

    let newW = e.clientX - currentX;
    let newH = e.clientY - currentY;

    // Constrain aspect ratio if preset selected
    if (aspectRatioPreset === "1:1") {
      newW = Math.max(160, Math.min(newW, 450));
      newH = newW;
    } else if (aspectRatioPreset === "9:16") {
      newW = Math.max(150, Math.min(newW, 350));
      newH = Math.floor(newW * 1.77);
    } else {
      newW = Math.max(180, Math.min(newW, 550));
      newH = Math.max(150, Math.min(newH, 450));
    }

    onUpdateItem(activeResizingId, { w: newW, h: newH });
  };

  const executeAddQuickItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickContent) return;

    const tagsArr = quickTags
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0);

    onAddCapturedItem(quickTitle || "Creator Note Block", quickContent, "Clipboard", tagsArr, quickColor);

    setQuickTitle("");
    setQuickContent("");
    setQuickTags("");
    setShowQuickForm(false);
  };

  // Text alignment helper matching color labels for borders & glow values
  const getColorClasses = (color?: string) => {
    switch (color) {
      case "rose":
        return "border-rose-500 bg-slate-950/90 glow-rose text-rose-200 border-t-4";
      case "green":
        return "border-emerald-500 bg-slate-950/90 glow-green text-emerald-200 border-t-4";
      case "purple":
        return "border-violet-500 bg-slate-950/90 glow-purple text-violet-200 border-t-4";
      case "amber":
        return "border-amber-500 bg-slate-950/90 glow-amber text-amber-200 border-t-4";
      case "blue":
        return "border-cyan-500 bg-slate-950/90 text-cyan-200 border-t-4";
      default:
        return "border-slate-800 bg-slate-950/90 text-slate-200 border-t-4 bg-slate-900";
    }
  };

  const getSourceIcon = (source: string) => {
    switch (source.toLowerCase()) {
      case "drive":
      case "google drive":
        return "📁 Google Drive";
      case "slack":
        return "💬 Slack Hub";
      case "gmail":
        return "✉️ Mail Index";
      case "figma":
        return "🎨 Figma Draft";
      case "instagram":
        return "📸 Instagram Shot";
      default:
        return "📎 Clipped Asset";
    }
  };

  // Filter items matching general search query
  const filteredItems = items.filter((it) => {
    const q = searchQuery.toLowerCase();
    return (
      it.title.toLowerCase().includes(q) ||
      it.content.toLowerCase().includes(q) ||
      it.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 font-sans relative overflow-hidden" id="genz-workspace">
      {/* Visual cybernetic decorative elements */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-rose-500/5 rounded-full blur-3xl animate-ambient" />
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl animate-ambient" style={{ animationDelay: "4s" }} />

      {/* Workspace Header */}
      <header className="sticky top-0 z-20 glass-panel border-b border-slate-800/80 px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4" id="genz-header">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-500 via-purple-500 to-indigo-500 flex items-center justify-center font-display font-black text-xl italic select-none shadow-lg glow-rose text-white">
            X
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-display font-medium text-white tracking-wide">KNOWDEX Studio</h2>
              <span className="text-[10px] uppercase font-bold tracking-widest font-mono bg-rose-500 text-white px-2 py-0.5 rounded-full shadow-sm">
                CREATIVE
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">Draggable moodboard boards & creator assets</p>
          </div>
        </div>

        {/* Studio Tabs */}
        <div className="flex items-center gap-2" id="studio-tab-controls">
          <button
            type="button"
            id="tab-canvas"
            onClick={() => setActiveTab("canvas")}
            className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === "canvas" ? "bg-white text-slate-950 font-bold" : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
            }`}
          >
            <Palette className="w-3.5 h-3.5" /> Infinite Board
          </button>
          <button
            type="button"
            id="tab-pinboard"
            onClick={() => setActiveTab("pinboard")}
            className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === "pinboard" ? "bg-white text-slate-950 font-bold" : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
            }`}
          >
            <Layout className="w-3.5 h-3.5" /> Grids & Tiles
          </button>
          <button
            type="button"
            id="tab-gamify"
            onClick={() => setActiveTab("gamify")}
            className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === "gamify" ? "bg-white text-slate-950 font-bold" : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-amber-400" /> Quest & Streaks ({streak.count}🔥)
          </button>
        </div>
      </header>

      {/* Main Studio Console Content */}
      <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6 relative z-10" id="genz-main-content">
        {/* Streak and Exp progress summary chip */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 glass-panel rounded-2xl border border-slate-800" id="studio-status-strip">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 bg-rose-500/10 border border-rose-500/20 px-3.5 py-1.5 rounded-full text-rose-400 text-xs font-bold" id="streak-meter">
              <Flame className="w-4 h-4 text-rose-500 animate-pulse" /> Capture Streak: {streak.count} days!
            </div>
            <div className="hidden md:flex items-center gap-2 text-xs font-mono text-slate-400">
              <span>Next reward milestone:</span>
              <span className="text-yellow-400 font-bold">500 Exp (Canva Pro Presets)</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative shrink-0">
              <input
                id="search-input-creative"
                type="text"
                placeholder="Lookup clips on board..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-900/80 border border-slate-800 rounded-full px-4 py-1.5 pl-10 text-xs focus:outline-none focus:border-rose-400 w-[180px] md:w-[240px] text-white"
              />
              <span className="absolute left-3.5 top-2.5 text-slate-500 text-xs">🔍</span>
            </div>
            <button
              type="button"
              id="btn-trigger-quickform"
              onClick={() => setShowQuickForm(!showQuickForm)}
              className="px-4 py-1.5 rounded-full bg-gradient-to-r from-rose-500 to-indigo-500 hover:opacity-95 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-lg text-white"
            >
              <Plus className="w-3.5 h-3.5 animate-spin" /> Canvas Clip
            </button>
          </div>
        </div>

        {/* Quick Ingest Floating Clip Builder */}
        {showQuickForm && (
          <div className="glass-panel text-white rounded-2xl border border-rose-500/30 p-5 max-w-md mx-auto space-y-4 shadow-xl glow-rose" id="genz-clip-form">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <h4 className="font-display font-medium text-xs text-white flex items-center gap-2">
                <FolderPlus className="w-4 h-4 text-rose-400" /> Clipboard / Screenshot ingest channel
              </h4>
              <button
                type="button"
                onClick={() => setShowQuickForm(false)}
                className="text-slate-400 hover:text-slate-250 text-xs"
              >
                Close
              </button>
            </div>

            <form onSubmit={executeAddQuickItem} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-[9px] uppercase font-mono text-slate-400">Title accent</label>
                <input
                  type="text"
                  required
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                  placeholder="e.g. Kyoto neon lookbook"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2 text-white focus:outline-none focus:border-rose-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] uppercase font-mono text-slate-400">Content / OCR caption / Clip string</label>
                <textarea
                  required
                  value={quickContent}
                  onChange={(e) => setQuickContent(e.target.value)}
                  placeholder="Paste clipboard texts, color variable numbers (#00FF00) or image notes..."
                  rows={3}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2 text-slate-200 focus:outline-none focus:border-rose-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-mono text-slate-400">Label edge theme</label>
                  <select
                    value={quickColor}
                    onChange={(e) => setQuickColor(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-2 text-slate-300 focus:outline-none"
                  >
                    <option value="rose">Acid Strawberry (Rose)</option>
                    <option value="purple">Electric Grape (Purple)</option>
                    <option value="green">Hyper Acid (Green)</option>
                    <option value="amber">Warm Volt (Amber)</option>
                    <option value="blue">Neon Ocean (Blue)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-mono text-slate-400">Tags (comma split)</label>
                  <input
                    type="text"
                    value={quickTags}
                    onChange={(e) => setQuickTags(e.target.value)}
                    placeholder="e.g. inspo, glow-ui"
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2 text-white focus:outline-none focus:border-rose-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-gradient-to-r from-rose-500 via-purple-500 to-indigo-500 hover:opacity-90 font-bold rounded-lg text-white text-xs select-none shadow hover:scale-[1.01] transition-transform"
              >
                Synthesize Into Creative Stack
              </button>
            </form>
          </div>
        )}

        {/* Tab 1: Infinite Moodboard & Drag Canvas */}
        {activeTab === "canvas" && (
          <div className="space-y-4" id="infinite-canvas-tab-wrapper">
            {/* Canvas configurations / aspect ratio buttons */}
            <div className="flex items-center justify-between text-xs font-mono text-slate-400 border-b border-slate-800 pb-3" id="canvas-config-toolbar">
              <div className="flex items-center gap-3">
                <Layers className="w-4 h-4 text-slate-500" />
                <span>Infinite Moodboard Presets:</span>
                <div className="flex bg-slate-900 rounded-full p-0.5 border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setAspectRatioPreset("free")}
                    className={`px-3 py-1 rounded-full text-[10px] cursor-pointer font-semibold ${
                      aspectRatioPreset === "free" ? "bg-white text-slate-950 font-bold" : "text-slate-400"
                    }`}
                  >
                    Free Layout
                  </button>
                  <button
                    type="button"
                    onClick={() => setAspectRatioPreset("1:1")}
                    className={`px-3 py-1 rounded-full text-[10px] cursor-pointer font-semibold ${
                      aspectRatioPreset === "1:1" ? "bg-rose-500 text-white font-bold" : "text-slate-400"
                    }`}
                  >
                    1:1 Insta Grid
                  </button>
                  <button
                    type="button"
                    onClick={() => setAspectRatioPreset("9:16")}
                    className={`px-3 py-1 rounded-full text-[10px] cursor-pointer font-semibold ${
                      aspectRatioPreset === "9:16" ? "bg-indigo-500 text-white font-bold" : "text-slate-400"
                    }`}
                  >
                    9:16 TikTok specs
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-[11px] text-slate-400">Collaborator Presence: maschendra.ramouni@gmail.com</span>
              </div>
            </div>

            {/* Draggable Viewport Stage */}
            <div
              ref={canvasRef}
              onMouseMove={draggedItemId ? handleMouseMove : activeResizingId ? handleResizeMove : undefined}
              onMouseUp={handleMouseUp}
              className="w-full h-[620px] bg-slate-950 rounded-2xl border border-slate-800/80 relative overflow-hidden select-none bg-[radial-gradient(#1e293b_1px,transparent_1px)] bg-[size:20px_20px]"
              id="moodboard-interactive-canvas"
            >
              <div className="absolute top-4 left-4 text-[10px] font-mono text-slate-500 bg-slate-900 border border-slate-800 px-2 py-1 rounded">
                DRAG ITEMS BY THE EDGES • RESIZE VIA THE LOWER-RIGHT CORNERS
              </div>

              {filteredItems.length === 0 ? (
                <div className="absolute inset-0 flex flex-col justify-center items-center text-slate-500">
                  <Layers className="w-12 h-12 text-slate-700 animate-bounce mb-3" />
                  <p className="font-display font-medium text-sm">Workspace index empty.</p>
                  <p className="text-xs">Add standard web clips above to seed objects.</p>
                </div>
              ) : (
                filteredItems.map((item) => {
                  const reactions = localReactions[item.id] || { likes: 0, fire: 0, reacted: false };
                  
                  // Setup size values matching ratios or custom specs
                  let finalW = item.w || 280;
                  let finalH = item.h || 220;

                  if (aspectRatioPreset === "1:1") {
                    finalH = finalW;
                  } else if (aspectRatioPreset === "9:16") {
                    finalH = Math.floor(finalW * 1.77);
                  }

                  return (
                    <div
                      key={item.id}
                      id={`moodboard-canvas-card-${item.id}`}
                      onMouseDown={(e) => handleMouseDown(e, item)}
                      style={{
                        position: "absolute",
                        left: `${item.x || 100}px`,
                        top: `${item.y || 100}px`,
                        width: `${finalW}px`,
                        height: `${finalH}px`,
                        cursor: draggedItemId === item.id ? "grabbing" : "grab",
                        zIndex: draggedItemId === item.id || activeResizingId === item.id ? 50 : 10,
                      }}
                      className={`rounded-xl border transition-shadow focus-within:ring-2 focus-within:ring-rose-500/80 flex flex-col justify-between overflow-hidden ${getColorClasses(
                        item.colorLabel
                      )}`}
                    >
                      {/* Card Header metadata */}
                      <div className="p-3 bg-slate-900/50 border-b border-slate-850 flex justify-between items-center text-[10px] uppercase font-mono text-slate-400">
                        <span>{getSourceIcon(item.source)}</span>
                        <span>{new Date(item.created_at).toLocaleDateString()}</span>
                      </div>

                      {/* Card Middle Texts */}
                      <div className="p-3.5 flex-1 overflow-y-auto space-y-2 text-left" id={`canvas-body-${item.id}`}>
                        <h4 className="text-xs font-bold text-white font-display uppercase tracking-wide leading-tight group-hover:text-rose-400">
                          {item.title}
                        </h4>
                        <p className="text-[10px] text-slate-300 leading-normal font-sans line-clamp-3">
                          {item.content}
                        </p>

                        <div className="flex flex-wrap gap-1">
                          {item.tags.map((t) => (
                            <span key={t} className="text-[9px] text-rose-300 bg-rose-500/10 px-1.5 py-0.2 rounded border border-rose-500/20">
                              #{t}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Interactions foot block */}
                      <div className="p-2.5 bg-slate-900 border-t border-slate-850 flex justify-between items-center" onMouseDown={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-1.5">
                          {/* Heart like button */}
                          <button
                            type="button"
                            onClick={() => handleReact(item.id, "likes")}
                            className="bg-slate-800 hover:bg-slate-700 p-1 rounded text-[10px] flex items-center gap-1 text-slate-200 cursor-pointer"
                          >
                            <span>❤️</span> <span>{reactions.likes}</span>
                          </button>

                          {/* Fire button */}
                          <button
                            type="button"
                            onClick={() => handleReact(item.id, "fire")}
                            className="bg-slate-800 hover:bg-slate-700 p-1 rounded text-[10px] flex items-center gap-1 text-slate-200 cursor-pointer"
                          >
                            <span>🔥</span> <span>{reactions.fire}</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (window.confirm("Purge index item from freeform canvas?")) {
                              onDeleteItem(item.id);
                            }
                          }}
                          className="p-1 hover:bg-slate-800 rounded text-slate-450 hover:text-rose-400 cursor-pointer"
                          title="Purge Object"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Absolute corner Resizing Handle anchor */}
                      <div
                        onMouseDown={(e) => startResizing(e, item.id)}
                        className="absolute right-0 bottom-0 w-3.5 h-3.5 bg-rose-500/60 hover:bg-rose-500 cursor-se-resize rounded-tl-lg"
                        title="Drag to Resize Tile"
                      />
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Tile grids View (Flat Cards Layout) */}
        {activeTab === "pinboard" && (
          <div className="space-y-4" id="pinboard-grid-wrapper">
            <div className="border-b border-slate-800 pb-3">
              <h3 className="text-base font-display font-medium text-white">Visual Grid Index of Tiles</h3>
              <p className="text-xs text-slate-400">
                Grid bento configuration mapping media content blocks, Instagram assets, and Figma specifications grouped by acid colors.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4" id="pinboard-bento-grid">
              {filteredItems.map((item) => {
                const reactions = localReactions[item.id] || { likes: 0, fire: 0, reacted: false };
                return (
                  <div
                    key={item.id}
                    id={`pinboard-grid-card-${item.id}`}
                    className={`rounded-2xl border overflow-hidden flex flex-col justify-between hover:-translate-y-0.5 transition-transform ${getColorClasses(
                      item.colorLabel
                    )}`}
                  >
                    <div>
                      <div className="p-3 bg-slate-900 border-b border-slate-850 flex justify-between text-[10px] text-slate-400 font-mono">
                        <span>{getSourceIcon(item.source)}</span>
                        <span>CONF: {(item.confidenceScore * 100).toFixed(0)}%</span>
                      </div>

                      <div className="p-4 space-y-2.5 text-left">
                        <h4 className="text-xs font-bold text-white uppercase font-display leading-tight">{item.title}</h4>
                        <blockquote className="p-2.5 border-l border-rose-500/50 bg-rose-500/5 text-[11px] text-rose-200 rounded-r italics leading-relaxed">
                          "{item.summary}"
                        </blockquote>
                        <p className="text-[11px] text-slate-350 leading-relaxed font-mono truncate-3-lines">
                          {item.content}
                        </p>
                      </div>
                    </div>

                    <div className="p-3 bg-slate-900 border-t border-slate-850 flex justify-between items-center">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleReact(item.id, "likes")}
                          className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-white flex gap-1 select-none cursor-pointer"
                        >
                          👍 {reactions.likes}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReact(item.id, "fire")}
                          className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-white flex gap-1 select-none cursor-pointer"
                        >
                          🔥 {reactions.fire}
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm("Purge index clip?")) {
                            onDeleteItem(item.id);
                          }
                        }}
                        className="text-xs hover:text-rose-400 px-1 cursor-pointer"
                      >
                        Purge
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 3: Quest, Streaks & Gamification */}
        {activeTab === "gamify" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="gamify-tab-wrapper">
            {/* Missions List */}
            <div className="glass-panel rounded-2xl border border-slate-800 p-6 space-y-6" id="missions-panel">
              <div className="border-b border-indigo-900/50 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="text-base font-display font-medium text-white">Daily Studio Quests</h3>
                  <p className="text-xs text-slate-400">Complete challenges to multiplier your storage index ceilings and unlock pro templates.</p>
                </div>
                <Award className="w-5 h-5 text-indigo-400 animate-bounce" />
              </div>

              <div className="space-y-4" id="missions-list">
                {missions.map((mission) => (
                  <div key={mission.id} className="p-4 rounded-xl border border-slate-800 bg-slate-900/50 space-y-3" id={`mission-item-${mission.id}`}>
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-xs font-bold text-white font-display uppercase tracking-wider">{mission.title}</h4>
                        <p className="text-[11px] text-slate-400">{mission.description}</p>
                      </div>
                      <span className="text-[10px] font-mono text-indigo-400 font-bold bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-full">
                        {mission.reward}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono">
                        <span>Progress Metric:</span>
                        <span>{Math.floor(mission.progress * 100)}%</span>
                      </div>
                      <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-850">
                        <div
                          className="bg-indigo-500 h-full rounded-full transition-all duration-300"
                          style={{ width: `${mission.progress * 100}%` }}
                        />
                      </div>
                    </div>

                    {mission.isCompleted && (
                      <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 py-1 px-2.5 rounded-lg w-max">
                        <CheckCircle className="w-3.5 h-3.5" /> EXP CLAIMED
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Achievements Badges */}
            <div className="glass-panel rounded-2xl border border-slate-800 p-6 space-y-6" id="achievements-panel">
              <div className="border-b border-rose-900/50 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="text-base font-display font-medium text-white">Archivist Badges Unlocked</h3>
                  <p className="text-xs text-slate-400">Achievements milestones unlocked via continuous asset index logging.</p>
                </div>
                <Award className="w-5 h-5 text-rose-400" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="badges-unlocked-grid">
                {badges.map((badge) => {
                  const isLocked = !badge.unlockedAt;
                  return (
                    <div
                      key={badge.id}
                      id={`badge-cell-${badge.id}`}
                      className={`p-4 rounded-xl border flex gap-3 items-center ${
                        isLocked
                          ? "border-slate-900 bg-slate-950/40 opacity-40"
                          : "border-slate-800 bg-slate-900/40 glow-rose text-white"
                      }`}
                    >
                      <div className={`p-2.5 rounded-lg shrink-0 ${isLocked ? "bg-slate-900 text-slate-500" : "bg-rose-500/10 text-rose-400"}`}>
                        <Award className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold font-display uppercase tracking-wider">{badge.title}</h4>
                        <p className="text-[10px] text-slate-400 leading-normal">{badge.description}</p>
                        {!isLocked && (
                          <span className="text-[9px] font-mono text-emerald-400 font-bold block mt-1 hover:underline">
                            UNLOCKED: {badge.unlockedAt}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Sync Controls / developer credentials info warning */}
        <div className="p-4 glass-panel border border-slate-800 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs font-mono text-slate-400" id="sync-console-stats">
          <div className="flex items-center gap-2">
            <RotateCcw className="w-4 h-4 text-rose-400 animate-spin" />
            <span>STUDIO STATE PERSISTENCE ACTIVE — LOCALSTORAGE SYNC: 100% SECURE</span>
          </div>
          <button
            type="button"
            id="btn-reset-db-genz"
            onClick={() => {
              if (window.confirm("Reset index items back to initial system seeds?")) {
                onResetDB();
                alert("Database reset completed.");
              }
            }}
            className="px-3 py-1 bg-slate-900 hover:bg-slate-850 rounded-lg text-[10px] text-slate-300 font-semibold border border-slate-800 cursor-pointer text-white"
          >
            Restore Seed Assets
          </button>
        </div>
      </main>
    </div>
  );
}
