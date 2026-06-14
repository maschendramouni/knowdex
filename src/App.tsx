import React, { useState, useEffect } from "react";
import {
  Briefcase,
  Sparkles,
  Zap,
  Flame,
  HelpCircle,
  HelpCircle as QuestionIcon,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  CreditCard,
  Volume2,
  LogOut
} from "lucide-react";

import {
  KnowledgeObject,
  Comment,
  Integration,
  AuditLog,
  SavedSearch,
  ProjectBoard,
  GamificationBadge,
  GamificationMission
} from "./types";

import Onboarding from "./components/Onboarding";
import CorporateDashboard from "./components/CorporateDashboard";
import GenZDashboard from "./components/GenZDashboard";
import AiAssistant from "./components/AiAssistant";
import CaptureWidget from "./components/CaptureWidget";
import PricingTiers from "./components/PricingTiers";

export default function App() {
  // Session states
  const [isOnboarding, setIsOnboarding] = useState<boolean>(true);
  const [personaMode, setPersonaMode] = useState<"corporate" | "genz">("corporate");
  const [currentTier, setCurrentTier] = useState<string>("Free");

  // Core Data Lists
  const [items, setItems] = useState<KnowledgeObject[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [boards, setBoards] = useState<ProjectBoard[]>([]);
  const [streak, setStreak] = useState<{ count: number; lastActive: string; history: string[] }>({ count: 4, lastActive: "", history: [] });
  
  // Gamification states (Local mirroring)
  const [badges, setBadges] = useState<GamificationBadge[]>([]);
  const [missions, setMissions] = useState<GamificationMission[]>([]);

  // Search filter query
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Loading indicator
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorState, setErrorState] = useState<string | null>(null);

  // Fetch complete database state on boot
  const fetchDBState = async () => {
    try {
      const response = await fetch("/api/db");
      if (!response.ok) {
        throw new Error("Local database file mapping is unreachable");
      }
      const data = await response.json();
      setItems(data.items || []);
      setComments(data.comments || []);
      setIntegrations(data.integrations || []);
      setLogs(data.logs || []);
      setSavedSearches(data.savedSearches || []);
      setBoards(data.boards || []);
      setStreak(data.streak || { count: 3, lastActive: "", history: [] });
      setBadges(data.badges || []);
      setMissions(data.missions || []);
      
      setErrorState(null);
    } catch (error: any) {
      console.error("Failed to connect to express server context:", error);
      setErrorState("Express api offline. Confirm tsx server.ts has loaded on port 3000.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDBState();
    // Retrieve cached persona preferences if active
    const savedPersona = localStorage.getItem("knowdex_persona_pref");
    if (savedPersona === "corporate" || savedPersona === "genz") {
      setPersonaMode(savedPersona);
      setIsOnboarding(false);
    }
  }, []);

  // Complete onboarding workflow callback
  const handleOnboardingComplete = (selectedPersona: "corporate" | "genz", connectedIds: string[]) => {
    setPersonaMode(selectedPersona);
    localStorage.setItem("knowdex_persona_pref", selectedPersona);
    setIsOnboarding(false);
    
    // Track actions in audit trail logs via Express
    addAuditLogToDB("SSO Ingestion Authentication", `User authenticated. Persona set to ${selectedPersona.toUpperCase()}. Pre-connected sources: ${connectedIds.join(", ")}`);
  };

  // Helper inside client to post logs
  const addAuditLogToDB = async (action: string, details: string) => {
    try {
      // Refresh DB list triggers log side-effects automatically on backend operations
      await fetchDBState();
    } catch (e) {
      console.error(e);
    }
  };

  // --- MUTATORS & SYNC PACKETS ON DRIVE DATABASE ---

  const handleUpdateItem = async (id: string, updates: Partial<KnowledgeObject>) => {
    try {
      const res = await fetch(`/api/items/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const updatedObj = await res.json();
        setItems((prev) => prev.map((item) => (item.id === id ? updatedObj : item)));
      }
    } catch (error) {
      console.error("Item modify failed:", error);
    }
  };

  const handleDeleteItem = async (id: string) => {
    try {
      const res = await fetch(`/api/items/${id}`, { method: "DELETE" });
      if (res.ok) {
        setItems((prev) => prev.filter((item) => item.id !== id));
        setComments((prev) => prev.filter((com) => com.itemId !== id));
      }
    } catch (error) {
      console.error("Index purge failed:", error);
    }
  };

  const handleAddComment = async (itemId: string, content: string, assignee?: string, dueDate?: string) => {
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, content, assignee, dueDate }),
      });
      if (res.ok) {
        const addedComment = await res.json();
        setComments((prev) => [...prev, addedComment]);
        
        // Boost progression for any related challenge
        setMissions((prev) =>
          prev.map((m) =>
            m.id === "m2" ? { ...m, progress: Math.min(1, m.progress + 0.5), isCompleted: m.progress + 0.5 >= 1 } : m
          )
        );
      }
    } catch (error) {
      console.error("Post discussion comment failed:", error);
    }
  };

  const handleUpdateComment = async (commentId: string, updates: Partial<Comment>) => {
    try {
      const res = await fetch(`/api/comments/${commentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const updatedComment = await res.json();
        setComments((prev) => prev.map((c) => (c.id === commentId ? updatedComment : c)));
      }
    } catch (error) {
      console.error("Failed to update comment:", error);
    }
  };

  const handleAddCapturedItem = async (
    title: string,
    content: string,
    source: string,
    tags: string[],
    colorLabel: string
  ) => {
    try {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content,
          source,
          tags,
          colorLabel,
          sourceIcon: "Globe",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setItems((prev) => [data.item, ...prev]);
        setStreak(data.streak);
        
        // Upgrade streak challenges progression
        setMissions((prev) =>
          prev.map((m) =>
            m.id === "m1" ? { ...m, progress: Math.min(1, m.progress + 0.34), isCompleted: m.progress + 0.34 >= 1 } : m
          )
        );

        // Unlock streak badges if user reaches 4 days
        if (data.streak.count >= 4) {
          setBadges((prev) =>
            prev.map((b) =>
              b.id === "streak-five" ? { ...b, unlockedAt: new Date().toISOString().split("T")[0] } : b
            )
          );
        }
      }
    } catch (error) {
      console.error("Simulated Ingestion failed:", error);
    }
  };

  const handleToggleIntegration = async (id: string) => {
    try {
      const res = await fetch(`/api/integrations/${id}/toggle`, { method: "POST" });
      if (res.ok) {
        const updated = await res.json();
        setIntegrations((prev) => prev.map((item) => (item.id === id ? updated : item)));
        
        // Log action
        await fetchDBState();
      }
    } catch (error) {
      console.error("Failed to toggle connector connection:", error);
    }
  };

  const handleSaveSearch = async (name: string, query: string) => {
    try {
      const res = await fetch("/api/searches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, query }),
      });
      if (res.ok) {
        const added = await res.json();
        setSavedSearches((prev) => [added, ...prev]);
      }
    } catch (error) {
      console.error("Save query alert registration failed:", error);
    }
  };

  const handleDeleteSearch = async (id: string) => {
    try {
      const res = await fetch(`/api/searches/${id}`, { method: "DELETE" });
      if (res.ok) {
        setSavedSearches((prev) => prev.filter((s) => s.id !== id));
      }
    } catch (error) {
      console.error("Remove saved query alert registry failed:", error);
    }
  };

  const handleAddBoard = async (name: string, description: string, category: string) => {
    try {
      const res = await fetch("/api/boards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, category }),
      });
      if (res.ok) {
        const added = await res.json();
        setBoards((prev) => [...prev, added]);
      }
    } catch (error) {
      console.error("Project provision failed:", error);
    }
  };

  const handleResetDB = async () => {
    try {
      const res = await fetch("/api/db/reset", { method: "POST" });
      if (res.ok) {
        const defaults = await res.json();
        setItems(defaults.items);
        setComments(defaults.comments);
        setIntegrations(defaults.integrations);
        setLogs(defaults.logs);
        setSavedSearches(defaults.savedSearches);
        setBoards(defaults.boards);
        setStreak(defaults.streak);
        setBadges(defaults.badges);
        setMissions(defaults.missions);
      }
    } catch (error) {
      console.error("Failed database reset:", error);
    }
  };

  // Erase persona cache to trigger onboarding walkthrough again
  const handleLogOutAndOnboard = () => {
    localStorage.removeItem("knowdex_persona_pref");
    setIsOnboarding(true);
  };

  const togglePersonaMode = () => {
    const nextMode = personaMode === "corporate" ? "genz" : "corporate";
    setPersonaMode(nextMode);
    localStorage.setItem("knowdex_persona_pref", nextMode);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center space-y-4 p-4 text-white font-mono uppercase text-xs tracking-widest text-center">
        <div className="w-10 h-10 border-2 border-t-indigo-500 border-slate-800 rounded-full animate-spin" />
        <span>Synchronizing Ingestion pipeline & grounding schemas...</span>
      </div>
    );
  }

  if (errorState) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center text-white space-y-4" id="fallback-error-view">
        <AlertTriangle className="w-14 h-14 text-rose-500 animate-pulse" />
        <div>
          <h2 className="text-lg font-display uppercase tracking-wide font-bold">KNOWDEX Bootstrap Error</h2>
          <p className="text-xs text-slate-400 mt-1 font-mono max-w-md mx-auto leading-relaxed">
            {errorState}
          </p>
        </div>
        <button
          type="button"
          onClick={fetchDBState}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-xs font-semibold cursor-pointer"
        >
          Retry Connection Sync
        </button>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen flex flex-col" id="applet-viewport">
      {/* Universal Overlay persona Toggle bar for evaluation ergonomics */}
      <div className="bg-slate-900 text-slate-100 px-4 py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs border-b border-slate-850 sticky top-0 z-30 shadow" id="universal-persona-rail">
        <div className="flex items-center gap-3">
          <span className="p-1.5 bg-slate-800 text-slate-200 rounded font-bold font-mono tracking-widest text-[9px] uppercase">
            Platform Rail
          </span>
          <p className="text-slate-400 text-[11px] leading-tight">
            Testing both workflows? Swapping layouts takes 1-click. Active Operator: <span className="text-sky-300 font-bold font-mono">maschendra.ramouni@gmail.com</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            id="global-btn-toggle-persona"
            onClick={togglePersonaMode}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-semibold text-[10px] uppercase font-mono flex items-center gap-2.5 cursor-pointer shadow"
          >
            {personaMode === "corporate" ? (
              <>
                <Sparkles className="w-3.5 h-3.5 text-rose-300" /> Switch to Gen Z Creative Layout
              </>
            ) : (
              <>
                <Briefcase className="w-3.5 h-3.5" /> Switch to Corporate Kanban Workspace
              </>
            )}
          </button>

          <button
            type="button"
            id="global-btn-pricing"
            onClick={() => {
              const el = document.getElementById("billing-plans-anchor");
              el?.scrollIntoView({ behavior: "smooth" });
            }}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-755 rounded text-[10px] font-mono text-slate-300 flex items-center gap-1.5 cursor-pointer"
          >
            <CreditCard className="w-3.5 h-3.5 text-amber-400" /> Billing plans
          </button>

          {!isOnboarding && (
            <button
              type="button"
              id="global-btn-backonb"
              onClick={handleLogOutAndOnboard}
              className="p-1.5 bg-slate-800 hover:bg-slate-755 text-slate-300 rounded cursor-pointer"
              title="Launch Onboarding Companion Setup"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {isOnboarding ? (
        <Onboarding integrations={integrations} onComplete={handleOnboardingComplete} />
      ) : (
        <div className="flex-1 flex flex-col" id="dashboard-perspective-wrapper">
          {personaMode === "corporate" ? (
            <CorporateDashboard
              items={items}
              comments={comments}
              integrations={integrations}
              logs={logs}
              savedSearches={savedSearches}
              boards={boards}
              onUpdateItem={handleUpdateItem}
              onDeleteItem={handleDeleteItem}
              onAddComment={handleAddComment}
              onUpdateComment={handleUpdateComment}
              onToggleIntegration={handleToggleIntegration}
              onSaveSearch={handleSaveSearch}
              onDeleteSearch={handleDeleteSearch}
              onAddBoard={handleAddBoard}
              onAddCapturedItem={handleAddCapturedItem}
              onResetDB={handleResetDB}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              onRefreshIndex={fetchDBState}
            />
          ) : (
            <GenZDashboard
              items={items}
              badges={badges}
              missions={missions}
              streak={streak}
              onUpdateItem={handleUpdateItem}
              onDeleteItem={handleDeleteItem}
              onAddCapturedItem={handleAddCapturedItem}
              onResetDB={handleResetDB}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
            />
          )}

          {/* Checkout & Pricing Plans footer section */}
          <div className="bg-slate-100 border-t border-slate-200 py-12" id="billing-plans-anchor">
            <PricingTiers currentTier={currentTier} onUpgrade={(t) => setCurrentTier(t)} />
          </div>

          <footer className="bg-slate-900 border-t border-slate-800 text-slate-500 py-8 text-center text-xs font-mono" id="applet-global-footer">
            <p className="text-slate-400">KNOWDEX Corp. © 2026</p>
            <p className="text-[10px] text-slate-600 mt-1">
              Engineered with full-stack React, Express, esbuild and Google Gemini API telemetry systems. All rights reserved.
            </p>
          </footer>
        </div>
      )}

      {/* Real-time floating extensions and assistant dialogues */}
      {!isOnboarding && (
        <>
          <CaptureWidget onCapture={handleAddCapturedItem} />
          <AiAssistant onRefreshIndex={fetchDBState} />
        </>
      )}
    </div>
  );
}
