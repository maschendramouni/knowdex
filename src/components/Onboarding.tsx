import React, { useState } from "react";
import { Briefcase, Sparkles, FolderPlus, CheckCircle2, CloudLightning, ArrowRight, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Integration } from "../types";

interface OnboardingProps {
  onComplete: (persona: "corporate" | "genz", connectedIds: string[]) => void;
  integrations: Integration[];
}

export default function Onboarding({ onComplete, integrations }: OnboardingProps) {
  const [step, setStep] = useState<number>(1);
  const [persona, setPersona] = useState<"corporate" | "genz" | null>(null);
  const [selectedSources, setSelectedSources] = useState<string[]>(["drive", "slack", "gmail"]);
  const [hasCaptured, setHasCaptured] = useState<boolean>(false);
  const [clipTitle, setClipTitle] = useState<string>("Competitor Q4 Analysis");
  const [clipContent, setClipContent] = useState<string>(
    "Competitor is gaining 15% YoY brand awareness by leveraging streetwear collaborations. Suggested project budget expansion includes $45k design tokens and modular gear layouts."
  );

  const toggleSource = (id: string) => {
    setSelectedSources((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleNextStep = () => {
    if (step === 1 && !persona) return;
    setStep((prev) => prev + 1);
  };

  const handlePrevStep = () => {
    setStep((prev) => prev - 1);
  };

  const handleFinish = () => {
    if (persona) {
      onComplete(persona, selectedSources);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden" id="onboarding-root">
      {/* Abstract Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-60" />

      {/* Decorative Orbs */}
      <div className="absolute top-20 left-20 w-72 h-72 rounded-full bg-indigo-500/10 blur-3xl animate-ambient" />
      <div className="absolute bottom-20 right-20 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl animate-ambient" style={{ animationDelay: "3s" }} />

      <div className="w-full max-w-2xl bg-slate-900/95 border border-slate-800 rounded-2xl shadow-2xl p-6 md:p-10 relative z-10" id="onboarding-card">
        {/* Progress Header */}
        <div className="flex justify-between items-center mb-8 border-b border-slate-800 pb-5" id="onboarding-header">
          <div>
            <h1 className="text-xl md:text-2xl font-display font-medium text-white tracking-tight flex items-center gap-2">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-rose-400">KNOWDEX</span>
              <span className="text-sm px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400">Setup</span>
            </h1>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
            <span className={step >= 1 ? "text-indigo-400" : ""}>01</span>
            <span className="text-slate-800">|</span>
            <span className={step >= 2 ? "text-indigo-400" : ""}>02</span>
            <span className="text-slate-800">|</span>
            <span className={step >= 3 ? "text-indigo-400" : ""}>03</span>
            <span className="text-slate-800">|</span>
            <span className={step >= 4 ? "text-indigo-400" : ""}>04</span>
          </div>
        </div>

        {/* Step Animate Presence */}
        <div className="min-h-[320px] flex flex-col justify-between" id="onboarding-step-body">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
                id="onboarding-step-1"
              >
                <div>
                  <h2 className="text-2xl font-display font-medium text-white mb-2">Step 1: Choose your Knowledge Persona</h2>
                  <p className="text-sm text-slate-400">
                    KNOWDEX adapts its workspace structure, aesthetics, and widgets to support either enterprise logic or modular creative play.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <button
                    id="persona-corporate"
                    onClick={() => setPersona("corporate")}
                    className={`p-6 rounded-xl border flex flex-col text-left transition-all duration-200 cursor-pointer group ${
                      persona === "corporate"
                        ? "border-indigo-500 bg-indigo-500/5 glow-purple"
                        : "border-slate-800 bg-slate-900/50 hover:bg-slate-800/60"
                    }`}
                  >
                    <div className="p-3 bg-indigo-500/10 rounded-lg text-indigo-400 mb-4 group-hover:scale-110 transition-transform">
                      <Briefcase className="w-6 h-6" />
                    </div>
                    <span className="text-base font-semibold text-white font-display mb-1">Corporate Professional</span>
                    <span className="text-xs text-slate-400 leading-relaxed">
                      Optimize for file sync audit trails, item statuses, Kanban knowledge pipelines, document checklists, Google SSO compliance logs, and structured timeline analytics.
                    </span>
                  </button>

                  <button
                    id="persona-genz"
                    onClick={() => setPersona("genz")}
                    className={`p-6 rounded-xl border flex flex-col text-left transition-all duration-200 cursor-pointer group ${
                      persona === "genz"
                        ? "border-rose-500 bg-rose-500/5 glow-rose"
                        : "border-slate-800 bg-slate-900/50 hover:bg-slate-800/60"
                    }`}
                  >
                    <div className="p-3 bg-rose-500/10 rounded-lg text-rose-400 mb-4 group-hover:scale-110 transition-transform">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <span className="text-base font-semibold text-white font-display mb-1">Creative Visualizer</span>
                    <span className="text-xs text-slate-400 leading-relaxed">
                      Maximize visual moodboards, infinite canvas structures, draggable pinboard tiles, interactive reactors, creator template sheets, and capture streak motivators.
                    </span>
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
                id="onboarding-step-2"
              >
                <div>
                  <h2 className="text-2xl font-display font-medium text-white mb-2">Step 2: Connect Content Streams</h2>
                  <p className="text-sm text-slate-400">
                    Connect read-only access links to index information across workspaces automatically. Check or uncheck streams to connect:
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2" id="onboarding-sync-grid">
                  {integrations.filter(i => i.id !== "zoom" && i.id !== "github").map((item) => {
                    const isSelected = selectedSources.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        id={`source-onb-${item.id}`}
                        onClick={() => toggleSource(item.id)}
                        className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                          isSelected
                            ? "border-indigo-500 bg-indigo-500/5"
                            : "border-slate-800 bg-slate-900/30 hover:border-slate-700"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className={`w-2.5 h-2.5 rounded-full ${isSelected ? "bg-emerald-400" : "bg-slate-600"}`} />
                          <span className="text-sm font-medium text-slate-200">{item.name}</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-500">
                          {isSelected ? "INDEXED" : "OFFLINE"}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="p-3 bg-slate-800/40 border border-slate-700/50 rounded-xl flex items-center gap-3 text-xs text-slate-400 leading-relaxed" id="onboarding-oauth-disclaimer">
                  <CloudLightning className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>
                    No real user credentials are written or saved on-disk. Connecting activates secure, read-only mockup stream triggers for interactive performance.
                  </span>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
                id="onboarding-step-3"
              >
                <div>
                  <h2 className="text-2xl font-display font-medium text-white mb-2 flex items-center gap-2">
                    Step 3: Try Frictionless Capture
                  </h2>
                  <p className="text-sm text-slate-400">
                    A core element of KNOWDEX is immediate index capture. Press the button below to simulate clipping a competitors analysis directly into your index.
                  </p>
                </div>

                <div className="bg-slate-950 rounded-xl border border-slate-800 p-4 space-y-3" id="onboarding-capture-interface">
                  <div className="flex justify-between items-center text-xs text-slate-500 border-b border-slate-800 pb-2">
                    <span className="font-mono">source: Web Clip browser extension (Simulated)</span>
                    <span className="text-indigo-400 font-mono">#marketing-trend</span>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-mono text-slate-500">Captured Title</label>
                    <input
                      type="text"
                      id="onb-clip-title"
                      value={clipTitle}
                      onChange={(e) => setClipTitle(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-mono text-slate-500">Annotated Text Content</label>
                    <textarea
                      id="onb-clip-content"
                      value={clipContent}
                      onChange={(e) => setClipContent(e.target.value)}
                      rows={3}
                      className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 resize-none"
                    />
                  </div>
                  <button
                    type="button"
                    id="btn-simulate-clip"
                    onClick={() => setHasCaptured(true)}
                    className={`w-full py-2.5 rounded-lg font-medium text-xs flex items-center justify-center gap-2 cursor-pointer transition-all ${
                      hasCaptured
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                        : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/10"
                    }`}
                  >
                    {hasCaptured ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        Saved to KNOWDEX as #screenshot and #trends !
                      </>
                    ) : (
                      <>
                        <FolderPlus className="w-4 h-4" />
                        Trigger Capture Microflow
                      </>
                    )}
                  </button>
                </div>

                <AnimatePresence>
                  {hasCaptured && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3 rounded-lg border border-indigo-500/30 bg-indigo-500/5 text-xs text-indigo-300 leading-relaxed"
                      id="onb-microflow-notification"
                    >
                      <strong className="text-white">What just happened?</strong> Under the hood, KNOWDEX automatically computed semantic embeddings, classified metadata structures, extracted the "$45k" entity, and created an auto-summary!
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-6 text-center py-6"
                id="onboarding-step-4"
              >
                <div className="inline-flex p-4 rounded-full bg-emerald-500/10 text-emerald-400 mb-2">
                  <CheckCircle2 className="w-12 h-12" />
                </div>
                <div>
                  <h2 className="text-2xl font-display font-medium text-white mb-2">Initialization Complete</h2>
                  <p className="text-sm text-slate-400 max-w-md mx-auto">
                    KNOWDEX has synchronized your connected channels ({selectedSources.length} sources) and cached {hasCaptured ? "6" : "5"} items inside your secure local context database.
                  </p>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-xs max-w-sm mx-auto text-left space-y-2 font-mono" id="onboarding-summary-box">
                  <div className="flex justify-between text-slate-500">
                    <span>Active User:</span>
                    <span className="text-slate-300">maschendra.ramouni@gmail.com</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Assigned Persona:</span>
                    <span className="text-slate-300 uppercase">{persona === "corporate" ? "Corporate professional" : "Creative Visualizer"}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Index Baseline:</span>
                    <span className="text-slate-300">5 Canonical seed documents</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Nav Controls */}
          <div className="flex justify-between pt-8 border-t border-slate-800 mt-6" id="onboarding-footer-nav">
            {step > 1 ? (
              <button
                type="button"
                id="btn-onb-prev"
                onClick={handlePrevStep}
                className="px-4 py-2 border border-slate-800 rounded-lg hover:bg-slate-850 text-slate-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <button
                type="button"
                id="btn-onb-next"
                onClick={handleNextStep}
                disabled={step === 1 && !persona}
                className={`px-5 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer select-none ${
                  step === 1 && !persona
                    ? "bg-slate-800 text-slate-500 border border-slate-800 cursor-not-allowed"
                    : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl"
                }`}
              >
                Next <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                id="btn-onb-finish"
                onClick={handleFinish}
                className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-indigo-500 via-purple-500 to-rose-500 hover:opacity-90 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xl glow-purple"
              >
                Launch KNOWDEX Dashboard <CheckCircle2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
