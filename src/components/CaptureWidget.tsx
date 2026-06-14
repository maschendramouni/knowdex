import React, { useState, useEffect } from "react";
import { FolderPlus, AppWindow, Clipboard, Smile, ShieldCheck, X } from "lucide-react";

interface CaptureWidgetProps {
  onCapture: (title: string, content: string, source: string, tags: string[], color: string) => void;
}

export default function CaptureWidget({ onCapture }: CaptureWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [toast, setToast] = useState<{ id: string; title: string; tags: string[] } | null>(null);

  // Form input states
  const [clipTitle, setClipTitle] = useState("");
  const [clipContent, setClipContent] = useState("");
  const [clipTags, setClipTags] = useState("");
  const [clipSource, setClipSource] = useState("Web Ingest");
  const [colorLabel, setColorLabel] = useState("rose");

  const handleQuickCapture = (title: string, content: string, source: string, tags: string[], color: string) => {
    onCapture(title, content, source, tags, color);
    
    // Clear inputs and show frictionless capture Microtoast toast
    setClipTitle("");
    setClipContent("");
    setClipTags("");
    setIsOpen(false);

    const toastId = `toast-${Date.now()}`;
    setToast({
      id: toastId,
      title: title || "Clipped snippet",
      tags: tags.length > 0 ? tags : ["web-clip"],
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clipContent) return;
    
    const parsedTags = clipTags
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0);

    handleQuickCapture(
      clipTitle || "Web Clipped Asset",
      clipContent,
      clipSource,
      parsedTags,
      colorLabel
    );
  };

  // Auto disappear toast after 6 seconds
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Simulate clipboard listener
  const runSimulatedClipboardWatcher = () => {
    const clipboardSeeds = [
      {
        title: "Copied Color Scheme Code",
        content: "[Clipboard Watcher] Token details identified: primary #6B11FF, accent #CCFF00, reflective jacket overlay materials for streetwear.",
        source: "Clipboard",
        tags: ["design-token", "clipboard-watcher"],
        color: "purple",
      },
      {
        title: "Figma Component specs",
        content: "[Clipboard Watcher] Ingest specifications: Flex layout center, padding 44px (safe targets), background card opacity 85% with 12px backdrop blur.",
        source: "Clipboard",
        tags: ["figma-spec", "accessibility"],
        color: "green",
      },
    ];

    const randomSeed = clipboardSeeds[Math.floor(Math.random() * clipboardSeeds.length)];
    handleQuickCapture(
      randomSeed.title,
      randomSeed.content,
      randomSeed.source,
      randomSeed.tags,
      randomSeed.color
    );
  };

  return (
    <>
      {/* Floating vertical sidebar tab launcher */}
      {!isOpen && (
        <div className="fixed right-0 top-1/4 -translate-y-1/2 flex flex-col gap-2 z-40 items-end" id="clipper-launcher-container">
          <button
            type="button"
            id="btn-trigger-clipper-widget"
            onClick={() => setIsOpen(true)}
            className="px-3.5 py-6 bg-rose-500 hover:bg-rose-600 text-white font-mono text-[10px] uppercase font-bold tracking-widest rounded-l-xl shadow-2xl flex items-center justify-center gap-1 cursor-pointer select-none [writing-mode:vertical-lr] hover:-translate-x-0.5 transition-transform"
          >
            ✂️ Web Clipper Specs
          </button>
          
          <button
            type="button"
            id="btn-trigger-clipboard-watcher"
            onClick={runSimulatedClipboardWatcher}
            className="p-3.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-l-xl shadow-2xl flex items-center justify-center cursor-pointer"
            title="Simulate Clipboard Watcher capture"
          >
            📋
          </button>
        </div>
      )}

      {/* Slide out extension clipper form */}
      {isOpen && (
        <div
          id="side-clipper-slideout"
          className="fixed right-0 top-1/4 -translate-y-1/2 w-[340px] bg-slate-900/95 border border-slate-800 rounded-l-2xl shadow-2xl p-5 z-40 space-y-4 text-white hover:border-slate-700/80 transition-colors"
        >
          <div className="flex justify-between items-center border-b border-slate-800 pb-2">
            <div className="flex items-center gap-2">
              <AppWindow className="w-4 h-4 text-rose-400" />
              <span className="text-[11px] font-mono font-bold tracking-wider uppercase text-slate-300">
                KNOWDEX Extension Widget
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-3.5 text-xs">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-mono text-slate-400 font-bold block">Clipping Page Title</label>
              <input
                type="text"
                value={clipTitle}
                onChange={(e) => setClipTitle(e.target.value)}
                placeholder="e.g. Kyoto Cyberpunk trends look"
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 focus:outline-none focus:border-rose-400 text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-mono text-slate-400 font-bold block">OCR text or Copy selection</label>
              <textarea
                required
                value={clipContent}
                onChange={(e) => setClipContent(e.target.value)}
                placeholder="Type annotated notes or copy raw page paragraphs..."
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 focus:outline-none focus:border-rose-400 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-mono text-slate-300 font-bold block">Mime Source</label>
                <select
                  value={clipSource}
                  onChange={(e) => setClipSource(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-1.5 text-slate-300 py-1.5 focus:outline-none focus:border-rose-400 text-xs"
                >
                  <option value="Clipboard">📋 Clipboard Ingest</option>
                  <option value="Browser Shot">📸 screenshot Capt</option>
                  <option value="Email Ingest">✉️ Email forward</option>
                  <option value="Instagram">📸 Instagram App</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-mono text-slate-400 font-bold block">Tags (comma split)</label>
                <input
                  type="text"
                  value={clipTags}
                  onChange={(e) => setClipTags(e.target.value)}
                  placeholder="e.g. streetwear, custom"
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 focus:outline-none focus:border-rose-400 text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-mono text-slate-400 font-bold block flex justify-between">
                <span>Color Category Border</span>
                <span className="text-slate-500 font-normal">Gen Z Board support</span>
              </label>
              <div className="flex gap-2 justify-center py-1">
                {["rose", "purple", "green", "amber", "blue"].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColorLabel(c)}
                    className={`w-5 h-5 rounded-full select-none cursor-pointer border ${
                      colorLabel === c ? "border-white scale-110" : "border-transparent"
                    } ${
                      c === "rose"
                        ? "bg-rose-500"
                        : c === "purple"
                        ? "bg-violet-500"
                        : c === "green"
                        ? "bg-emerald-500"
                        : c === "amber"
                        ? "bg-amber-400"
                        : "bg-cyan-500"
                    }`}
                  />
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-gradient-to-r from-rose-500 to-indigo-600 hover:opacity-90 rounded-lg text-xs font-bold text-white select-none shadow shadow-rose-500/10 cursor-pointer"
            >
              Simulate Clip capture save
            </button>
          </form>
        </div>
      )}

      {/* --- Frictionless Capture Microtoast Notification Toast --- */}
      {toast && (
        <div
          id="frictionless-microtoast"
          className="fixed bottom-6 left-6 p-4 rounded-xl shadow-2xl glass-panel border border-teal-500 text-white w-[300px] z-50 flex flex-col gap-2 scale-100 animate-bounce"
        >
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <Clipboard className="w-4 h-4 text-teal-400" />
              <span className="text-[11px] font-bold font-mono text-teal-300">Saved to KNOWDEX!</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="text-xs">
            Captured: <strong className="text-slate-200">"{toast.title}"</strong> as <span className="font-mono text-indigo-300">#screenshot</span>.
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {toast.tags.map((t) => (
              <span key={t} className="text-[9px] bg-slate-900 border border-slate-750 px-2 py-0.5 rounded text-amber-300">
                #{t}
              </span>
            ))}
          </div>

          <div className="flex gap-2 pt-2 border-t border-slate-800 text-[10px]">
            <button
              type="button"
              onClick={() => {
                alert(`Added tag #trends-2026 to "${toast.title}"`);
                setToast(null);
              }}
              className="px-2 py-1 bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold rounded cursor-pointer transition-colors"
            >
              Add tag?
            </button>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded cursor-pointer font-semibold"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </>
  );
}
