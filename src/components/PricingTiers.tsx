import React, { useState } from "react";
import { Check, HelpCircle, ArrowRight } from "lucide-react";

interface PricingTiersProps {
  onUpgrade?: (tier: string) => void;
  currentTier?: string;
}

export default function PricingTiers({ onUpgrade, currentTier = "Free" }: PricingTiersProps) {
  const [selectedTier, setSelectedTier] = useState<string | null>(null);

  const tiers = [
    {
      name: "Free",
      price: "$0",
      period: "forever",
      description: "Secure index sandbox for individual students, researchers or freelancers.",
      features: [
        "Index limit up to 10 items",
        "Basic keyword indexing search",
        "2 integrated application streams",
        "Local browser Storage persistence",
        "Standard community forum support"
      ],
      buttonText: "Current Sandbox Model",
      ctaClass: "bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200"
    },
    {
      name: "Pro",
      price: "$19",
      period: "user / month",
      description: "Designed for content creators, advanced researchers and power-users.",
      features: [
        "Unlimited individual index uploads",
        "Advanced semantic embeddings search",
        "All 9 connected application streams",
        "Gemini-3.5-flash AI bullet summaries",
        "Figma & Canva visual exports",
        "Earn up to 5 Exp streak badges"
      ],
      buttonText: "Upgrade to Pro Studio",
      ctaClass: "bg-indigo-600 hover:bg-indigo-500 text-white shadow shadow-indigo-600/20"
    },
    {
      name: "Teams",
      price: "$49",
      period: "user / month",
      description: "Optimized for corporate agencies, startup clusters and workspace partners.",
      features: [
        "Shared team workspaces & boards",
        "Collaborative live cursor presence",
        "Integrations (Jira, Confluence, Slack)",
        "Threaded task commenter assignments",
        "Chronology timeline logs",
        "Export index as ZIP/JSON/CSV"
      ],
      buttonText: "Scale with Teams Core",
      ctaClass: "bg-slate-900 hover:bg-slate-800 text-white shadow shadow-slate-900/10"
    },
    {
      name: "Enterprise",
      price: "Custom",
      period: "annual licensing",
      description: "Deep secure indexing security compliance for banks and large-scale enterprises.",
      features: [
        "Google & Microsoft SSO Integration",
        "SOC 2 compliance audit logs",
        "Region-based data residency options",
        "Dedicated customer-managed keys (CMK)",
        "24/7 dedicated workspace advisors",
        "Custom legal hold retention rules"
      ],
      buttonText: "Schedule Security Trial",
      ctaClass: "bg-gradient-to-r from-slate-900 to-indigo-950 text-white shadow hover:opacity-95"
    }
  ];

  const handleUpgradeTrigger = (tierName: string) => {
    setSelectedTier(tierName);
    if (onUpgrade) onUpgrade(tierName);
    alert(`⚡ Upgraded! KNOWDEX has unlocked the "${tierName}" subscription scope for maschendra.ramouni@gmail.com.`);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto py-8 px-4" id="pricing-tiers-section">
      <div className="text-center space-y-2">
        <h3 className="text-xl md:text-2xl font-display font-semibold tracking-tight">KNOWDEX Licensing Plans</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Choose a pipeline scale that is perfectly tailored to your individual design flow or corporate security audits.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4" id="pricing-tiers-mesh">
        {tiers.map((tier) => {
          const isCurrent = tier.name.toLowerCase() === currentTier.toLowerCase();
          return (
            <div
              key={tier.name}
              id={`pricing-card-${tier.name}`}
              className={`p-5 rounded-2xl border flex flex-col justify-between transition-all bg-white shadow-sm ${
                isCurrent
                  ? "border-emerald-500 ring-1 ring-emerald-500"
                  : "border-slate-200 hover:border-slate-350"
              }`}
            >
              <div className="space-y-4">
                <div className="space-y-1.5 text-left">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-bold font-display uppercase tracking-widest text-slate-400">{tier.name}</h4>
                    {isCurrent && (
                      <span className="text-[9px] font-mono font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full uppercase">
                        Current
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold font-display text-slate-900">{tier.price}</span>
                    <span className="text-[10px] text-slate-400 font-medium font-mono">/ {tier.period}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">{tier.description}</p>
                </div>

                <ul className="space-y-2 border-t border-slate-100 pt-3 text-left text-[11px] text-slate-600 font-medium">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex gap-2 items-start">
                      <Check className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-5 mt-auto">
                <button
                  type="button"
                  id={`btn-checkout-${tier.name}`}
                  onClick={() => handleUpgradeTrigger(tier.name)}
                  disabled={isCurrent}
                  className={`w-full text-center py-2 rounded-lg font-semibold text-xs cursor-pointer select-none transition-colors ${tier.ctaClass} ${
                    isCurrent ? "opacity-50 cursor-not-allowed border-dashed bg-slate-50" : ""
                  }`}
                >
                  {isCurrent ? "Active Sandbox Mode" : tier.buttonText}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
