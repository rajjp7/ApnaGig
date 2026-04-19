"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Briefcase, Building2, CheckCircle2, ChevronRight, IndianRupee, MapPin, Search, Star, X, Bike, ShoppingBag, Package, ShoppingCart } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { toast } from "sonner";
import { useIdentityData } from "@/lib/useIdentityData";
import { useRouter } from "next/navigation";
import OpenToWorkToggle from "@/components/dashboard/OpenToWorkToggle";

export default function JobMatchesPage() {
  const { data } = useIdentityData();
  const router = useRouter();

  return (
    <main className="flex-1 container mx-auto p-4 md:p-12 max-w-5xl">
       <Link href="/dashboard" className="inline-flex items-center gap-2 text-[#6B7280] hover:text-[#1A1A2E] mb-8 transition-colors text-sm font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      <div className="mb-8">
        <OpenToWorkToggle />
      </div>

      {data?.openToWork ? (
        <MatchBoard />
      ) : (
        <div className="py-24 flex flex-col items-center justify-center border border-gray-200/50 rounded-3xl bg-[#FAFAF9]">
          <LockIcon />
          <h2 className="text-xl text-[#1A1A2E] font-medium mb-2">Visibility Locked</h2>
          <p className="text-[#6B7280] text-sm max-w-md text-center mb-6">You must enable #OpenToWork above to receive active blind recruitment matches globally on your node.</p>
        </div>
      )}
    </main>
  );
}

function LockIcon() {
  return (
    <div className="w-16 h-16 bg-[#FAFAF9] border border-gray-200 rounded-full flex items-center justify-center mb-6 shadow-xl">
      <svg className="w-8 h-8 text-[#6B7280]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    </div>
  );
}

const MOCK_JOBS = [
  {
    id: "j1",
    company: "Rapido",
    icon: Bike,
    title: "Bike Taxi Captain",
    type: "Gig Work",
    payType: "Per Ride",
    payAmount: "₹35 - ₹80",
    location: "Mumbai South",
    matchScore: 98,
    tags: ["Instant Payouts", "High Demand"],
    description: "Looking for highly rated 2-wheeler riders for peak office hours. Guaranteed minimum earnings of ₹600 for 4 hours of login time.",
    color: "from-yellow-400 to-orange-500"
  },
  {
    id: "j2",
    company: "Zepto",
    icon: ShoppingBag,
    title: "Quick Commerce Rider",
    type: "Full Time / Shift",
    payType: "Monthly + Incentives",
    payAmount: "₹22,000 - ₹28,000",
    location: "Andheri Hub",
    matchScore: 94,
    tags: ["Insurance Cover", "Fixed Shifts"],
    description: "Join our blazing fast 10-minute delivery network. Minimum 95% completion rate required from past platforms. PF and ESIC benefits included.",
    color: "from-purple-500 to-indigo-600"
  },
  {
    id: "j3",
    company: "Shadowfax",
    icon: Package,
    title: "E-commerce Delivery Partner",
    type: "Flexible",
    payType: "Per Delivery",
    payAmount: "₹45 - ₹65",
    location: "Navi Mumbai",
    matchScore: 88,
    tags: ["Bonus on 20+ runs", "B2B Shipments"],
    description: "Deliver small electronics and fashion apparel. Lower physical strain, higher value packages. Prior high-rating experience preferred.",
    color: "from-emerald-400 to-teal-500"
  },
  {
    id: "j4",
    company: "Blinkit",
    icon: ShoppingCart,
    title: "Grocery Courier",
    type: "Weekend Special",
    payType: "Per Order + Surge",
    payAmount: "₹50 Base",
    location: "Bandra West",
    matchScore: 82,
    tags: ["Weekend Surge", "Heavy Parcels"],
    description: "Looking for reliable riders for weekend grocery surges. Payouts are 1.5x on Saturday and Sunday evenings.",
    color: "from-rose-400 to-red-500"
  }
];

