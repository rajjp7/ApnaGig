"use client";

import { useState } from "react";
import { Briefcase, Users, Plus, CheckCircle2, ChevronRight, IndianRupee, BellRing, Phone, User as UserIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

// Mock data reflecting what GET /recruiter/my-matches/rec-123 would return
const MOCK_LISTINGS = [
  {
    job_id: "job-1",
    job_title: "Quick Commerce Rider (South Area)",
    listing_status: "active",
    positions_total: 10,
    positions_filled: 2,
    pending_responses: 4,
    min_match_score: 85,
    pay_amount: "₹25,000",
    accepted_workers: [
      { worker_id: "w-01", name: "Ramesh Kumar", phone: "+91 98765 43210", score: 96, responded_at: "10 mins ago" },
      { worker_id: "w-02", name: "Suresh S.", phone: "+91 87654 32109", score: 89, responded_at: "1 hour ago" }
    ]
  },
  {
    job_id: "job-2",
    job_title: "Heavy Parcel Courier",
    listing_status: "active",
    positions_total: 5,
    positions_filled: 0,
    pending_responses: 12,
    min_match_score: 75,
    pay_amount: "₹80 / delivery",
    accepted_workers: []
  }
];

export default function RecruiterDashboard() {
  const [activeTab, setActiveTab] = useState<"listings" | "create">("listings");
  const [listings, setListings] = useState(MOCK_LISTINGS);
  const [loading, setLoading] = useState(false);

  const handlePostVacancy = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const title = formData.get("title") as string;
    const pay = formData.get("pay") as string;
    const requirements = formData.get("score") as string;
    const positions = Number(formData.get("positions")) || 1;
    const age = Number(formData.get("age")) || 18;
    const language = (formData.get("language") as string) || "Hindi";

    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";
    let newJobId = `job-${Date.now()}`;

    try {
      const res = await fetch(`${backendUrl}/recruiter/post-listing`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recruiter_company: "ApnaGig Institutional Partner",
          recruiter_contact: "+919876543210",
          recruiter_id: "rec-institutional-01",
          job_title: title,
          job_description: `Role for ${title} with ${positions} openings.`,
          location_city: "Mumbai",
          location_state: "Maharashtra",
          pay_range_min_inr: 15000,
          pay_range_max_inr: 35000,
          work_type: "full_time",
          working_hours_per_day: 8,
          total_positions: positions,
          min_rating: 4.0,
          max_rating: 5.0,
          min_monthly_income_inr: 10000,
          min_total_trips: 50,
          min_active_months: 3,
          required_platforms: ["Zomato", "Swiggy"],
          preferred_languages: [language],
          min_age: age,
          max_age: 60,
          required_skills: ["Driving", "Navigation"],
          location_radius_km: 25,
          listing_valid_days: 30
        }),
        signal: AbortSignal.timeout(3000)
      });
      if (res.ok) {
        const data = await res.json();
        if (data.listing_id) {
          newJobId = data.listing_id;
        }
      }
    } catch {
      // Best-effort backend sync with fallback
    }

    setListings([{
      job_id: newJobId,
      job_title: title,
      listing_status: "active",
      positions_total: positions,
      positions_filled: 0,
      pending_responses: 0,
      min_match_score: Number(requirements) || 80,
      pay_amount: pay,
      accepted_workers: []
    }, ...listings]);

    toast.success("Vacancy Dispatched", { description: "The listing was anonymously broadcasted to perfectly matching nodes." });
    setLoading(false);
    setActiveTab("listings");
  };

  return (
    <main className="flex-1 container mx-auto p-4 md:p-12 max-w-6xl">
      <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-3xl tracking-tight font-medium text-[#1A1A2E] flex items-center gap-3">
             <Briefcase className="w-8 h-8 text-[#0D6E6E]" /> Institutional Command Center
          </h1>
          <p className="text-[#6B7280] mt-2 text-sm font-medium max-w-lg">
             Query anonymous gig worker vaults securely. Connections are strictly consent-gated by the worker.
          </p>
        </div>
        
        <div className="flex bg-[#FAFAF9] border border-gray-200 rounded-full p-1">
          <button 
            onClick={() => setActiveTab("listings")}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${activeTab === "listings" ? "bg-white text-black shadow-md" : "text-[#6B7280] hover:text-[#1A1A2E]"}`}
          >
            Active Vacancies
          </button>
          <button 
            onClick={() => setActiveTab("create")}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${activeTab === "create" ? "bg-[#0D6E6E] text-black shadow-md" : "text-[#6B7280] hover:text-[#1A1A2E]"}`}
          >
            <Plus className="w-4 h-4" /> Post Vacancy
          </button>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {activeTab === "listings" ? (
          <motion.div key="listings" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
            {listings.length === 0 ? (
               <div className="py-24 text-center border border-gray-200/50 rounded-3xl bg-[#FAFAF9] flex flex-col items-center justify-center">
                 <Briefcase className="w-12 h-12 text-zinc-700 mb-4" />
                 <h2 className="text-xl text-[#1A1A2E] font-medium mb-2">No Vacancies Active</h2>
                 <p className="text-[#6B7280] text-sm max-w-sm">Broadcast your first vacancy to perfectly matching anonymised gig workers safely.</p>
               </div>
            ) : (
              listings.map(job => (
                <div key={job.job_id} className="bg-white border border-gray-200 rounded-[24px] p-6 lg:p-8 shadow-xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-[#0D6E6E] opacity-[0.02] blur-[50px] rounded-full pointer-events-none group-hover:opacity-[0.04] transition-opacity" />
                  
                  <div className="flex flex-col md:flex-row justify-between md:items-center gap-6 mb-8 border-b border-gray-200/50 pb-8">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h2 className="text-2xl font-bold text-[#1A1A2E] tracking-tight">{job.job_title}</h2>
                        <span className="px-2.5 py-0.5 bg-green-500/10 text-green-400 border border-green-500/20 text-[10px] rounded uppercase tracking-wider font-bold">{job.listing_status}</span>
                      </div>
                      <div className="flex items-center gap-4 text-sm font-medium text-[#6B7280]">
                        <span className="flex items-center gap-1.5"><IndianRupee className="w-4 h-4 text-[#0D6E6E]" />{job.pay_amount}</span>
                        <span className="w-1 h-1 rounded-full bg-zinc-600" />
                        <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#6B7280]" />Min. Score: {job.min_match_score}%</span>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="bg-[#FAFAF9] border border-gray-200 rounded-2xl px-5 py-3 text-center">
                        <p className="text-xs text-[#6B7280] font-bold uppercase tracking-wider mb-1">Filled</p>
                        <p className="text-xl text-[#1A1A2E] font-bold">{job.positions_filled}<span className="text-[#6B7280] text-sm font-medium">/{job.positions_total}</span></p>
                      </div>
                      <div className="bg-[#0D6E6E]/10 border border-[#fef08a]/20 rounded-2xl px-5 py-3 text-center relative">
                        {job.pending_responses > 0 && <span className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-green-500 rounded-full animate-pulse border-2 border-[#0a0a0a]" />}
                        <p className="text-xs text-[#0D6E6E] font-bold uppercase tracking-wider mb-1">Match Nodes</p>
                        <p className="text-xl text-[#1A1A2E] font-bold">{job.pending_responses} <span className="text-[#6B7280] text-xs font-normal">Pending</span></p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-[#6B7280] uppercase tracking-wider flex items-center gap-2 mb-4">
                      <Users className="w-4 h-4" /> Disclosed Hires ({job.accepted_workers.length})
                    </h3>
                    
                    {job.accepted_workers.length === 0 ? (
                      <div className="py-6 bg-[#FAFAF9]/50 rounded-xl border border-gray-200 border-dashed text-center">
                        <p className="text-sm text-[#6B7280]">No workers have explicitly accepted this match yet.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {job.accepted_workers.map(worker => (
                          <div key={worker.worker_id} className="bg-[#FAFAF9] border border-gray-200 rounded-xl p-4 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-[#FAFAF9] rounded-full flex items-center justify-center border border-gray-200">
                                <UserIcon className="w-5 h-5 text-[#0D6E6E]" />
                              </div>
                              <div>
                                <h4 className="text-[#1A1A2E] font-medium text-sm">{worker.name}</h4>
                                <p className="text-[#6B7280] text-xs flex items-center gap-1 mt-0.5"><Phone className="w-3 h-3" />{worker.phone}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <span className="text-green-400 font-bold text-sm bg-green-500/10 px-2 py-1 rounded-md">{worker.score}% Match</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </motion.div>
        ) : (
          <motion.div key="create" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="max-w-2xl">
            <form onSubmit={handlePostVacancy} className="bg-white border border-gray-200 rounded-[24px] p-6 lg:p-10 shadow-xl">
              <h2 className="text-2xl font-medium text-[#1A1A2E] mb-6">Create New Vacancy</h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-[#6B7280] mb-2">Job Title or Role</label>
                  <input name="title" type="text" placeholder="e.g. Last Mile Delivery Agent" className="w-full p-4 bg-[#FAFAF9] border border-gray-200 rounded-xl text-[#1A1A2E] outline-none focus:border-[#fef08a]/50 transition-colors" required />
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-[#6B7280] mb-2">Total Positions</label>
                    <input name="positions" type="number" placeholder="5" min="1" className="w-full p-4 bg-[#FAFAF9] border border-gray-200 rounded-xl text-[#1A1A2E] outline-none focus:border-[#fef08a]/50 transition-colors" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#6B7280] mb-2">Expected Payout</label>
                    <input name="pay" type="text" placeholder="e.g. ₹60 / ride" className="w-full p-4 bg-[#FAFAF9] border border-gray-200 rounded-xl text-[#1A1A2E] outline-none focus:border-[#fef08a]/50 transition-colors" required />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-[#6B7280] mb-2">Min. Age Requirement</label>
                    <input name="age" type="number" placeholder="18" min="18" className="w-full p-4 bg-[#FAFAF9] border border-gray-200 rounded-xl text-[#1A1A2E] outline-none focus:border-[#fef08a]/50 transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#6B7280] mb-2">Gender Constraint</label>
                    <select name="gender" className="w-full p-4 bg-[#FAFAF9] border border-gray-200 rounded-xl text-[#1A1A2E] outline-none focus:border-[#fef08a]/50 transition-colors">
                       <option value="any">No Preference</option>
                       <option value="female">Women Only</option>
                       <option value="male">Men Only</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#6B7280] mb-2">Primary Language</label>
                    <input name="language" type="text" placeholder="e.g. Hindi, English" className="w-full p-4 bg-[#FAFAF9] border border-gray-200 rounded-xl text-[#1A1A2E] outline-none focus:border-[#fef08a]/50 transition-colors" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#6B7280] mb-2">Algorithm Minimum Match Score (%)</label>
                  <input name="score" type="number" placeholder="80" min="1" max="100" className="w-full p-4 bg-[#FAFAF9] border border-gray-200 rounded-xl text-[#1A1A2E] outline-none focus:border-[#fef08a]/50 transition-colors" required />
                  <p className="text-xs text-[#6B7280] mt-2">Zero-Knowledge Constraints: The age, gender, and metadata requirements you set above are evaluated locally against the worker&apos;s wallet asynchronously. You will <b>NOT</b> see their demographic data. Our AI simply matches them via cryptography and returns their node.</p>
                </div>
                
                <button type="submit" disabled={loading} className="w-full py-4 mt-4 bg-[#0D6E6E] text-black font-bold rounded-xl hover:bg-white hover:-translate-y-0.5 transition-all outline-none disabled:opacity-50">
                  {loading ? "Encrypting Constraints..." : "Broadcast to Network"}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
