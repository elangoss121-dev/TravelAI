"use client";

import { motion } from "framer-motion";
import { Sparkles, Terminal, BellRing, Compass } from "lucide-react";
import { TripPlanner } from "@/components/trip-planner";
import { useEffect, useState } from "react";

export default function Page() {
  const [activeSignal, setActiveSignal] = useState<string>("Checking global travel logs...");

  // Rotate simulated background agent activity logs in the header banner
  useEffect(() => {
    const signals = [
      "Weather Agent: Checking Tokyo weather charts...",
      "Route Optimizer: Minimizing walking nodes in Goa...",
      "Accommodations Selector: Scraping budget options...",
      "Food Intelligence: Screening Jain & Halal options...",
      "Emergency Advisor: Indexing hospital coordinates..."
    ];
    let idx = 0;
    const interval = setInterval(() => {
      idx = (idx + 1) % signals.length;
      setActiveSignal(signals[idx]);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <main className="min-h-screen bg-aurora text-slate-100 pb-24">
      {/* Top Banner (Agent Alert Signals) */}
      <div className="bg-sky-500/10 border-b border-sky-400/10 py-2.5 px-4 text-center text-xs font-semibold text-sky-300 flex items-center justify-center gap-2 no-print">
        <BellRing className="h-3.5 w-3.5 animate-bounce" />
        <span>Live Agent Ticker: </span>
        <motion.span
          key={activeSignal}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-white font-mono"
        >
          {activeSignal}
        </motion.span>
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8 space-y-12">
        {/* Navigation Bar */}
        <nav className="flex items-center justify-between rounded-full border border-white/5 bg-white/5 px-6 py-4 backdrop-blur-2xl shadow-glass no-print">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-sky-400 to-indigo-500 flex items-center justify-center shadow-cyan-glow">
              <Compass className="h-5 w-5 text-slate-950 font-bold" />
            </div>
            <div>
              <p className="text-xs uppercase font-extrabold tracking-widest text-sky-200">SmartTrip AI</p>
              <p className="text-[10px] text-slate-400 font-mono">Multi-Agent Planner</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-white/5 text-slate-400">
              <Terminal className="h-3.5 w-3.5 text-sky-400" />
              Agent Active
            </span>
            <button
              onClick={() => window.open("http://localhost:8000/docs", "_blank")}
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-white/80 hover:bg-white/10 transition"
            >
              API Reference
            </button>
          </div>
        </nav>

        {/* Core Planner Component */}
        <section className="relative">
          {/* Subtle background aurora blobs */}
          <div className="absolute -left-12 top-24 h-64 w-64 rounded-full bg-indigo-500/10 blur-[100px] pointer-events-none" />
          <div className="absolute -right-12 top-48 h-64 w-64 rounded-full bg-sky-500/10 blur-[100px] pointer-events-none" />
          
          <TripPlanner />
        </section>

        {/* Footer */}
        <footer className="pt-12 border-t border-white/5 text-center text-xs text-slate-500 space-y-2 no-print">
          <p>© 2026 SmartTrip AI — Autonomous Travel Planning & Dynamic Itinerary Optimization Agent.</p>
          <p className="font-mono text-[10px] text-slate-600">Built with Next.js, FastAPI, LangGraph, and Tailwind CSS.</p>
        </footer>
      </div>
    </main>
  );
}
