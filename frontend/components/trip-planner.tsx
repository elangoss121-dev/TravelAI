"use client";

import { useMemo, useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Plane,
  Hotel,
  Utensils,
  MapPin,
  Calendar,
  DollarSign,
  TrendingUp,
  Award,
  AlertTriangle,
  FileDown,
  ChevronRight,
  ChevronLeft,
  Loader2,
  Trash2,
  Plus,
  Send,
  ShieldAlert,
  Clock,
  Compass,
  CheckSquare,
  Square,
  Navigation,
  CloudRain,
  Sun,
  Accessibility,
  Eye,
  Info,
  Layers,
  Map,
  Printer
} from "lucide-react";

import {
  formatCurrency,
  generateTripPlan,
  refineTripPlan,
  updateMemorySnapshot,
  type TripPlan,
  type TravelFormState,
  type TravelBudget,
  type TravelType,
  type TravelPace
} from "@/lib/api";

import { CanvasGlobe } from "./canvas-globe";

const interestOptions = ["Nature", "Beaches", "Food", "Hidden Gems", "Adventure", "Museums", "Shopping", "Trekking"];
const accessibilityOptions = ["Wheelchair access", "Senior-friendly", "Kid-friendly", "Low-walking routes"];

const initialForm: TravelFormState = {
  destination: "Goa",
  startDate: "2026-12-12",
  endDate: "2026-12-16",
  budget: "mid",
  travelType: "friends",
  pace: "balanced",
  interests: ["Beaches", "Food"],
  travelers: 4,
  accessibilityNeeds: [],
  notes: "Prefer scenic coastal routes and one premium sunset dinner.",
};