function MatchBoard() {
  const [jobs, setJobs] = useState<typeof MOCK_JOBS>([]);
  const [loading, setLoading] = useState(true);
  const [applied, setApplied] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"pending" | "applied">("pending");
  const [applyingId, setApplyingId] = useState<string | null>(null);

  useEffect(() => {
    // Simulated API fetch for hackathon demo
    const t = setTimeout(() => {
      setJobs(MOCK_JOBS);
      setLoading(false);
    }, 3000);
    return () => clearTimeout(t);
  }, []);

  const handleApply = (id: string, company: string) => {
    setApplyingId(id);
    // Simulate secure handshake delay
    setTimeout(() => {
      setApplied([...applied, id]);
      setApplyingId(null);
      toast.success(`Connection Accepted with ${company}`, { description: "Your contact details have been securely revealed to the recruiter." });
    }, 1200);
  };

  const handleReject = (id: string) => {
    setJobs(jobs.filter(j => j.id !== id));
    toast("Listing Rejected", { description: "Your rejection was entirely anonymous." });
  };

  const visibleJobs = activeTab === "pending" ? jobs.filter(j => !applied.includes(j.id)) : jobs.filter(j => applied.includes(j.id));

  if (loading) {
    return (
      <div className="w-full">
        <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div>
            <h1 className="text-3xl tracking-tight font-medium text-[#1A1A2E] flex items-center gap-3">
              <Briefcase className="w-8 h-8 text-[#0D6E6E]" /> Blind Matches
            </h1>
            <p className="text-[#6B7280] mt-2 text-sm font-medium max-w-lg">
              Fetching matches from recruiters...
            </p>
          </div>
        </header>

        <div className="py-20 text-center border border-gray-200/50 rounded-3xl bg-[#FAFAF9]">
          <div className="w-10 h-10 border-4 border-[#0D6E6E] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#6B7280] text-sm font-medium">Syncing your credential graph</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-3xl tracking-tight font-medium text-[#1A1A2E] flex items-center gap-3">
             <Briefcase className="w-8 h-8 text-[#0D6E6E]" /> Blind Matches
          </h1>
          <p className="text-[#6B7280] mt-2 text-sm font-medium max-w-lg">
             Based on your verified credentials. Your data is hidden until you explicitly accept a connection.
          </p>
        </div>
        
        <div className="flex bg-[#FAFAF9] border border-gray-200 rounded-full p-1">
          <button 
            onClick={() => setActiveTab("pending")}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${activeTab === "pending" ? "bg-white text-black shadow-md" : "text-[#6B7280] hover:text-[#1A1A2E]"}`}
          >
            Pending ({jobs.length - applied.length})
          </button>
          <button 
            onClick={() => setActiveTab("applied")}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${activeTab === "applied" ? "bg-[#0D6E6E] text-black shadow-md" : "text-[#6B7280] hover:text-[#1A1A2E]"}`}
          >
            Connected {applied.length > 0 && <span className="w-5 h-5 rounded-full bg-[#FAFAF9]/20 flex items-center justify-center text-xs">{applied.length}</span>}
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6">
        <AnimatePresence>
          {visibleJobs.length === 0 && (
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-20 text-center border border-gray-200/50 rounded-3xl bg-[#FAFAF9]">
               <Search className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
               <h3 className="text-lg font-medium text-[#1A1A2E] mb-1">No listings found</h3>
               <p className="text-[#6B7280] text-sm">You have no {activeTab} matches at the moment.</p>
             </motion.div>
          )}

          {visibleJobs.map((job) => (
            <motion.div 
              key={job.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-gray-200 rounded-[24px] p-6 md:p-8 shadow-xl relative overflow-hidden group hover:border-gray-300 transition-colors"
            >
              {/* Top Banner Gradient */}
              <div className={`absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r ${job.color} opacity-80`} />
              
              <div className="flex justify-between items-start mb-6">
                <div className="flex gap-4 items-center">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center bg-gradient-to-br ${job.color} shadow-lg shrink-0`}>
                    <job.icon className="w-7 h-7 text-[#1A1A2E]" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#1A1A2E] mb-1">{job.title}</h2>
                    <div className="flex items-center gap-2 text-[#6B7280] text-sm font-medium">
                       <span>{job.company}</span>
                       <span className="w-1 h-1 rounded-full bg-zinc-600" />
                       <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#6B7280]" />{job.location}</span>
                    </div>
                  </div>
                </div>

                <div className="hidden md:flex items-center gap-2 bg-green-500/10 border border-green-500/20 px-3 py-1.5 rounded-full">
                  <Star className="w-4 h-4 text-green-400 fill-green-400" />
                  <span className="text-green-400 font-bold text-sm tracking-wide">{job.matchScore}% Match</span>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-[#FAFAF9]/50 border border-gray-200 rounded-xl p-4">
                  <p className="text-xs text-[#6B7280] uppercase tracking-wider font-semibold mb-1">Compensation</p>
                  <p className="text-[#1A1A2E] font-medium flex items-center gap-1.5"><IndianRupee className="w-4 h-4 text-[#0D6E6E]" />{job.payAmount}</p>
                </div>
                <div className="bg-[#FAFAF9]/50 border border-gray-200 rounded-xl p-4">
                  <p className="text-xs text-[#6B7280] uppercase tracking-wider font-semibold mb-1">Pay Structure</p>
                  <p className="text-[#1A1A2E] font-medium">{job.payType}</p>
                </div>
                <div className="bg-[#FAFAF9]/50 border border-gray-200 rounded-xl p-4">
                  <p className="text-xs text-[#6B7280] uppercase tracking-wider font-semibold mb-1">Work Type</p>
                  <p className="text-[#1A1A2E] font-medium">{job.type}</p>
                </div>
                <div className="bg-[#FAFAF9]/50 border border-gray-200 rounded-xl p-4 flex flex-col justify-center">
                  <div className="flex flex-wrap gap-2">
                    {job.tags.map(tag => (
                      <span key={tag} className="text-[10px] uppercase font-bold tracking-wider px-2 py-1 bg-gray-100 text-[#1A1A2E] rounded-md">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <p className="text-sm text-[#6B7280] leading-relaxed max-w-3xl mb-8">
                {job.description}
              </p>

              {activeTab === "pending" ? (
                <div className="flex items-center gap-4 pt-6 border-t border-gray-200">
                  <button 
                    onClick={() => handleApply(job.id, job.company)}
                    disabled={applyingId === job.id}
                    className="flex-1 md:flex-none px-8 py-3.5 bg-[#0D6E6E] text-white font-semibold rounded-xl hover:bg-[#0a5252] transition-all disabled:opacity-70 flex items-center justify-center gap-2"
                  >
                    {applyingId === job.id ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <>Accept & Reveal <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></>}
                  </button>
                  <button 
                    onClick={() => handleReject(job.id)}
                    disabled={applyingId === job.id}
                    className="px-6 py-3.5 bg-[#FAFAF9] text-[#6B7280] font-medium rounded-xl border border-gray-200 hover:text-[#1A1A2E] hover:bg-gray-100 transition-colors flex items-center justify-center"
                  >
                    Reject
                  </button>
                  
                  <p className="hidden md:block ml-auto text-xs text-[#6B7280]">
                     Recruiter contact is currently encrypted.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between pt-6 border-t border-gray-200 gap-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-6 h-6 text-green-400" />
                    <div>
                      <p className="text-[#1A1A2E] font-medium">Connection Accepted</p>
                      <p className="text-xs text-[#6B7280]">Your profile and contact info was securely released to {job.company}.</p>
                    </div>
                  </div>
                  <button className="px-6 py-3 bg-[#FAFAF9] border border-gray-200 rounded-xl text-[#1A1A2E] text-sm font-medium hover:bg-gray-100 flex items-center gap-2">
                    Message Recruiter <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