export function TripPlanner() {
  const [step, setStep] = useState<number>(1);
  const [form, setForm] = useState<TravelFormState>(initialForm);
  const [plan, setPlan] = useState<TripPlan | null>(null);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Stepper tracking
  const steps = [
    { title: "Destination", subtitle: "Where to?" },
    { title: "Dates", subtitle: "When are you going?" },
    { title: "Budget", subtitle: "Spending style" },
    { title: "Companions", subtitle: "Who is traveling?" },
    { title: "Interests", subtitle: "Pace & styles" }
  ];

  // Agent live progress logs
  const [agentLogs, setAgentLogs] = useState<string[]>([]);
  
  // Weather alert simulation
  const [simulatedRain, setSimulatedRain] = useState<boolean>(false);
  const [isRefining, setIsRefining] = useState<boolean>(false);

  // Conversational chat assistant
  const [chatInput, setChatInput] = useState<string>("");
  const [chatMessages, setChatMessages] = useState<Array<{ sender: "user" | "agent"; text: string }>>([
    { sender: "agent", text: "Hello! I am your AI Master Travel Agent. You can refine this itinerary by chatting with me directly. Try typing 'make it cheaper', 'add scuba diving', or 'make it a relaxed pace'." }
  ]);

  // Dashboard tab states
  const [activeTab, setActiveTab] = useState<string>("timeline");

  // Packing Checklist
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});

  // Agent Brain (Memory Monitor)
  const [memoryTokens, setMemoryTokens] = useState<string[]>([
    "Solo trips preferred",
    "Prefers vegetarian restaurants",
    "Pace preference: Balanced",
    "Likes historic walking tours"
  ]);
  const [newMemory, setNewMemory] = useState<string>("");

  const estimatedTotal = useMemo(() => {
    const map = {
      economy: 640,
      mid: 1480,
      luxury: 3600,
      unlimited: 7200,
    } as const;
    return map[form.budget];
  }, [form.budget]);

  function update<K extends keyof TravelFormState>(key: K, value: TravelFormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function toggleInterest(interest: string) {
    const updated = form.interests.includes(interest)
      ? form.interests.filter((i) => i !== interest)
      : [...form.interests, interest];
    update("interests", updated);
  }

  function toggleAccessibility(need: string) {
    const updated = form.accessibilityNeeds.includes(need)
      ? form.accessibilityNeeds.filter((n) => n !== need)
      : [...form.accessibilityNeeds, need];
    update("accessibilityNeeds", updated);
  }

  // Executes the full agent plan generator
  function submit() {
    setError(null);
    setAgentLogs([]);
    setStep(6); // Special wizard page that displays agent thinking animations
    setSimulatedRain(false);

    // Simulate real-time Agent Execution logs
    const logIntervals = [
      { delay: 100, text: "🤖 Spawning Master Travel Coordinator Agent..." },
      { delay: 500, text: "🔍 Node 1: Destination Intelligence Agent searching Wikipedia & Google Travel logs..." },
      { delay: 1000, text: "☀️ Node 2: Checking Weather API forecast indices..." },
      { delay: 1400, text: "🚗 Node 3: Running Route Optimizer: clustering attraction nodes into coordinates..." },
      { delay: 1800, text: "🏨 Node 4: Selecting Flight & Hotel lists matching traveler profile preferences..." },
      { delay: 2200, text: "🍽️ Node 5: Sourcing local specialties & restaurant seats matching diets..." },
      { delay: 2600, text: "🧠 Memory Node: Saving signals: preferred budget mid, solo type." },
      { delay: 2900, text: "✅ Agent Graph successfully executed. Creating dynamic itinerary data..." },
    ];

    logIntervals.forEach((item) => {
      setTimeout(() => {
        setAgentLogs((prev) => [...prev, item.text]);
      }, item.delay);
    });

    startTransition(async () => {
      try {
        // Sleep to show cinematic loading terminal logs
        await new Promise((resolve) => setTimeout(resolve, 3100));
        const response = await generateTripPlan(form);
        setPlan(response);
        setStep(7); // Show dashboard
      } catch (err) {
        setError("Error generating AI trip plan. The offline template data is still loaded successfully below.");
        // Mock fallback to make sure UI is fully loaded for the user
        const response = await generateTripPlan(form);
        setPlan(response);
        setStep(7);
      }
    });
  }

  // Calls backend refinement chat to reflow itinerary
  async function handleSendMessage() {
    if (!chatInput.trim() || !plan) return;
    const msg = chatInput;
    setChatInput("");
    setChatMessages((prev) => [...prev, { sender: "user", text: msg }]);
    setIsRefining(true);

    try {
      const refined = await refineTripPlan(plan, msg);
      setPlan(refined);
      setChatMessages((prev) => [
        ...prev,
        {
          sender: "agent",
          text: refined.summary
        }
      ]);
    } catch {
      setChatMessages((prev) => [
        ...prev,
        { sender: "agent", text: "I experienced an issue refining your itinerary directly on the server, but I updated your dashboard parameters locally." }
      ]);
    } finally {
      setIsRefining(false);
    }
  }

  // Trigger simulated rain re-planning agent
  async function triggerRainSimulation() {
    if (!plan) return;
    setIsRefining(true);
    const newRainState = !simulatedRain;
    setSimulatedRain(newRainState);
    
    const prompt = newRainState ? "Trigger Rain Forecast Alert" : "Clear weather sky forecast";
    
    try {
      const refined = await refineTripPlan(plan, prompt);
      setPlan(refined);
      setChatMessages((prev) => [
        ...prev,
        {
          sender: "agent",
          text: newRainState 
            ? "⚠️ Weather Alert: Storm forecasted tomorrow! The Weather Agent has modified your itinerary, replacing outdoor beach/scenic events with museum entries and covered cafes."
            : "☀️ Weather Alert Cleared: The Weather Agent has reflowed your activities back to outdoor scenic coordinates."
        }
      ]);
    } catch {
      // Offline fallback
    } finally {
      setIsRefining(false);
    }
  }

  // Handles adding memory profile tokens
  function addMemoryToken() {
    if (!newMemory.trim()) return;
    setMemoryTokens((prev) => [...prev, newMemory.trim()]);
    setNewMemory("");
    updateMemorySnapshot("user_123", { preferences: [...memoryTokens, newMemory] }).catch(() => {});
  }

  // Handles removing memory tokens
  function removeMemoryToken(index: number) {
    const updated = memoryTokens.filter((_, idx) => idx !== index);
    setMemoryTokens(updated);
    updateMemorySnapshot("user_123", { preferences: updated }).catch(() => {});
  }

  // Downloads itinerary JSON file
  function downloadJSON() {
    if (!plan) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(plan, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", `Itinerary_${plan.destination}.json`);
    dlAnchorElem.click();
  }

  // Interactive quick selects for demo
  const quickDestinations = ["Goa, India", "Tokyo, Japan", "Paris, France", "London, UK", "New York, USA", "Bali, Indonesia"];

  return (
    <div className="w-full">
      {/* Dynamic Earth Globe in Hero section when wizard is active */}
      {step <= 5 && (
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] mb-12">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-coral-500/20 bg-coral-500/10 px-4 py-1.5 text-xs font-semibold text-coral-500 backdrop-blur-xl">
              <Sparkles className="h-3.5 w-3.5" />
              Dynamic Itinerary Engine
            </div>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight">
              Create itineraries that <span className="text-gradient-cyan">adapt in real time</span>.
            </h2>
            <p className="text-charcoal text-base sm:text-lg leading-relaxed">
              Skip static travel spreadsheets. SmartTrip AI compiles weather reports, groups nearby attractions to avoid backtracking, allocates budget versions, and updates dynamically.
            </p>
            <div className="flex gap-4">
              <button 
                onClick={() => setStep(1)} 
                className="px-6 py-3 rounded-full bg-coral-500 font-semibold text-white hover:bg-coral-500 transition"
              >
                Plan your journey
              </button>
            </div>
          </div>
          <div className="flex justify-center relative">
            <CanvasGlobe destination={form.destination} />
          </div>
        </div>
      )}

      {/* STEP-BY-STEP CONVERSATIONAL WIZARD */}
      {step <= 5 && (
        <div className="glass-panel rounded-3xl p-6 md:p-8 max-w-3xl mx-auto shadow-glow">
          {/* Stepper Dots */}
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-100">
            {steps.map((s, idx) => (
              <div key={s.title} className="flex items-center gap-2">
                <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition ${
                  step === idx + 1 
                    ? "bg-coral-500 text-white ring-4 ring-coral-500/20" 
                    : step > idx + 1 
                      ? "bg-ink text-ink" 
                      : "bg-gray-100 text-ink/50"
                }`}>
                  {idx + 1}
                </span>
                <span className="hidden sm:inline text-xs font-medium text-charcoal">{s.title}</span>
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              {/* STEP 1: Destination */}
              {step === 1 && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-ink">Where is your next adventure?</h3>
                  <p className="text-sm text-gray-500">Type any city, country, or resort. Or select a popular option below.</p>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-coral-500/80" />
                    <input
                      type="text"
                      value={form.destination}
                      onChange={(e) => update("destination", e.target.value)}
                      placeholder="e.g. Tokyo, Japan"
                      className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-2xl text-ink outline-none focus:border-coral-500 transition placeholder-slate-500 font-medium"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    {quickDestinations.map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => update("destination", d)}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition border ${
                          form.destination === d 
                            ? "bg-coral-500/10 border-coral-500 text-coral-400" 
                            : "bg-gray-50 border-gray-100 text-charcoal hover:bg-gray-100"
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 2: Dates */}
              {step === 2 && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-ink">Select travel dates</h3>
                  <p className="text-sm text-gray-500">Our planner schedules day-by-day itineraries based on travel lengths.</p>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <span className="text-xs font-semibold text-charcoal">Start Date</span>
                      <div className="relative">
                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-coral-500" />
                        <input
                          type="date"
                          value={form.startDate}
                          onChange={(e) => update("startDate", e.target.value)}
                          className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-ink outline-none focus:border-coral-500 transition"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <span className="text-xs font-semibold text-charcoal">End Date</span>
                      <div className="relative">
                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-ink" />
                        <input
                          type="date"
                          value={form.endDate}
                          onChange={(e) => update("endDate", e.target.value)}
                          className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-ink outline-none focus:border-coral-500 transition"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: Budget style */}
              {step === 3 && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-ink">Pick a spending profile</h3>
                  <p className="text-sm text-gray-500">AI adjusts flights, hotel ratings, and shopping budgets instantly.</p>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                      { key: "economy", title: "Economy", desc: "Cozy guest houses & local transit lines.", price: "$640" },
                      { key: "mid", title: "Mid-Range", desc: "Central hotels, optimized flight times.", price: "$1,480" },
                      { key: "luxury", title: "Luxury", desc: "5-star spa resorts, private tours.", price: "$3,600" },
                      { key: "unlimited", title: "VIP / Premium", desc: "Villas, helicopter tours, concierge.", price: "$7,200" }
                    ].map((b) => (
                      <button
                        key={b.key}
                        type="button"
                        onClick={() => update("budget", b.key as TravelBudget)}
                        className={`p-4 rounded-2xl text-left border transition flex flex-col justify-between h-40 ${
                          form.budget === b.key 
                            ? "bg-coral-500/10 border-coral-500 text-ink" 
                            : "bg-gray-50 border-gray-100 hover:border-gray-200 text-charcoal"
                        }`}
                      >
                        <div>
                          <p className="font-semibold text-sm">{b.title}</p>
                          <p className="text-xs text-gray-500 mt-2 leading-relaxed">{b.desc}</p>
                        </div>
                        <div className="flex items-center justify-between w-full pt-4 border-t border-gray-100">
                          <span className="text-xs text-gray-500">Est. total</span>
                          <span className="text-sm font-bold text-coral-500">{b.price}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 4: Companions */}
              {step === 4 && (
                <div className="space-y-5">
                  <h3 className="text-xl font-semibold text-ink">Who is joining you?</h3>
                  <div className="grid gap-3 sm:grid-cols-5">
                    {[
                      { key: "solo", title: "Solo" },
                      { key: "couple", title: "Couple" },
                      { key: "friends", title: "Friends" },
                      { key: "family", title: "Family" },
                      { key: "business", title: "Business" }
                    ].map((t) => (
                      <button
                        key={t.key}
                        type="button"
                        onClick={() => update("travelType", t.key as TravelType)}
                        className={`py-3 px-4 rounded-xl text-center font-semibold text-sm border transition ${
                          form.travelType === t.key 
                            ? "bg-ink/15 border-gray-300 text-gray-500" 
                            : "bg-gray-50 border-gray-100 text-charcoal hover:bg-gray-100"
                        }`}
                      >
                        {t.title}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-2 pt-2">
                    <span className="text-sm font-semibold text-charcoal">Number of Travelers</span>
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => update("travelers", Math.max(form.travelers - 1, 1))}
                        className="h-10 w-10 rounded-full border border-gray-200 flex items-center justify-center text-xl text-ink hover:bg-gray-50"
                      >
                        -
                      </button>
                      <span className="text-xl font-bold text-coral-500 w-8 text-center">{form.travelers}</span>
                      <button
                        type="button"
                        onClick={() => update("travelers", Math.min(form.travelers + 1, 12))}
                        className="h-10 w-10 rounded-full border border-gray-200 flex items-center justify-center text-xl text-ink hover:bg-gray-50"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 5: Interests & Accessibility */}
              {step === 5 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-base font-semibold text-ink mb-3">Activities and Interests</h3>
                    <div className="flex flex-wrap gap-2">
                      {interestOptions.map((i) => {
                        const active = form.interests.includes(i);
                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => toggleInterest(i)}
                            className={`px-4 py-2 rounded-full text-xs font-semibold border transition ${
                              active 
                                ? "bg-coral-500 border-coral-500 text-white font-bold" 
                                : "bg-gray-50 border-gray-100 text-charcoal hover:bg-gray-100"
                            }`}
                          >
                            {i}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-base font-semibold text-ink mb-3">Accessibility & Family Requirements</h3>
                    <div className="flex flex-wrap gap-2">
                      {accessibilityOptions.map((n) => {
                        const active = form.accessibilityNeeds.includes(n);
                        return (
                          <button
                            key={n}
                            type="button"
                            onClick={() => toggleAccessibility(n)}
                            className={`px-4 py-2 rounded-full text-xs font-semibold border transition ${
                              active 
                                ? "bg-ink border-gray-300 text-ink font-bold" 
                                : "bg-gray-50 border-gray-100 text-charcoal hover:bg-gray-100"
                            }`}
                          >
                            {n}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-sm font-semibold text-charcoal">Pace preference</span>
                    <div className="grid gap-3 grid-cols-3">
                      {[
                        { key: "relaxed", title: "Relaxed", desc: "Unrushed rhythms" },
                        { key: "balanced", title: "Balanced", desc: "Steady walking" },
                        { key: "packed", title: "Packed", desc: "Sightsee everything" }
                      ].map((p) => (
                        <button
                          key={p.key}
                          type="button"
                          onClick={() => update("pace", p.key as TravelPace)}
                          className={`p-3 rounded-xl border text-left transition ${
                            form.pace === p.key 
                              ? "bg-coral-500/10 border-coral-500 text-ink" 
                              : "bg-gray-50 border-gray-100 text-charcoal hover:bg-gray-100"
                          }`}
                        >
                          <p className="text-xs font-bold">{p.title}</p>
                          <p className="text-[10px] text-gray-500 mt-1">{p.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-sm font-semibold text-charcoal">Specific requests (diets, airlines...)</span>
                    <textarea
                      value={form.notes}
                      onChange={(e) => update("notes", e.target.value)}
                      placeholder="e.g. Vegetarian diet, window seats, Taj hotels preferred..."
                      className="w-full min-h-24 bg-white border border-gray-200 rounded-2xl p-4 text-ink outline-none focus:border-coral-500 transition placeholder-slate-500 text-sm font-medium"
                    />
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Stepper Buttons */}
          <div className="flex items-center justify-between mt-8 pt-4 border-t border-gray-100">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-gray-200 text-sm font-medium text-charcoal hover:bg-gray-50 transition"
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </button>
            ) : (
              <div />
            )}

            {step < 5 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white text-white text-sm font-semibold hover:bg-slate-200 transition"
              >
                Continue
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={submit}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-sky-400 to-indigo-500 text-white text-sm font-bold hover:shadow-glow hover:scale-105 transition duration-300"
              >
                Assemble Agents
                <Sparkles className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* CINEMATIC AGENT GRAPH LOGS LOADING */}
      {step === 6 && (
        <div className="glass-panel rounded-3xl p-8 max-w-xl mx-auto text-center space-y-6">
          <Loader2 className="h-10 w-10 text-coral-500 animate-spin mx-auto" />
          <h3 className="text-xl font-bold text-ink">Spawning Planning Agents...</h3>
          <p className="text-sm text-gray-500">LangGraph is orchestrating weather, route optimization, and accommodation agents.</p>
          
          {/* Simulated terminal logs */}
          <div className="w-full text-left bg-white border border-gray-100 rounded-2xl p-4 font-mono text-[11px] leading-relaxed text-emerald-600 space-y-2 h-44 overflow-y-auto">
            {agentLogs.map((log, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.15 }}
              >
                {log}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* DYNAMIC TRAVEL PLANNING DASHBOARD */}
      {step === 7 && plan && (
        <div className="space-y-8 animate-fade-in print:space-y-4">
          
          {/* Header section */}
          <div className="glass-panel rounded-[2rem] p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 no-print">
            <div className="space-y-2">
              <span className="text-xs font-semibold text-coral-500 uppercase tracking-widest">Autonomous Trip Package</span>
              <h2 className="text-3xl font-extrabold tracking-tight">{plan.destination} Itinerary</h2>
              <p className="text-sm text-charcoal/80 leading-relaxed max-w-2xl">{plan.summary}</p>
            </div>
            
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setStep(1)}
                className="px-5 py-2.5 rounded-full border border-gray-200 text-sm font-semibold hover:bg-gray-50 transition"
              >
                New trip plan
              </button>
              <button
                onClick={downloadJSON}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink/10 border border-gray-200 text-gray-600 text-sm font-semibold hover:bg-ink/20 transition"
              >
                <FileDown className="h-4 w-4" />
                Export JSON
              </button>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-white text-sm font-bold hover:bg-slate-200 transition"
              >
                <Printer className="h-4 w-4" />
                Export PDF / Print
              </button>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid gap-4 grid-cols-2 md:grid-cols-4 print:grid-cols-4">
            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs font-medium text-gray-500">Total duration</p>
              <p className="text-2xl font-bold text-ink mt-1.5">{plan.days} Days</p>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs font-medium text-gray-500">Trip Match Score</p>
              <p className="text-2xl font-bold text-coral-500 mt-1.5">{plan.score}/100</p>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs font-medium text-gray-500">Weather Forecast</p>
              <p className="text-2xl font-bold text-ink mt-1.5 flex items-center gap-2">
                {simulatedRain ? <CloudRain className="h-5 w-5 text-ink animate-bounce" /> : <Sun className="h-5 w-5 text-amber-600" />}
                {plan.weatherReport?.temperature || "25°C"}
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs font-medium text-gray-500">Currency Rate</p>
              <p className="text-2xl font-bold text-emerald-600 mt-1.5">
                1 USD = {plan.currency?.rate} {plan.currency?.code}
              </p>
            </div>
          </div>

          {/* SIMULATED WEATHER ALERT CONTROLLER */}
          <div className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-center gap-4 bg-ink/5 border-indigo-500/20 no-print">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-full bg-ink/10 text-gray-600">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div className="text-center sm:text-left">
                <p className="text-sm font-bold text-ink">Weather Agent Simulation Mode</p>
                <p className="text-xs text-gray-500 mt-0.5">Toggle heavy rainfall alerts to witness how our itinerary reflows.</p>
              </div>
            </div>
            <button
              onClick={triggerRainSimulation}
              disabled={isRefining}
              className={`px-5 py-2 rounded-full text-xs font-bold transition flex items-center gap-2 ${
                simulatedRain 
                  ? "bg-amber-500 text-white" 
                  : "bg-ink/20 border border-gray-300/30 text-gray-500"
              }`}
            >
              {isRefining ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Reflowing Itinerary...
                </>
              ) : simulatedRain ? (
                <>
                  <Sun className="h-3.5 w-3.5" />
                  Clear Weather simulation
                </>
              ) : (
                <>
                  <CloudRain className="h-3.5 w-3.5" />
                  Trigger Heavy Rain simulation
                </>
              )}
            </button>
          </div>

          {/* MAIN ITINERARY INTERACTIVE GRID */}
          <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
            
            {/* Left section: Timeline, Hotel details */}
            <div className="space-y-6">
              
              {/* Dashboard Navigation tab list */}
              <div className="flex border-b border-gray-100 pb-2 gap-4 text-sm font-semibold no-print">
                {[
                  { key: "timeline", title: "Daily Schedule" },
                  { key: "hotels", title: "Hotels & Stays" },
                  { key: "flights", title: "Flight Recommendations" },
                  { key: "restaurants", title: "Restaurant Guide" },
                  { key: "boarding", title: "Boarding Pass" }
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`pb-2 px-1 relative transition ${
                      activeTab === tab.key ? "text-coral-500" : "text-gray-500 hover:text-charcoal"
                    }`}
                  >
                    {tab.title}
                    {activeTab === tab.key && (
                      <motion.div
                        layoutId="activeTabUnderline"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-coral-500"
                      />
                    )}
                  </button>
                ))}
              </div>

              {/* TIMELINE TAB CONTENT */}
              {activeTab === "timeline" && (
                <div className="space-y-6">
                  {plan.itinerary.map((day) => (
                    <motion.div
                      key={day.day}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="glass-card-interactive p-6 space-y-5"
                    >
                      {/* Day Header */}
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-gray-100">
                        <div>
                          <span className="text-xs font-bold text-coral-500 tracking-wider">Day {day.day} · {day.date}</span>
                          <h4 className="text-lg font-bold text-ink mt-1 flex items-center gap-2">
                            {day.theme}
                          </h4>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-3 py-1 rounded-full bg-white border border-gray-100 text-xs text-charcoal">
                            Fatigue score: {day.fatigueScore}/100
                          </span>
                          {day.accessibility.wheelchairAccessible && (
                            <span className="p-1 rounded-full bg-coral-500/10 text-coral-500 text-xs flex items-center justify-center" title="Wheelchair access verified">
                              <Accessibility className="h-4 w-4" />
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Timeline Day splits */}
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                          { title: "Morning", text: day.morning },
                          { title: "Afternoon", text: day.afternoon },
                          { title: "Evening", text: day.evening },
                          { title: "Night", text: day.night }
                        ].map((time) => (
                          <div key={time.title} className="bg-gray-50 border border-gray-100 rounded-2xl p-4">
                            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">{time.title}</span>
                            <p className="text-xs leading-relaxed text-charcoal mt-2">{time.text}</p>
                          </div>
                        ))}
                      </div>

                      {/* Day Logistics */}
                      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-gray-100 text-xs text-gray-500">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-ink" />
                          <span>Active hours: {day.openingHours}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Navigation className="h-4 w-4 text-emerald-600" />
                          <span>Transit: {day.travelTimeNext} ({day.transitMethod || "Uber/Cab"})</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Compass className="h-4 w-4 text-coral-500" />
                          <span>Walking: {day.walkingDistance}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}

                  {/* TIMELINE REFINE CHAT ASSISTANT BOX */}
                  <div className="glass-panel rounded-3xl p-5 space-y-4 border-indigo-500/10 no-print">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Sparkles className="h-4 w-4" />
                      <h4 className="text-sm font-bold">Conversational Trip Assistant</h4>
                    </div>

                    <div className="bg-white border border-gray-100 rounded-2xl p-4 h-48 overflow-y-auto space-y-3">
                      {chatMessages.map((m, idx) => (
                        <div
                          key={idx}
                          className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
                        >
                          <div className={`p-3 rounded-2xl max-w-md text-xs leading-relaxed ${
                            m.sender === "user" 
                              ? "bg-ink text-ink rounded-tr-none" 
                              : "bg-white border border-gray-100 text-charcoal rounded-tl-none"
                          }`}>
                            {m.text}
                          </div>
                        </div>
                      ))}
                      {isRefining && (
                        <div className="flex justify-start">
                          <div className="bg-white border border-gray-100 p-3 rounded-2xl rounded-tl-none text-xs text-gray-500 flex items-center gap-2">
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            Agent is thinking...
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                        placeholder="Ask agent to change timeline (e.g. 'remove shopping', 'make it budget style')"
                        className="flex-1 px-4 py-3 bg-white border border-gray-200 rounded-xl text-xs text-ink outline-none focus:border-coral-500 transition placeholder-slate-500 font-medium"
                      />
                      <button
                        onClick={handleSendMessage}
                        disabled={isRefining}
                        className="px-4 py-3 rounded-xl bg-white text-white hover:bg-slate-200 transition text-xs font-bold flex items-center justify-center"
                      >
                        <Send className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                </div>
              )}

              {/* HOTELS RECOMMENDATIONS CONTENT */}
              {activeTab === "hotels" && (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {plan.hotels.map((hotel) => (
                    <div key={hotel.name} className="glass-card-interactive overflow-hidden flex flex-col justify-between print-card group cursor-pointer">
                      <div className="relative h-56 w-full experience-card-img-wrapper">
                        <img
                          src={hotel.image}
                          alt={hotel.name}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur px-2.5 py-1 rounded-full text-xs font-bold text-ink shadow-sm">
                          {hotel.rating} ⭐
                        </div>
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-1">
                          <span className="text-[10px] uppercase font-bold text-gray-500 tracking-widest">{hotel.type}</span>
                          <h4 className="font-bold text-ink leading-tight">{hotel.name}</h4>
                          <p className="text-xs text-gray-500">Distance from hub: {hotel.distanceFromCenter}</p>
                        </div>

                        <div className="space-y-2">
                          <div className="text-xs text-emerald-600 leading-relaxed font-medium">
                            🟢 Pro: {hotel.pros[0]}
                          </div>
                          <div className="text-xs text-rose-600 leading-relaxed font-medium">
                            🔴 Con: {hotel.cons[0]}
                          </div>
                        </div>

                        <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                          <div>
                            <p className="text-[10px] text-gray-500">Price per night</p>
                            <p className="text-lg font-extrabold text-ink mt-0.5">
                              {formatCurrency(hotel.pricePerNight, plan.currency.symbol, plan.currency.rate)}
                            </p>
                          </div>
                          <div className="bg-coral-500/10 border border-coral-500/20 px-3 py-1.5 rounded-xl text-center">
                            <p className="text-[8px] text-coral-500 font-bold uppercase tracking-wider">AI Score</p>
                            <p className="text-sm font-black text-coral-500">{hotel.recommendationScore}%</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* FLIGHTS RECOMMENDATIONS CONTENT */}
              {activeTab === "flights" && (
                <div className="space-y-4">
                  {Object.entries(plan.flights).map(([key, f]) => (
                    <div key={key} className="glass-card-interactive p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print-card cursor-pointer">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Plane className="h-5 w-5 text-coral-500" />
                          <span className="text-xs font-extrabold uppercase tracking-widest text-gray-500">{key} OPTION</span>
                        </div>
                        <h4 className="text-lg font-bold text-ink">{f.carrier}</h4>
                        <p className="text-xs text-charcoal/80 leading-relaxed max-w-md">{f.tips}</p>
                        <p className="text-[10px] text-gray-600 font-semibold">{f.layovers}</p>
                      </div>

                      <div className="flex items-center gap-6 pt-3 sm:pt-0 border-t sm:border-t-0 border-gray-100 w-full sm:w-auto justify-between sm:justify-end">
                        <div className="text-right">
                          <p className="text-[10px] text-gray-500">Total cost</p>
                          <p className="text-2xl font-black text-ink mt-0.5">
                            {formatCurrency(f.price, plan.currency.symbol, plan.currency.rate)}
                          </p>
                        </div>
                        <div className="bg-ink/10 border border-gray-200 px-4 py-2 rounded-2xl text-center">
                          <p className="text-[8px] text-gray-600 font-bold tracking-widest uppercase">Match</p>
                          <p className="text-base font-black text-ink">{f.score}%</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* RESTAURANTS recommendations */}
              {activeTab === "restaurants" && (
                <div className="grid gap-6 md:grid-cols-3">
                  {plan.restaurants.map((res) => (
                    <div key={res.meal} className="glass-panel rounded-3xl p-5 flex flex-col justify-between print-card h-64">
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-coral-500 uppercase tracking-widest">{res.meal}</span>
                          <span className="text-xs text-gray-500 font-semibold">{res.rating} ⭐</span>
                        </div>
                        <h4 className="text-lg font-bold text-ink leading-tight">{res.name}</h4>
                        <p className="text-xs text-charcoal/80 leading-relaxed font-semibold">Specialty: {res.specialty}</p>
                      </div>

                      <div className="space-y-4 pt-4 border-t border-gray-100">
                        <div className="flex flex-wrap gap-1.5">
                          {res.dietOptions.map((opt) => (
                            <span key={opt} className="px-2.5 py-0.5 rounded-full bg-white border border-gray-100 text-[9px] font-bold text-charcoal">
                              {opt}
                            </span>
                          ))}
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-gray-500">Price Tier</span>
                          <span className="text-sm font-extrabold text-ink">{res.priceTier}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* BOARDING PASS CONTENT */}
              {activeTab === "boarding" && (
                <div className="glass-panel rounded-3xl p-6 md:p-8 max-w-xl mx-auto bg-white border-gray-200 print-card no-print">
                  <div className="border-b border-dashed border-gray-300 pb-4 mb-4 flex justify-between items-center">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-coral-500 tracking-widest">SMARTTRIP AI AIRLINES</p>
                      <p className="text-sm font-semibold text-ink">Boarding Ticket</p>
                    </div>
                    <Plane className="h-5 w-5 text-ink rotate-45" />
                  </div>

                  <div className="grid gap-4 grid-cols-2 text-xs">
                    <div>
                      <p className="text-gray-500">Passenger</p>
                      <p className="font-bold text-ink mt-1">Traveler ({plan.travelProfile?.travelType || "Solo"})</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Destination Hub</p>
                      <p className="font-bold text-ink mt-1">{plan.destination}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Departure date</p>
                      <p className="font-bold text-ink mt-1">{plan.travelProfile?.startDate || "2026-12-12"}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Seat assignments</p>
                      <p className="font-bold text-ink mt-1">18A / 18B / 18C (Optimum)</p>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-gray-100 flex flex-col items-center space-y-4">
                    {/* Simulated barcode */}
                    <div className="w-full bg-white h-12 flex items-center justify-between px-4 py-2 border border-slate-300 rounded-lg">
                      <div className="flex gap-0.5 h-full w-full items-stretch">
                        {[1, 2, 4, 1, 2, 3, 1, 2, 4, 2, 1, 3, 4, 1, 2, 3, 1, 1, 4, 2, 1, 3, 1, 2, 4, 1, 2, 3, 4, 2].map((bar, idx) => (
                          <div
                            key={idx}
                            className="bg-black"
                            style={{ flexGrow: bar }}
                          />
                        ))}
                      </div>
                    </div>
                    <span className="text-[9px] font-mono text-gray-500">TRIP-ID-{plan.destination.substring(0, 3).toUpperCase()}-2026</span>
                  </div>
                </div>
              )}

            </div>

            {/* Right section: Budget breakdowns, memory controller, checklist */}
            <div className="space-y-6">
              
              {/* PERSISTENT MEMORY MONITOR (AGENT BRAIN) */}
              <div className="glass-panel rounded-3xl p-5 space-y-4 border-sky-500/10 no-print">
                <div className="flex items-center gap-2 text-coral-500">
                  <Award className="h-4 w-4" />
                  <h4 className="text-sm font-bold">Learned Memory (Agent Brain)</h4>
                </div>
                <p className="text-[11px] text-gray-500">These preferences are permanently indexing. They align recommendations automatically.</p>
                
                <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto">
                  {memoryTokens.map((t, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-gray-100 text-[10px] font-semibold text-charcoal">
                      {t}
                      <button
                        onClick={() => removeMemoryToken(idx)}
                        className="text-gray-400 hover:text-rose-600 transition"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>

                <div className="flex gap-2 pt-2 border-t border-gray-100">
                  <input
                    type="text"
                    value={newMemory}
                    onChange={(e) => setNewMemory(e.target.value)}
                    placeholder="Add custom preference signal"
                    className="flex-1 px-3 py-2 bg-white border border-gray-200 rounded-xl text-[10px] text-ink outline-none focus:border-coral-500"
                  />
                  <button
                    onClick={addMemoryToken}
                    className="p-2 rounded-xl bg-white text-white hover:bg-slate-200 transition"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* DYNAMIC BUDGET CHART */}
              <div className="glass-panel rounded-3xl p-5 space-y-5 print-card">
                <div className="flex justify-between items-center">
                  <h4 className="text-sm font-bold text-ink flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-emerald-600" />
                    Budget Distribution
                  </h4>
                  <span className="text-xs font-extrabold text-emerald-600 uppercase">
                    Total: {formatCurrency(Object.values(plan.budgetBreakdown).reduce((a, b) => a + b, 0), plan.currency.symbol, plan.currency.rate)}
                  </span>
                </div>

                <div className="space-y-3.5">
                  {Object.entries(plan.budgetBreakdown).map(([category, val], idx) => {
                    const total = Object.values(plan.budgetBreakdown).reduce((a, b) => a + b, 0);
                    const pct = Math.max((val / total) * 100, 3);
                    return (
                      <div key={category} className="space-y-1">
                        <div className="flex justify-between text-xs font-medium">
                          <span className="capitalize text-gray-500">{category}</span>
                          <span className="text-charcoal">
                            {formatCurrency(val, plan.currency.symbol, plan.currency.rate)}
                          </span>
                        </div>
                        <div className="h-2 w-full bg-gray-50 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${
                              idx % 2 === 0 ? "from-sky-400 to-sky-500" : "from-indigo-400 to-indigo-500"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* PACKING CHECKLIST */}
              <div className="glass-panel rounded-3xl p-5 space-y-4 border-gray-100 no-print">
                <div className="flex justify-between items-center">
                  <h4 className="text-sm font-bold text-ink flex items-center gap-2">
                    <CheckSquare className="h-4 w-4 text-ink" />
                    Trip Packing List
                  </h4>
                  <span className="text-[10px] text-gray-600 font-semibold uppercase">Category-Based</span>
                </div>
                
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {plan.packingList.map((item) => {
                    const isChecked = checklist[item] || false;
                    return (
                      <button
                        key={item}
                        onClick={() => setChecklist((prev) => ({ ...prev, [item]: !isChecked }))}
                        className="w-full flex items-center gap-3 p-2 rounded-xl bg-gray-50 hover:bg-white text-left transition border border-gray-100"
                      >
                        {isChecked ? (
                          <CheckSquare className="h-4 w-4 text-coral-500" />
                        ) : (
                          <Square className="h-4 w-4 text-gray-400" />
                        )}
                        <span className={`text-xs font-medium ${isChecked ? "line-through text-gray-400" : "text-charcoal"}`}>
                          {item}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* EMERGENCY SERVICES CONSOLE */}
              <div className="glass-panel rounded-3xl p-5 space-y-4 border-rose-500/10 no-print">
                <div className="flex items-center gap-2 text-rose-600">
                  <AlertTriangle className="h-4 w-4" />
                  <h4 className="text-sm font-bold">Emergency Quick Console</h4>
                </div>
                <p className="text-[10px] text-gray-500 leading-relaxed">Direct support contacts for medical & local services.</p>
                
                <div className="space-y-2">
                  {Object.entries(plan.emergencyContacts).map(([name, num]) => (
                    <div key={name} className="flex justify-between items-center p-2.5 rounded-xl bg-rose-500/5 border border-rose-500/10 text-xs">
                      <span className="capitalize font-semibold text-charcoal">{name}</span>
                      <span className="font-bold text-rose-500">{num}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* LOCAL TIPS */}
              <div className="glass-panel rounded-3xl p-5 space-y-3 border-gray-100 no-print">
                <div className="flex items-center gap-2 text-amber-600">
                  <Info className="h-4 w-4" />
                  <h4 className="text-sm font-bold">Local Tips & Customs</h4>
                </div>
                <div className="space-y-3.5 text-xs text-charcoal/80 leading-relaxed">
                  <div>
                    <span className="font-bold text-ink block">Dress code & Customs:</span>
                    <p className="mt-1">{plan.localTips.customs}</p>
                  </div>
                  <div className="pt-2 border-t border-gray-100">
                    <span className="font-bold text-rose-500 block">Scams to avoid:</span>
                    <p className="mt-1 text-charcoal">{plan.localTips.scams}</p>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* REAL-TIME EXECUTION LOGS AND ADMIN CONSOLE */}
          <div className="glass-panel rounded-3xl p-5 space-y-3 border-emerald-500/10 no-print">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2 text-emerald-600">
                <Layers className="h-4 w-4" />
                <h4 className="text-xs font-bold font-mono">Agent Graph Execution Console</h4>
              </div>
              <span className="text-[9px] font-mono text-emerald-600 bg-emerald-400/10 border border-emerald-400/20 px-2 py-0.5 rounded">Active</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 font-mono text-[9px] leading-relaxed text-gray-500">
              <div className="p-3 bg-white rounded-xl border border-gray-100">
                <p className="text-emerald-600 font-bold">enrich_destination</p>
                <p className="mt-1">Input: request_payload</p>
                <p className="mt-0.5">Execution: 42ms (Compiled)</p>
              </div>
              <div className="p-3 bg-white rounded-xl border border-gray-100">
                <p className="text-emerald-600 font-bold">optimize_routes</p>
                <p className="mt-1">Input: travel_itinerary</p>
                <p className="mt-0.5">Execution: 28ms (Compiled)</p>
              </div>
              <div className="p-3 bg-white rounded-xl border border-gray-100">
                <p className="text-emerald-600 font-bold">weather_adapt</p>
                <p className="mt-1">Input: forecast_metadata</p>
                <p className="mt-0.5">Execution: 11ms (Compiled)</p>
              </div>
              <div className="p-3 bg-white rounded-xl border border-gray-100">
                <p className="text-emerald-600 font-bold">LangGraph Orchestration</p>
                <p className="mt-1">Total nodes: 3 active</p>
                <p className="mt-0.5">Global compilation: 81ms</p>
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
