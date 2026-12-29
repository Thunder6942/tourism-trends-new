import { useState, useEffect, useRef, useCallback } from "react";
import { createClient } from "@supabase/supabase-js";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend } from "chart.js";
import * as d3 from "d3";
import { MapPin, Leaf, Landmark, Smartphone, Users, TrendingUp, Globe, Star, ChevronRight, ChevronLeft, Sun, Moon, Download, MessageCircle, X, Send, LogIn, LogOut, UserCircle, Mail, Lock, Eye, EyeOff, CheckCircle, AlertCircle } from "lucide-react";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend);

// ── SUPABASE ──────────────────────────────────────────────────────────────────
const supabase = createClient(
  "https://fqcarqeivoagidrtkeuo.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZxY2FycWVpdm9hZ2lkcnRrZXVvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYwODUyOTUsImV4cCI6MjA5MTY2MTI5NX0.udvoS5FLAvLqwvweNtQWBC18lMChShZDSWODZOVzZ_k"
);

// ── DATA ──────────────────────────────────────────────────────────────────────
const ALL_YEARS = [2015,2016,2017,2018,2019,2020,2021,2022,2023,2024];
const DOMESTIC  = [520,560,590,630,670,220,360,420,470,540];
const INTERNAT  = [25,28,30,32,34,6,10,14,18,21];
const GDP_PCT   = [6.3,6.7,7.0,7.4,7.8,3.1,4.5,5.5,6.4,7.2];
const SEASONALITY = { months:["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"], domestic:[62,55,58,45,40,35,38,42,44,55,60,65], international:[4.2,3.8,3.5,2.8,2.2,1.8,1.9,2.1,2.3,3.1,3.6,3.9] };
const FOREIGN_ORIGINS = { labels:["Bangladesh","USA","UK","Canada","Australia","Germany","France","China","Sri Lanka","Others"], values:[22.1,13.5,9.8,5.2,4.1,3.6,3.2,2.8,2.4,33.3], colors:["#0E6BA8","#FF6B35","#27AE60","#F7931E","#8E44AD","#16A085","#C0392B","#D35400","#2980B9","#95a5a6"] };
const ALL_STATE_VISITORS = { "Uttar Pradesh":56,"Maharashtra":48,"Rajasthan":35,"Karnataka":31,"Kerala":28,"Tamil Nadu":29,"Gujarat":22,"West Bengal":18,"Himachal Pradesh":14,"Goa":12,"Madhya Pradesh":26,"Andhra Pradesh":20,"Telangana":17,"Odisha":13,"Uttarakhand":11,"Bihar":10,"Jharkhand":7,"Punjab":9,"Haryana":8,"Assam":6,"Chhattisgarh":5,"Jammu and Kashmir":8,"Sikkim":3,"Meghalaya":4,"Manipur":2,"Nagaland":2,"Tripura":3,"Arunachal Pradesh":2,"Mizoram":1,"Delhi":19,"Chandigarh":4,"Puducherry":5,"Lakshadweep":1,"Andaman and Nicobar Islands":4,"Dadra and Nagar Haveli and Daman and Diu":2,"Ladakh":3 };
const STATE_DATA = { "Uttar Pradesh":{value:56,color:"#c2185b",fact:"Religious & cultural tourism capital — Taj Mahal, Varanasi ghats, Mathura temples."},"Maharashtra":{value:48,color:"#0E6BA8",fact:"Financial hub meets coastal wonders; Ajanta & Ellora caves draw millions."},"Madhya Pradesh":{value:26,color:"#6a1fa0",fact:"Heart of India — Khajuraho temples, Kanha tiger reserve and Bhimbetka caves."},"Tamil Nadu":{value:29,color:"#C0392B",fact:"Chennai, Madurai & Ooty blend modern vibrancy with timeless Dravidian culture."},"Karnataka":{value:31,color:"#8E44AD",fact:"Silicon Valley of India meets ancient temples and diverse wildlife."},"Rajasthan":{value:35,color:"#F7931E",fact:"The Pink City and desert forts make it India's most photographed state."},"Andhra Pradesh":{value:20,color:"#00897b",fact:"Land of Tirupati — world's most-visited temple — plus pristine Araku Valley."},"Gujarat":{value:22,color:"#D35400",fact:"Land of lions, white desert, vibrant textile and handicraft heritage."},"Kerala":{value:28,color:"#27AE60",fact:"God's Own Country — backwaters, Ayurveda and lush hill stations."},"West Bengal":{value:18,color:"#16A085",fact:"Kolkata's colonial charm, Darjeeling tea estates and Sundarbans mangroves."} };
const ATTRACTIONS = { "Uttar Pradesh":[{name:"Taj Mahal",wiki:"Taj_Mahal"},{name:"Varanasi",wiki:"Varanasi"},{name:"Agra Fort",wiki:"Agra_Fort"}],"Rajasthan":[{name:"Hawa Mahal",wiki:"Hawa_Mahal"},{name:"Jaisalmer Fort",wiki:"Jaisalmer_Fort"},{name:"Lake Pichola",wiki:"Lake_Pichola"}],"Kerala":[{name:"Alleppey Backwaters",wiki:"Alleppey"},{name:"Munnar",wiki:"Munnar"},{name:"Kovalam Beach",wiki:"Kovalam"}],"Maharashtra":[{name:"Gateway of India",wiki:"Gateway_of_India"},{name:"Ajanta Caves",wiki:"Ajanta_Caves"},{name:"Lonavala",wiki:"Lonavala"}],"Karnataka":[{name:"Hampi",wiki:"Hampi"},{name:"Mysore Palace",wiki:"Mysore_Palace"},{name:"Coorg",wiki:"Kodagu_district"}],"Goa":[{name:"Baga Beach",wiki:"Baga_Beach"},{name:"Basilica of Bom Jesus",wiki:"Basilica_of_Bom_Jesus"},{name:"Dudhsagar Falls",wiki:"Dudhsagar_Falls"}],"Tamil Nadu":[{name:"Meenakshi Temple",wiki:"Meenakshi_Amman_Temple"},{name:"Marina Beach",wiki:"Marina_Beach"},{name:"Ooty",wiki:"Ooty"}],"Gujarat":[{name:"Rann of Kutch",wiki:"Rann_of_Kutch"},{name:"Gir Forest",wiki:"Gir_Forest_National_Park"},{name:"Somnath Temple",wiki:"Somnath_temple"}],"West Bengal":[{name:"Victoria Memorial",wiki:"Victoria_Memorial,_Kolkata"},{name:"Darjeeling",wiki:"Darjeeling"},{name:"Sundarbans",wiki:"Sundarbans"}],"Madhya Pradesh":[{name:"Khajuraho Temples",wiki:"Khajuraho_Group_of_Monuments"},{name:"Kanha Tiger Reserve",wiki:"Kanha_Tiger_Reserve"},{name:"Sanchi Stupa",wiki:"Sanchi"}],"Andhra Pradesh":[{name:"Tirupati Temple",wiki:"Tirumala_Venkateswara_Temple"},{name:"Araku Valley",wiki:"Araku_Valley"},{name:"Charminar",wiki:"Charminar"}] };
const TICKER_ITEMS = ["🏛️ Taj Mahal sees record 7.5M visitors in 2024","✈️ International arrivals projected to hit 30M by 2026","🌿 Eco-tourism sector growing at 15% annually","💻 Digital tourist passes launched in 12 major cities","🏥 Medical tourism revenue crosses ₹80,000 crore","🛕 Ramayana Circuit draws 3.2M pilgrims in Q1 2025"];
const TREND_DATA = [{icon:Leaf,title:"Eco-Tourism",description:"Growing demand for environmentally conscious travel, supporting local communities.",accent:"#27AE60"},{icon:Landmark,title:"Heritage Circuits",description:"Thematic routes like Ramayana and Buddhist circuits boost regional connectivity.",accent:"#FF9933"},{icon:Smartphone,title:"Digital Travel",description:"AI-powered planning, seamless mobile ticketing and digital payments everywhere.",accent:"#0E6BA8"},{icon:Users,title:"Experiential Stay",description:"Travellers prefer immersive homestays and authentic community-based interactions.",accent:"#8E44AD"}];
const NAME_MAP = {"Jammu & Kashmir":"Jammu and Kashmir","Arunanchal Pradesh":"Arunachal Pradesh","Dadra and Nagar Haveli":"Dadra and Nagar Haveli and Daman and Diu","Daman and Diu":"Dadra and Nagar Haveli and Daman and Diu","Andaman & Nicobar Island":"Andaman and Nicobar Islands","Andaman and Nicobar":"Andaman and Nicobar Islands","NCT of Delhi":"Delhi","Uttaranchal":"Uttarakhand","Orissa":"Odisha","Pondicherry":"Puducherry"};
const normName = p => { const r=p.NAME_1||p.st_nm||p.STATE||p.name||""; return NAME_MAP[r]||r; };

// ── HOOKS ─────────────────────────────────────────────────────────────────────
function useInView(t=0.2){const ref=useRef(null);const[v,setV]=useState(false);useEffect(()=>{const ob=new IntersectionObserver(([e])=>{if(e.isIntersecting)setV(true)},{threshold:t});if(ref.current)ob.observe(ref.current);return()=>ob.disconnect();},[t]);return[ref,v];}
function useCountUp(target,dur=1600,dec=0,go=false){const[v,setV]=useState(0);useEffect(()=>{if(!go)return;let s=null;const step=ts=>{if(!s)s=ts;const p=Math.min((ts-s)/dur,1);setV(parseFloat(((1-Math.pow(1-p,3))*target).toFixed(dec)));if(p<1)requestAnimationFrame(step);};requestAnimationFrame(step);},[target,dur,dec,go]);return v;}

// ── AUTH MODAL ────────────────────────────────────────────────────────────────
function AuthModal({ onClose, dark, onAuthSuccess }) {
  const [mode, setMode] = useState("login"); // login | signup | forgot
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null); // { type: "success"|"error", text }

  const bg   = dark ? "bg-gray-900" : "bg-white";
  const inp  = `w-full px-4 py-2.5 rounded-xl text-sm border outline-none transition ${dark ? "bg-gray-800 border-gray-700 text-gray-100 focus:border-[#0E6BA8]" : "bg-gray-50 border-gray-200 text-gray-800 focus:border-[#0E6BA8]"}`;
  const lbl  = `text-xs font-bold mb-1 block ${dark ? "text-gray-400" : "text-gray-500"}`;

  const handle = async () => {
    setLoading(true); setMsg(null);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name } } });
        if (error) throw error;
        setMsg({ type: "success", text: "Account created! Check your email to confirm." });
      } else if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        onAuthSuccess?.(); onClose();
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email);
        if (error) throw error;
        setMsg({ type: "success", text: "Password reset link sent to your email." });
      }
    } catch (e) {
      setMsg({ type: "error", text: e.message });
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}>
      <div className={`${bg} rounded-2xl shadow-2xl w-full max-w-sm p-6 relative`}>
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={18}/></button>

        <div className="flex items-center gap-2 mb-5">
          <div className="w-8 h-8 bg-[#FF9933] rounded-lg flex items-center justify-center"><MapPin size={14} className="text-white"/></div>
          <div>
            <h2 className={`text-base font-black ${dark?"text-white":"text-gray-800"}`} style={{fontFamily:"'Playfair Display',serif"}}>
              {mode==="login"?"Welcome Back":mode==="signup"?"Create Account":"Reset Password"}
            </h2>
            <p className={`text-xs ${dark?"text-gray-400":"text-gray-500"}`}>India Tourism Insights</p>
          </div>
        </div>

        <div className="space-y-3">
          {mode==="signup" && (
            <div><label className={lbl}>Full Name</label>
              <input className={inp} placeholder="Your name" value={name} onChange={e=>setName(e.target.value)}/>
            </div>
          )}
          <div><label className={lbl}>Email</label>
            <div className="relative"><Mail size={14} className="absolute left-3 top-3 text-gray-400"/>
              <input className={inp+" pl-9"} type="email" placeholder="you@email.com" value={email} onChange={e=>setEmail(e.target.value)}/>
            </div>
          </div>
          {mode!=="forgot" && (
            <div><label className={lbl}>Password</label>
              <div className="relative"><Lock size={14} className="absolute left-3 top-3 text-gray-400"/>
                <input className={inp+" pl-9 pr-9"} type={showPw?"text":"password"} placeholder="••••••••" value={password} onChange={e=>setPassword(e.target.value)}/>
                <button type="button" onClick={()=>setShowPw(p=>!p)} className="absolute right-3 top-3 text-gray-400">
                  {showPw?<EyeOff size={14}/>:<Eye size={14}/>}
                </button>
              </div>
            </div>
          )}
        </div>

        {msg && (
          <div className={`mt-3 flex items-start gap-2 text-xs p-3 rounded-xl ${msg.type==="error"?"bg-red-50 text-red-600":"bg-green-50 text-green-700"}`}>
            {msg.type==="error"?<AlertCircle size={13} className="mt-0.5 shrink-0"/>:<CheckCircle size={13} className="mt-0.5 shrink-0"/>}
            {msg.text}
          </div>
        )}

        <button onClick={handle} disabled={loading}
          className="mt-4 w-full py-2.5 rounded-xl text-white font-bold text-sm transition"
          style={{ background: loading ? "#94a3b8" : "linear-gradient(90deg,#0E6BA8,#FF9933)" }}>
          {loading ? "Please wait…" : mode==="login" ? "Sign In" : mode==="signup" ? "Create Account" : "Send Reset Link"}
        </button>

        <div className={`mt-4 text-center text-xs ${dark?"text-gray-400":"text-gray-500"}`}>
          {mode==="login" && (<>Don't have an account? <button className="text-[#0E6BA8] font-bold" onClick={()=>{setMode("signup");setMsg(null);}}>Sign up</button> · <button className="text-[#0E6BA8] font-bold" onClick={()=>{setMode("forgot");setMsg(null);}}>Forgot password?</button></>)}
          {mode==="signup" && (<>Already have an account? <button className="text-[#0E6BA8] font-bold" onClick={()=>{setMode("login");setMsg(null);}}>Sign in</button></>)}
          {mode==="forgot" && (<><button className="text-[#0E6BA8] font-bold" onClick={()=>{setMode("login");setMsg(null);}}>← Back to sign in</button></>)}
        </div>
      </div>
    </div>
  );
}

// ── FEEDBACK PANEL ────────────────────────────────────────────────────────────
function FeedbackPanel({ user, dark, onLoginRequired }) {
  const [category, setCategory] = useState("General");
  const [message, setMessage] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const categories = ["General","Data Request","Bug Report","Feature Idea","Destination Info"];
  const bg = dark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-100";
  const inp = `w-full px-3 py-2 rounded-xl text-sm border outline-none transition ${dark?"bg-gray-700 border-gray-600 text-gray-100 focus:border-[#0E6BA8]":"bg-gray-50 border-gray-200 text-gray-800 focus:border-[#0E6BA8]"}`;

  const handleSubmit = async () => {
    if (!user) { onLoginRequired(); return; }
    if (!message.trim()) { setError("Please enter a message."); return; }
    if (rating === 0) { setError("Please select a rating."); return; }
    setError(""); setLoading(true);
    const { error: err } = await supabase.from("feedback").insert({
      user_email: user.email,
      user_name: user.user_metadata?.full_name || user.email,
      category, message: message.trim(), rating,
    });
    setLoading(false);
    if (err) { setError("Submission failed: " + err.message); return; }
    setSubmitted(true);
  };

  if (submitted) return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 mb-12">
      <div className={`rounded-2xl p-8 border text-center ${bg}`} style={{boxShadow:"0 2px 12px rgba(0,0,0,0.05)"}}>
        <div className="text-4xl mb-3">🎉</div>
        <h3 className={`text-lg font-black mb-1 ${dark?"text-white":"text-gray-800"}`} style={{fontFamily:"'Playfair Display',serif"}}>Thank you for your feedback!</h3>
        <p className={`text-sm ${dark?"text-gray-400":"text-gray-500"}`}>Your response has been recorded. We'll use it to improve the dashboard.</p>
        <button onClick={()=>{setSubmitted(false);setMessage("");setRating(0);setCategory("General");}}
          className="mt-4 px-5 py-2 rounded-xl text-white text-sm font-bold" style={{background:"linear-gradient(90deg,#0E6BA8,#FF9933)"}}>
          Submit another
        </button>
      </div>
    </section>
  );

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 mb-12">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-1 h-7 bg-[#FF9933] rounded-full"/>
        <h2 className={`text-xl font-black ${dark?"text-gray-100":"text-gray-800"}`} style={{fontFamily:"'Playfair Display',serif"}}>Share Your Feedback</h2>
        {!user && <span className="ml-auto text-xs text-[#0E6BA8] font-bold bg-blue-50 px-3 py-1 rounded-full">Sign in to submit</span>}
      </div>
      <div className={`rounded-2xl p-6 border ${bg}`} style={{boxShadow:"0 4px 24px rgba(255,153,51,0.08)"}}>
        <div className="grid md:grid-cols-2 gap-5">
          <div>
            <label className={`text-xs font-bold block mb-1.5 ${dark?"text-gray-400":"text-gray-500"}`}>Category</label>
            <div className="flex flex-wrap gap-2 mb-4">
              {categories.map(c=>(
                <button key={c} onClick={()=>setCategory(c)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${category===c?"text-white border-transparent":"border-gray-200"}`}
                  style={category===c?{background:"linear-gradient(90deg,#0E6BA8,#0a4f82)"}:{color:dark?"#9ca3af":"#6b7280"}}>
                  {c}
                </button>
              ))}
            </div>
            <label className={`text-xs font-bold block mb-1.5 ${dark?"text-gray-400":"text-gray-500"}`}>Your Rating</label>
            <div className="flex gap-1 mb-4">
              {[1,2,3,4,5].map(s=>(
                <button key={s} onClick={()=>setRating(s)} onMouseEnter={()=>setHoverRating(s)} onMouseLeave={()=>setHoverRating(0)}
                  className="text-2xl transition-transform hover:scale-110">
                  {s<=(hoverRating||rating)?"⭐":"☆"}
                </button>
              ))}
              {rating>0 && <span className={`ml-2 text-xs font-semibold self-center ${dark?"text-gray-400":"text-gray-500"}`}>{["","Poor","Fair","Good","Great","Excellent"][rating]}</span>}
            </div>
          </div>
          <div>
            <label className={`text-xs font-bold block mb-1.5 ${dark?"text-gray-400":"text-gray-500"}`}>Your Message</label>
            <textarea className={inp+" resize-none"} rows={5}
              placeholder={user?"Share your thoughts, data requests, or feature ideas…":"Sign in to leave feedback"}
              value={message} onChange={e=>setMessage(e.target.value)} disabled={!user}/>
          </div>
        </div>
        {error && <p className="text-red-500 text-xs mt-2 flex items-center gap-1"><AlertCircle size={12}/>{error}</p>}
        <div className="flex items-center justify-between mt-4">
          {user
            ? <p className={`text-xs ${dark?"text-gray-500":"text-gray-400"}`}>Signed in as <span className="font-semibold">{user.email}</span></p>
            : <p className={`text-xs ${dark?"text-gray-500":"text-gray-400"}`}>You must be signed in to submit feedback.</p>
          }
          <button onClick={handleSubmit} disabled={loading||!user}
            className="px-5 py-2 rounded-xl text-white text-sm font-bold transition"
            style={{background:(!user||loading)?"#94a3b8":"linear-gradient(90deg,#0E6BA8,#FF9933)"}}>
            {loading?"Submitting…":"Submit Feedback"}
          </button>
        </div>
      </div>
    </section>
  );
}

// ── AI CHATBOT ────────────────────────────────────────────────────────────────
const CHATBOT_SYSTEM = `You are an expert India tourism assistant for the "India Tourism Insights" dashboard. You help users with:
- India travel FAQs (best time to visit, visa info, budgets, safety, food, transport)
- State-specific tourism info and top attractions
- Tourism statistics and data shown on this dashboard (domestic: 540M, international: 21M visitors in 2024; top states: UP 56M, Maharashtra 48M, Rajasthan 35M, Karnataka 31M, Tamil Nadu 29M, Kerala 28M; GDP contribution 9.2%; UNESCO sites: 42)
- Destination recommendations based on preferences
- Answering questions about charts and data on this page
Keep responses concise, friendly, and helpful. Use bullet points when listing multiple items. Always be enthusiastic about India's incredible tourism.`;

function TourismChatbot({ dark, user }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Namaste! 🙏 I'm your India Tourism AI assistant. Ask me anything — best destinations, travel tips, or questions about the data on this dashboard!" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { if (open) endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, open]);

  const send = async () => {
    const text = input.trim(); if (!text || loading) return;
    const newMessages = [...messages, { role: "user", content: text }];
    setMessages(newMessages); setInput(""); setLoading(true);
    try {
      const res = await fetch(
        "https://fqcarqeivoagidrtkeuo.supabase.co/functions/v1/chat",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: newMessages.map(m => ({ role: m.role, content: m.content })),
          }),
        }
      );
      const data = await res.json();
      const reply = data.content?.map(b => b.text).join("") || "Sorry, I couldn't get a response. Please try again.";
      setMessages(prev => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "⚠️ Connection error. Please check your internet and try again." }]);
    }
    setLoading(false);
  };

  const bubbleBg = (role) => role === "user"
    ? "linear-gradient(135deg,#0E6BA8,#0a4f82)"
    : dark ? "#1f2937" : "#f1f5f9";
  const bubbleText = (role) => role === "user" ? "white" : dark ? "#e5e7eb" : "#1e293b";

  const QUICK = ["Best time to visit India?", "Top 3 states to visit", "Show Kerala data", "Visa requirements for India"];

  return (
    <>
      {/* Floating button */}
      <button onClick={() => setOpen(o => !o)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full text-white shadow-2xl flex items-center justify-center transition-all hover:scale-110"
        style={{ background: "linear-gradient(135deg,#0E6BA8,#FF9933)", boxShadow: "0 8px 32px rgba(14,107,168,0.4)" }}>
        {open ? <X size={22} /> : <MessageCircle size={22} />}
        {!open && <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#FF9933] rounded-full border-2 border-white text-[8px] font-black text-white flex items-center justify-center">AI</span>}
      </button>

      {/* Chat window */}
      {open && (
        <div className={`fixed bottom-24 right-6 z-50 w-80 sm:w-96 rounded-2xl shadow-2xl flex flex-col overflow-hidden ${dark ? "bg-gray-900 border border-gray-700" : "bg-white border border-gray-100"}`}
          style={{ height: 480, boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
          {/* Header */}
          <div className="p-4 flex items-center gap-3" style={{ background: "linear-gradient(135deg,#0E6BA8,#0a4f82)" }}>
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center text-lg">🇮🇳</div>
            <div>
              <p className="text-white font-black text-sm">India Tourism AI</p>
              <p className="text-white/70 text-xs">Ask me anything about travel in India</p>
            </div>
            <div className="ml-auto flex items-center gap-1.5">
              <span className="w-2 h-2 bg-green-400 rounded-full"/>
              <span className="text-white/70 text-xs">Online</span>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ scrollbarWidth: "thin" }}>
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className="max-w-[85%] px-3 py-2 rounded-2xl text-xs leading-relaxed"
                  style={{ background: bubbleBg(m.role), color: bubbleText(m.role),
                    borderBottomRightRadius: m.role==="user"?4:undefined,
                    borderBottomLeftRadius: m.role==="assistant"?4:undefined }}>
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className={`px-4 py-3 rounded-2xl rounded-bl-sm flex gap-1 ${dark?"bg-gray-800":"bg-gray-100"}`}>
                  {[0,1,2].map(i=><span key={i} className="w-1.5 h-1.5 bg-gray-400 rounded-full" style={{animation:`bounce 1s ease infinite ${i*0.15}s`}}/>)}
                </div>
              </div>
            )}
            <div ref={endRef}/>
          </div>

          {/* Quick replies */}
          {messages.length < 3 && (
            <div className={`px-4 pb-2 flex flex-wrap gap-1.5 ${dark?"border-t border-gray-700":"border-t border-gray-100"}`} style={{paddingTop:8}}>
              {QUICK.map(q=>(
                <button key={q} onClick={()=>{setInput(q);setTimeout(()=>send(),0);}}
                  className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border transition ${dark?"border-gray-600 text-gray-300 hover:bg-gray-700":"border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className={`p-3 flex gap-2 ${dark?"border-t border-gray-700":"border-t border-gray-100"}`}>
            <input
              className={`flex-1 px-3 py-2 rounded-xl text-xs border outline-none transition ${dark?"bg-gray-800 border-gray-600 text-gray-100 focus:border-[#0E6BA8]":"bg-gray-50 border-gray-200 focus:border-[#0E6BA8]"}`}
              placeholder="Ask about India tourism…"
              value={input} onChange={e=>setInput(e.target.value)}
              onKeyDown={e=>{ if(e.key==="Enter") send(); }}/>
            <button onClick={send} disabled={!input.trim()||loading}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white transition"
              style={{ background: (!input.trim()||loading) ? "#94a3b8" : "linear-gradient(135deg,#0E6BA8,#FF9933)" }}>
              <Send size={14}/>
            </button>
          </div>
        </div>
      )}
      <style>{`@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}`}</style>
    </>
  );
}

// ── TICKER ────────────────────────────────────────────────────────────────────
function Ticker({dark}){const[off,setOff]=useState(0);const[paused,setPaused]=useState(false);const items=[...TICKER_ITEMS,...TICKER_ITEMS];useEffect(()=>{if(paused)return;const id=setInterval(()=>setOff(p=>(p+0.5)%(TICKER_ITEMS.length*340)),16);return()=>clearInterval(id);},[paused]);return(<div className={`text-white text-xs py-2 overflow-hidden cursor-pointer select-none ${dark?"bg-[#1a3a5c]":"bg-[#0E6BA8]"}`} onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)}><div className="flex items-center" style={{transform:`translateX(-${off}px)`,whiteSpace:"nowrap",width:"max-content"}}>{items.map((item,i)=><span key={i} className="inline-flex items-center px-8 border-r border-white/20 font-semibold">{item}</span>)}</div></div>);}

// ── KPI CARD ──────────────────────────────────────────────────────────────────
function KPICard({label,value,suffix,icon:Icon,color,decimals=0,index,dark}){const[ref,inView]=useInView(0.3);const count=useCountUp(value,1600+index*150,decimals,inView);return(<div ref={ref} className={`relative overflow-hidden rounded-2xl p-5 border ${dark?"bg-gray-800 border-gray-700":"bg-white border-gray-100"}`} style={{boxShadow:`0 4px 20px ${color}18`,transform:inView?"translateY(0)":"translateY(28px)",opacity:inView?1:0,transition:`transform 0.55s ease ${index*0.1}s, opacity 0.55s ease ${index*0.1}s`}}><div className="absolute top-0 right-0 w-28 h-28 rounded-full opacity-[0.07]" style={{background:color,transform:"translate(30%,-30%)"}}/><div className="flex items-start justify-between mb-3"><div className="p-2 rounded-xl" style={{background:`${color}18`}}><Icon size={18} style={{color}}/></div><span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">2024</span></div><div className="text-3xl font-black" style={{color,fontFamily:"'Playfair Display',serif"}}>{decimals>0?count.toFixed(decimals):Math.floor(count)}{suffix}</div><p className={`text-xs mt-1 font-medium ${dark?"text-gray-400":"text-gray-500"}`}>{label}</p></div>);}

// ── YEAR RANGE SLIDER ─────────────────────────────────────────────────────────
function YearRangeSlider({years,minIdx,maxIdx,onMinChange,onMaxChange,dark}){const pct=v=>(v/(years.length-1))*100;return(<div className="w-full px-1"><div className="flex justify-between text-xs font-bold mb-2"><span style={{color:"#0E6BA8"}}>{years[minIdx]}</span><span className={`text-[10px] font-medium ${dark?"text-gray-400":"text-gray-400"}`}>← drag handles →</span><span style={{color:"#FF9933"}}>{years[maxIdx]}</span></div><div className="relative h-10 flex items-center"><div className={`absolute w-full h-2 rounded-full ${dark?"bg-gray-600":"bg-gray-200"}`}/><div className="absolute h-2 rounded-full" style={{left:`${pct(minIdx)}%`,width:`${pct(maxIdx)-pct(minIdx)}%`,background:"linear-gradient(90deg,#0E6BA8,#FF9933)"}}/><input type="range" min={0} max={years.length-1} value={minIdx} onChange={e=>{const v=+e.target.value;if(v<maxIdx)onMinChange(v);}} className="absolute w-full appearance-none bg-transparent cursor-pointer" style={{zIndex:minIdx>years.length-3?5:3,height:"8px"}}/><input type="range" min={0} max={years.length-1} value={maxIdx} onChange={e=>{const v=+e.target.value;if(v>minIdx)onMaxChange(v);}} className="absolute w-full appearance-none bg-transparent cursor-pointer" style={{zIndex:4,height:"8px"}}/></div><div className="flex justify-between mt-1">{years.map((y,i)=>(<span key={y} className="text-[9px] font-semibold transition-all" style={{color:i>=minIdx&&i<=maxIdx?"#0E6BA8":dark?"#4b5563":"#d1d5db",transform:i===minIdx||i===maxIdx?"scale(1.25)":"scale(1)",display:"inline-block"}}>{y}</span>))}</div></div>);}

// ── D3 MAP ────────────────────────────────────────────────────────────────────
function IndiaMap({activeState,onHover,onStateClick,dark}){const svgRef=useRef(null);const containerRef=useRef(null);const[ready,setReady]=useState(false);const[loadError,setLoadError]=useState(false);const[tooltip,setTooltip]=useState(null);const activeRef=useRef(activeState);const colorScale=d3.scaleSequential().domain([0,56]).interpolator(d3.interpolate(dark?"#1e3a5f":"#c8e6fa","#0E6BA8"));const getFill=useCallback((name)=>{const v=ALL_STATE_VISITORS[name];return v?colorScale(v):dark?"#1e293b":"#dbeafe";},[dark]);const drawMap=useCallback((geoData)=>{const svgEl=svgRef.current;if(!svgEl)return;const W=svgEl.clientWidth||420,H=480;const svg=d3.select(svgEl);svg.selectAll("*").remove();svg.attr("viewBox",`0 0 ${W} ${H}`);const proj=d3.geoMercator().fitSize([W-10,H-10],geoData);const pathGen=d3.geoPath().projection(proj);svg.selectAll("path.state").data(geoData.features).enter().append("path").attr("class","state state-path").attr("d",pathGen).attr("fill",d=>getFill(normName(d.properties))).attr("fill-opacity",0.85).attr("stroke",dark?"#334155":"white").attr("stroke-width",0.6).style("cursor","pointer").on("mouseover",function(event,d){const name=normName(d.properties);const rect=containerRef.current?.getBoundingClientRect();setTooltip({name,x:event.clientX-rect.left,y:event.clientY-rect.top});onHover(name);d3.select(this).attr("stroke-width",1.8).attr("stroke","#ff9933").raise();}).on("mousemove",function(event){const rect=containerRef.current?.getBoundingClientRect();setTooltip(prev=>prev?{...prev,x:event.clientX-rect.left,y:event.clientY-rect.top}:prev);}).on("mouseout",function(_,d){const name=normName(d.properties);setTooltip(null);onHover(null);const isActive=activeRef.current===name;d3.select(this).attr("stroke",isActive?"#ff9933":dark?"#334155":"white").attr("stroke-width",isActive?2:0.6);}).on("click",(_,d)=>onStateClick(normName(d.properties)));const defs=svg.append("defs");const grad=defs.append("linearGradient").attr("id","cg2");grad.append("stop").attr("offset","0%").attr("stop-color",dark?"#1e3a5f":"#c8e6fa");grad.append("stop").attr("offset","100%").attr("stop-color","#0E6BA8");svg.append("rect").attr("x",10).attr("y",H-28).attr("width",100).attr("height",8).attr("rx",3).attr("fill","url(#cg2)").attr("opacity",0.85);svg.append("text").attr("x",10).attr("y",H-10).attr("font-size",7).attr("fill",dark?"#94a3b8":"#64748b").text("Fewer visitors");svg.append("text").attr("x",110).attr("y",H-10).attr("font-size",7).attr("fill",dark?"#94a3b8":"#64748b").attr("text-anchor","end").text("More visitors");setReady(true);},[getFill,onHover,onStateClick,dark]);useEffect(()=>{fetch("https://raw.githubusercontent.com/Subhash9325/GeoJson-Data-of-Indian-States/master/Indian_States").then(r=>r.json()).then(data=>drawMap(data)).catch(()=>fetch("https://raw.githubusercontent.com/geohacker/india/master/state/india_telengana.geojson").then(r=>r.json()).then(data=>drawMap(data)).catch(()=>setLoadError(true)));},[]);useEffect(()=>{activeRef.current=activeState;if(!ready||!svgRef.current)return;const svg=d3.select(svgRef.current);svg.selectAll("path.state").attr("fill-opacity",d=>!activeState?0.85:normName(d.properties)===activeState?1:0.25).attr("stroke",d=>normName(d.properties)===activeState?"#ff9933":dark?"#334155":"white").attr("stroke-width",d=>normName(d.properties)===activeState?2:0.6);if(activeState)svg.selectAll("path.state").filter(d=>normName(d.properties)===activeState).raise();},[activeState,ready,dark]);if(loadError)return<div className="flex items-center justify-center h-64 text-gray-400 text-sm text-center p-6"><div><div className="text-3xl mb-2">🗺️</div><p>Map failed to load</p></div></div>;return(<div ref={containerRef} className="relative w-full">{!ready&&<div className="flex items-center justify-center h-64"><div className="flex flex-col items-center gap-3"><div className="w-8 h-8 rounded-full" style={{border:"3px solid #0E6BA8",borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/><span className="text-xs text-gray-400">Loading map…</span></div></div>}<svg ref={svgRef} className="w-full" style={{display:ready?"block":"none",maxHeight:460}}/>{tooltip&&<div className="absolute pointer-events-none z-20 rounded-xl px-3 py-2 text-white shadow-xl text-xs" style={{left:Math.min(tooltip.x+12,240),top:Math.max(tooltip.y-56,4),background:STATE_DATA[tooltip.name]?.color||"#1e40af",maxWidth:190}}><div className="font-black text-sm">{tooltip.name}</div><div className="opacity-90 font-semibold">{ALL_STATE_VISITORS[tooltip.name]?`${ALL_STATE_VISITORS[tooltip.name]}M visitors (2024)`:"Data unavailable"}</div></div>}</div>);}

// ── ATTRACTIONS CAROUSEL ──────────────────────────────────────────────────────
function AttractionImage({wiki,name,dark}){const[src,setSrc]=useState(null);useEffect(()=>{setSrc(null);fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(wiki)}`).then(r=>r.json()).then(d=>{if(d.thumbnail?.source)setSrc(d.thumbnail.source);else setSrc("fallback");}).catch(()=>setSrc("fallback"));},[wiki]);if(!src)return(<div className={`w-full h-full flex items-center justify-center ${dark?"bg-gray-700":"bg-gray-100"}`}><div className="w-6 h-6 rounded-full" style={{border:"3px solid #0E6BA8",borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/></div>);if(src==="fallback")return(<div className={`w-full h-full flex items-center justify-center text-xs font-semibold ${dark?"bg-gray-700 text-gray-400":"bg-gray-100 text-gray-400"}`}>{name}</div>);return<img src={src} alt={name} className="w-full h-full object-cover"/>;}
function AttractionsCarousel({stateName,dark}){const[idx,setIdx]=useState(0);useEffect(()=>setIdx(0),[stateName]);const items=ATTRACTIONS[stateName];if(!items)return<div className={`text-xs text-center py-6 ${dark?"text-gray-500":"text-gray-400"}`}>Select a top-10 state to see attractions</div>;const prev=()=>setIdx(i=>(i-1+items.length)%items.length);const next=()=>setIdx(i=>(i+1)%items.length);return(<div><div className="relative rounded-xl overflow-hidden" style={{height:160}}><AttractionImage wiki={items[idx].wiki} name={items[idx].name} dark={dark}/><div className="absolute inset-0" style={{background:"linear-gradient(to top,rgba(0,0,0,0.6) 0%,transparent 60%)"}}/><div className="absolute bottom-0 left-0 p-3"><p className="text-white font-black text-sm" style={{fontFamily:"'Playfair Display',serif"}}>{items[idx].name}</p><p className="text-white/70 text-xs">{stateName}</p></div><button onClick={prev} className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60 transition"><ChevronLeft size={14}/></button><button onClick={next} className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60 transition"><ChevronRight size={14}/></button></div><div className="flex justify-center gap-1.5 mt-2">{items.map((_,i)=><div key={i} className="w-1.5 h-1.5 rounded-full transition-all" style={{background:i===idx?"#FF9933":dark?"#4b5563":"#d1d5db"}}/>)}</div></div>);}

// ── TREND CARD ────────────────────────────────────────────────────────────────
function TrendCard({icon:Icon,title,description,accent,index,dark}){const[ref,inView]=useInView(0.2);const[hov,setHov]=useState(false);return(<div ref={ref} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)} className={`relative rounded-2xl p-5 overflow-hidden ${dark?"bg-gray-800":"bg-white"}`} style={{border:`1.5px solid ${hov?accent:dark?"#374151":"#f0f0f0"}`,boxShadow:hov?`0 12px 36px ${accent}22`:"0 2px 12px rgba(0,0,0,0.05)",transform:inView?(hov?"translateY(-5px)":"translateY(0)"):"translateY(36px)",opacity:inView?1:0,transition:`all 0.5s ease ${index*0.1}s`}}><div className="absolute bottom-0 right-0 w-20 h-20 rounded-full opacity-[0.06]" style={{background:accent,transform:"translate(30%,30%)"}}/><div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{background:`${accent}15`}}><Icon size={20} style={{color:accent}}/></div><h4 className={`text-sm font-black mb-1 ${dark?"text-gray-100":"text-gray-800"}`} style={{fontFamily:"'Playfair Display',serif"}}>{title}</h4><p className={`text-xs leading-relaxed ${dark?"text-gray-400":"text-gray-500"}`}>{description}</p><div className="mt-3 flex items-center text-xs font-bold" style={{color:accent}}>Learn more<ChevronRight size={12} className="ml-1"/></div></div>);}

// ── EXPORT BUTTON ─────────────────────────────────────────────────────────────
function ExportBtn({chartRef,label,dark}){const handleExport=()=>{if(!chartRef?.current)return;const url=chartRef.current.toBase64Image("image/png",1);const a=document.createElement("a");a.href=url;a.download=`${label.replace(/\s+/g,"-").toLowerCase()}.png`;a.click();};return(<button onClick={handleExport} title={`Export ${label} as PNG`} className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border transition ${dark?"border-gray-600 text-gray-300 hover:bg-gray-700":"border-gray-200 text-gray-500 hover:bg-gray-50"}`}><Download size={12}/> Export</button>);}

// ── MAIN APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const [dark, setDark] = useState(false);
  const [user, setUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [minIdx, setMinIdx] = useState(0);
  const [maxIdx, setMaxIdx] = useState(ALL_YEARS.length - 1);
  const [activeState, setActiveState] = useState(null);
  const [hoveredState, setHoveredState] = useState(null);
  const [heroOffset, setHeroOffset] = useState(0);
  const [activeNav, setActiveNav] = useState("charts");
  const lineChartRef = useRef(null); const gdpChartRef = useRef(null);
  const seasonChartRef = useRef(null); const donutChartRef = useRef(null);

  // Auth listener
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => setUser(session?.user ?? null));
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => { const h = () => setHeroOffset(window.scrollY * 0.32); window.addEventListener("scroll", h, { passive: true }); return () => window.removeEventListener("scroll", h); }, []);
  useEffect(() => { const sections = ["charts","map","trends","outlook"]; const h = () => { for (const id of [...sections].reverse()) { const el = document.getElementById(id); if (el && window.scrollY >= el.offsetTop - 130) { setActiveNav(id); break; } } }; window.addEventListener("scroll", h, { passive: true }); return () => window.removeEventListener("scroll", h); }, []);

  const filteredYears = ALL_YEARS.slice(minIdx, maxIdx + 1);
  const filteredDom   = DOMESTIC.slice(minIdx, maxIdx + 1);
  const filteredInt   = INTERNAT.slice(minIdx, maxIdx + 1);
  const filteredGDP   = GDP_PCT.slice(minIdx, maxIdx + 1);
  const avgDom  = Math.round(filteredDom.reduce((a,b)=>a+b,0)/filteredDom.length);
  const avgInt  = (filteredInt.reduce((a,b)=>a+b,0)/filteredInt.length).toFixed(1);
  const peakDom = Math.max(...filteredDom);
  const peakYear = ALL_YEARS[minIdx + filteredDom.indexOf(peakDom)];

  const gridColor = dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
  const tickColor = dark ? "#9ca3af" : "#6b7280";
  const labelColor = dark ? "#d1d5db" : "#374151";

  const covidPlugin = { id:"covidAnnotation", afterDraw(chart){ const idx=chart.data.labels?.indexOf(2020); if(idx===-1||idx===undefined)return; const x=chart.scales.x.getPixelForValue(idx); const{top,bottom}=chart.chartArea; const ctx=chart.ctx; ctx.save(); ctx.setLineDash([5,4]); ctx.strokeStyle=dark?"rgba(239,68,68,0.7)":"rgba(220,38,38,0.65)"; ctx.lineWidth=1.5; ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,bottom);ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle=dark?"rgba(239,68,68,0.85)":"rgba(220,38,38,0.9)"; ctx.font="bold 9px 'DM Sans',sans-serif"; ctx.textAlign="center"; const lbl="COVID-19"; const tw=ctx.measureText(lbl).width+10; const tx=Math.min(x,chart.chartArea.right-tw/2); ctx.beginPath();ctx.roundRect(tx-tw/2,top+2,tw,16,3);ctx.fill(); ctx.fillStyle="white";ctx.fillText(lbl,tx,top+12); ctx.restore(); } };

  const visitorsData = { labels:filteredYears, datasets:[{label:"Domestic (millions)",data:filteredDom,fill:true,backgroundColor:dark?"rgba(14,107,168,0.12)":"rgba(14,107,168,0.07)",borderColor:"#0E6BA8",tension:0.35,pointRadius:5,pointHoverRadius:9,pointBackgroundColor:"#0E6BA8",borderWidth:2.5},{label:"International (millions)",data:filteredInt,fill:true,backgroundColor:dark?"rgba(255,153,51,0.12)":"rgba(255,153,51,0.07)",borderColor:"#FF9933",tension:0.35,pointRadius:5,pointHoverRadius:9,pointBackgroundColor:"#FF9933",borderWidth:2.5}] };
  const chartOpts = (yLabel) => ({ responsive:true,maintainAspectRatio:false,interaction:{mode:"index",intersect:false},plugins:{legend:{position:"top",labels:{usePointStyle:true,padding:20,font:{size:11},color:labelColor}},tooltip:{backgroundColor:dark?"rgba(15,23,42,0.95)":"rgba(10,18,40,0.93)",padding:12,cornerRadius:10,titleFont:{size:13,weight:"bold"},bodyFont:{size:12}},covidAnnotation:{}},scales:{y:{beginAtZero:true,grid:{color:gridColor},ticks:{color:tickColor},title:{display:true,text:yLabel,font:{weight:"bold",size:10},color:tickColor}},x:{grid:{display:false},ticks:{color:tickColor}}},animation:{duration:700,easing:"easeInOutQuart"} });
  const gdpData = { labels:filteredYears, datasets:[{label:"Tourism % of GDP",data:filteredGDP,fill:true,backgroundColor:dark?"rgba(39,174,96,0.12)":"rgba(39,174,96,0.08)",borderColor:"#27AE60",tension:0.35,pointRadius:5,pointHoverRadius:9,pointBackgroundColor:"#27AE60",borderWidth:2.5}] };
  const seasonData = { labels:SEASONALITY.months, datasets:[{label:"Domestic (millions)",data:SEASONALITY.domestic,backgroundColor:"rgba(14,107,168,0.75)",borderRadius:5,borderSkipped:false},{label:"International (millions)",data:SEASONALITY.international,backgroundColor:"rgba(255,153,51,0.75)",borderRadius:5,borderSkipped:false}] };
  const seasonOpts = { responsive:true,maintainAspectRatio:false,plugins:{legend:{position:"top",labels:{usePointStyle:true,padding:16,font:{size:11},color:labelColor}},tooltip:{backgroundColor:dark?"rgba(15,23,42,0.95)":"rgba(10,18,40,0.93)",padding:10,cornerRadius:10}},scales:{y:{beginAtZero:true,grid:{color:gridColor},ticks:{color:tickColor},title:{display:true,text:"Avg Monthly (millions)",font:{size:10,weight:"bold"},color:tickColor}},x:{grid:{display:false},ticks:{color:tickColor}}},animation:{duration:600} };
  const donutData = { labels:FOREIGN_ORIGINS.labels, datasets:[{data:FOREIGN_ORIGINS.values,backgroundColor:FOREIGN_ORIGINS.colors,borderWidth:2,borderColor:dark?"#1f2937":"white",hoverOffset:8}] };
  const donutOpts = { responsive:true,maintainAspectRatio:false,cutout:"62%",plugins:{legend:{position:"right",labels:{boxWidth:10,font:{size:10},color:labelColor,padding:8}},tooltip:{backgroundColor:dark?"rgba(15,23,42,0.95)":"rgba(10,18,40,0.93)",padding:10,cornerRadius:10,callbacks:{label:c=>`${c.label}: ${c.parsed}%`}}},animation:{duration:600} };

  const displayActive = activeState || hoveredState;
  const stateNames = Object.keys(STATE_DATA);
  const stateCols = stateNames.map(n => STATE_DATA[n].color);
  const barColors = stateCols.map((c,i) => !displayActive || displayActive===stateNames[i] ? c : `${c}2a`);
  const statesData = { labels:stateNames, datasets:[{label:"Visitors 2024 (millions)",data:stateNames.map(n=>STATE_DATA[n].value),borderRadius:7,barThickness:20,backgroundColor:barColors,hoverBackgroundColor:stateCols}] };
  const statesOpts = { responsive:true,maintainAspectRatio:false,indexAxis:"y",onClick:(_,els)=>{if(els.length){const n=stateNames[els[0].index];setActiveState(p=>p===n?null:n);}},plugins:{legend:{display:false},tooltip:{backgroundColor:dark?"rgba(15,23,42,0.95)":"rgba(10,18,40,0.93)",padding:12,cornerRadius:10,callbacks:{label:c=>`${c.parsed.x}M visitors`}}},scales:{x:{beginAtZero:true,grid:{color:gridColor},ticks:{color:tickColor},title:{display:true,text:"Visitors (Millions)",font:{weight:"bold",size:10},color:tickColor}},y:{grid:{display:false},ticks:{font:{size:10},color:tickColor}}},animation:{duration:350} };

  const handleStateClick = useCallback(n => setActiveState(p => p===n ? null : n), []);
  const navItems = [{id:"charts",label:"Trends"},{id:"map",label:"Map"},{id:"trends",label:"Insights"},{id:"outlook",label:"2030"}];
  const card = `rounded-2xl p-5 border ${dark?"bg-gray-800 border-gray-700":"bg-white border-gray-100"}`;
  const cardShadow = c => ({boxShadow:`0 4px 24px ${c}${dark?"14":"08"}`});
  const sectionTitle = `text-xl font-black ${dark?"text-gray-100":"text-gray-800"}`;
  const muted = `text-xs ${dark?"text-gray-400":"text-gray-400"}`;

  return (
    <div className={`min-h-screen ${dark?"bg-gray-900 text-gray-100":"bg-[#f5f6f8] text-gray-800"}`} style={{fontFamily:"'DM Sans',sans-serif"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@400;500;600;700&display=swap');
        html{scroll-behavior:smooth;}
        input[type=range]{-webkit-appearance:none;appearance:none;height:8px;background:transparent;}
        input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;border-radius:50%;background:white;border:3px solid #0E6BA8;cursor:pointer;box-shadow:0 2px 10px rgba(14,107,168,0.45);}
        input[type=range]:last-of-type::-webkit-slider-thumb{border-color:#FF9933;box-shadow:0 2px 10px rgba(255,153,51,0.45);}
        .nav-pill{padding:5px 14px;border-radius:999px;font-size:12px;font-weight:700;transition:all 0.2s;}
        .nav-pill.active{background:#0E6BA8;color:white;}
        .nav-pill:not(.active){color:#6b7280;}
        .nav-pill:not(.active):hover{color:#0E6BA8;}
        @keyframes pingDot{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.7;transform:scale(1.4)}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:translateY(0)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        .hero-a{animation:fadeUp 0.85s ease both;}
      `}</style>

      <Ticker dark={dark}/>

      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur-sm" style={{background:dark?"rgba(17,24,39,0.96)":"rgba(255,255,255,0.96)",borderBottom:`1px solid ${dark?"#374151":"#eee"}`}}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex justify-between items-center">
          <h1 className="text-base font-black text-[#0E6BA8] flex items-center gap-2" style={{fontFamily:"'Playfair Display',serif"}}>
            <div className="w-7 h-7 bg-[#FF9933] rounded-lg flex items-center justify-center"><MapPin size={14} className="text-white"/></div>
            India Tourism Insights
          </h1>
          <div className="flex items-center gap-2">
            <nav className="hidden sm:flex items-center gap-1">
              {navItems.map(item=><a key={item.id} href={`#${item.id}`} className={`nav-pill ${activeNav===item.id?"active":""}`}>{item.label}</a>)}
            </nav>
            <button onClick={()=>setDark(d=>!d)} className={`w-9 h-9 rounded-xl flex items-center justify-center border transition ${dark?"bg-gray-700 border-gray-600 text-yellow-400":"bg-gray-100 border-gray-200 text-gray-600"}`}>
              {dark?<Sun size={16}/>:<Moon size={16}/>}
            </button>
            {/* Auth button */}
            {user ? (
              <div className="flex items-center gap-2">
                <div className={`hidden sm:flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl ${dark?"bg-gray-700 text-gray-200":"bg-gray-100 text-gray-700"}`}>
                  <UserCircle size={14}/>{user.user_metadata?.full_name?.split(" ")[0] || user.email.split("@")[0]}
                </div>
                <button onClick={()=>supabase.auth.signOut()} title="Sign out"
                  className={`w-9 h-9 rounded-xl flex items-center justify-center border transition ${dark?"border-gray-600 text-gray-300 hover:bg-gray-700":"border-gray-200 text-gray-500 hover:bg-gray-50"}`}>
                  <LogOut size={15}/>
                </button>
              </div>
            ) : (
              <button onClick={()=>setShowAuth(true)}
                className="flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl text-white transition hover:opacity-90"
                style={{background:"linear-gradient(90deg,#0E6BA8,#FF9933)"}}>
                <LogIn size={14}/> Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative h-[400px] md:h-[480px] overflow-hidden">
        <img src="https://images.unsplash.com/photo-1524492412937-b28074a5d7da" alt="India" className="w-full h-full object-cover" style={{transform:`translateY(${heroOffset}px) scale(1.15)`,transformOrigin:"center top"}}/>
        <div className="absolute inset-0" style={{background:"linear-gradient(to top,rgba(8,16,44,0.9) 0%,rgba(8,16,44,0.3) 55%,transparent 100%)"}}/>
        <div className="absolute inset-0 flex flex-col justify-end pb-10 px-6 sm:px-12">
          <div className="hero-a inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white/90 text-xs font-bold px-4 py-2 rounded-full mb-3 w-fit">
            <span className="w-2 h-2 bg-[#FF9933] rounded-full" style={{animation:"pingDot 1.5s ease infinite"}}/>
            Live Data Dashboard · 2024 Edition
          </div>
          <h2 className="hero-a text-4xl md:text-5xl font-black text-white mb-2 leading-tight" style={{fontFamily:"'Playfair Display',serif",animationDelay:"0.1s"}}>India's Tourism<br/>Evolution</h2>
          <p className="hero-a max-w-lg text-sm text-white/70 font-medium" style={{animationDelay:"0.25s"}}>Interactive visualisations of growth, destinations & future market dynamics.</p>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 -mt-8 relative z-10 mb-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[{label:"Domestic Visitors 2024",value:540,suffix:"M",icon:Users,color:"#0E6BA8",decimals:0},{label:"International Arrivals",value:21,suffix:"M",icon:Globe,color:"#FF9933",decimals:0},{label:"Tourism GDP Share",value:9.2,suffix:"%",icon:TrendingUp,color:"#27AE60",decimals:1},{label:"UNESCO Heritage Sites",value:42,suffix:"",icon:Star,color:"#8E44AD",decimals:0}]
            .map((k,i)=><KPICard key={k.label} {...k} index={i} dark={dark}/>)}
        </div>
      </section>

      {/* Visitor Trends + GDP */}
      <section id="charts" className="max-w-6xl mx-auto px-4 sm:px-6 mb-12">
        <div className="flex items-center gap-3 mb-5"><div className="w-1 h-7 bg-[#0E6BA8] rounded-full"/><h2 className={sectionTitle} style={{fontFamily:"'Playfair Display',serif"}}>Visitor Trends & GDP</h2></div>
        <div className={`${card} mb-4`} style={cardShadow("#000")}>
          <div className="flex items-center gap-2 mb-4"><span className={`text-sm font-bold ${dark?"text-gray-200":"text-gray-700"}`}>📅 Year Range Filter</span><span className="ml-auto text-xs text-white font-bold px-3 py-1 rounded-full" style={{background:"linear-gradient(90deg,#0E6BA8,#FF9933)"}}>{filteredYears[0]} – {filteredYears[filteredYears.length-1]}</span></div>
          <YearRangeSlider years={ALL_YEARS} minIdx={minIdx} maxIdx={maxIdx} onMinChange={setMinIdx} onMaxChange={setMaxIdx} dark={dark}/>
          <div className="grid grid-cols-3 gap-3 mt-5">{[{label:"Avg Domestic",value:`${avgDom}M`,color:"#0E6BA8"},{label:"Avg International",value:`${avgInt}M`,color:"#FF9933"},{label:"Peak Domestic",value:`${peakYear} · ${peakDom}M`,color:"#27AE60"}].map(s=>(<div key={s.label} className="rounded-xl p-3 text-center" style={{background:`${s.color}0d`,border:`1px solid ${s.color}22`}}><div className="text-sm font-black" style={{color:s.color,fontFamily:"'Playfair Display',serif"}}>{s.value}</div><div className={`text-[10px] font-semibold mt-0.5 ${dark?"text-gray-400":"text-gray-500"}`}>{s.label}</div></div>))}</div>
        </div>
        <div className="grid md:grid-cols-2 gap-5">
          <div className={card} style={cardShadow("#0E6BA8")}><div className="flex items-center justify-between mb-0.5"><h3 className={`text-sm font-bold ${dark?"text-gray-200":"text-gray-700"}`} style={{fontFamily:"'Playfair Display',serif"}}>Domestic vs International</h3><ExportBtn chartRef={lineChartRef} label="Visitor Trends" dark={dark}/></div><p className={`${muted} mb-4`}>Red line = COVID-19 impact (2020)</p><div className="h-[260px]"><Line ref={lineChartRef} data={visitorsData} options={chartOpts("Visitors (Millions)")} plugins={[covidPlugin]}/></div></div>
          <div className={card} style={cardShadow("#27AE60")}><div className="flex items-center justify-between mb-0.5"><h3 className={`text-sm font-bold ${dark?"text-gray-200":"text-gray-700"}`} style={{fontFamily:"'Playfair Display',serif"}}>Tourism % of GDP</h3><ExportBtn chartRef={gdpChartRef} label="GDP Contribution" dark={dark}/></div><p className={`${muted} mb-4`}>Share of national GDP attributed to tourism</p><div className="h-[260px]"><Line ref={gdpChartRef} data={gdpData} options={chartOpts("% of GDP")} plugins={[covidPlugin]}/></div></div>
        </div>
      </section>

      {/* Seasonality + Origins */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mb-12">
        <div className="flex items-center gap-3 mb-5"><div className="w-1 h-7 bg-[#8E44AD] rounded-full"/><h2 className={sectionTitle} style={{fontFamily:"'Playfair Display',serif"}}>Seasonality & Origins</h2></div>
        <div className="grid md:grid-cols-2 gap-5">
          <div className={card} style={cardShadow("#0E6BA8")}><div className="flex items-center justify-between mb-0.5"><h3 className={`text-sm font-bold ${dark?"text-gray-200":"text-gray-700"}`} style={{fontFamily:"'Playfair Display',serif"}}>Monthly Tourism Pattern</h3><ExportBtn chartRef={seasonChartRef} label="Seasonality" dark={dark}/></div><p className={`${muted} mb-4`}>Average monthly visitor arrivals (millions)</p><div className="h-[240px]"><Bar ref={seasonChartRef} data={seasonData} options={seasonOpts}/></div></div>
          <div className={card} style={cardShadow("#FF9933")}><div className="flex items-center justify-between mb-0.5"><h3 className={`text-sm font-bold ${dark?"text-gray-200":"text-gray-700"}`} style={{fontFamily:"'Playfair Display',serif"}}>Foreign Tourist Origins</h3><ExportBtn chartRef={donutChartRef} label="Tourist Origins" dark={dark}/></div><p className={`${muted} mb-4`}>Top source countries by % share of arrivals (2024)</p><div className="h-[240px]"><Doughnut ref={donutChartRef} data={donutData} options={donutOpts}/></div></div>
        </div>
      </section>

      {/* Map + Bar + Carousel */}
      <section id="map" className="max-w-6xl mx-auto px-4 sm:px-6 mb-12">
        <div className="flex items-center gap-3 mb-5"><div className="w-1 h-7 bg-[#FF9933] rounded-full"/><h2 className={sectionTitle} style={{fontFamily:"'Playfair Display',serif"}}>State Explorer</h2><span className={`text-xs ml-1 ${dark?"text-gray-500":"text-gray-400"}`}>· Hover or click any state</span></div>
        <div className="grid md:grid-cols-2 gap-5 mb-5">
          <div className={card} style={cardShadow("#FF9933")}>
            <div className="flex items-center justify-between mb-3"><h3 className={`text-sm font-bold ${dark?"text-gray-200":"text-gray-700"}`} style={{fontFamily:"'Playfair Display',serif"}}>India Tourism Map</h3>{displayActive&&<button onClick={()=>{setActiveState(null);setHoveredState(null);}} className={`text-xs border px-2 py-1 rounded-lg transition ${dark?"border-gray-600 text-gray-400 hover:bg-gray-700":"border-gray-200 text-gray-400 hover:bg-gray-50"}`}>Clear ✕</button>}</div>
            <IndiaMap activeState={displayActive} onHover={setHoveredState} onStateClick={handleStateClick} dark={dark}/>
            <div className="mt-3 rounded-xl p-3 transition-all duration-300" style={{background:displayActive&&STATE_DATA[displayActive]?`${STATE_DATA[displayActive].color}10`:dark?"#1f2937":"#f9fafb",border:`1.5px solid ${displayActive&&STATE_DATA[displayActive]?STATE_DATA[displayActive].color+"44":dark?"#374151":"#e5e7eb"}`,minHeight:52}}>
              {displayActive?(<div className="flex items-start gap-2"><div className="w-2.5 h-2.5 rounded-full mt-0.5 shrink-0" style={{background:STATE_DATA[displayActive]?.color||"#0E6BA8"}}/><div><span className="font-black text-sm" style={{color:STATE_DATA[displayActive]?.color||"#0E6BA8"}}>{displayActive}</span>{ALL_STATE_VISITORS[displayActive]&&<span className={`ml-2 text-xs font-semibold ${dark?"text-gray-400":"text-gray-400"}`}>{ALL_STATE_VISITORS[displayActive]}M visitors</span>}{STATE_DATA[displayActive]&&<p className={`text-xs mt-0.5 leading-relaxed ${dark?"text-gray-400":"text-gray-500"}`}>{STATE_DATA[displayActive].fact}</p>}</div></div>):<p className={`text-xs text-center py-1 ${dark?"text-gray-500":"text-gray-400"}`}>👆 Hover or click any state to explore</p>}
            </div>
          </div>
          <div className={card} style={cardShadow("#0E6BA8")}><h3 className={`text-sm font-bold mb-0.5 ${dark?"text-gray-200":"text-gray-700"}`} style={{fontFamily:"'Playfair Display',serif"}}>Top 10 States (2024)</h3><p className={`${muted} mb-4`}>Click a bar — syncs with the map ↗</p><div className="h-[380px]"><Bar data={statesData} options={statesOpts}/></div></div>
        </div>
        <div className={card} style={cardShadow("#FF9933")}><h3 className={`text-sm font-bold mb-3 ${dark?"text-gray-200":"text-gray-700"}`} style={{fontFamily:"'Playfair Display',serif"}}>🏛️ Top Attractions {displayActive&&STATE_DATA[displayActive]?`— ${displayActive}`:""}</h3><AttractionsCarousel stateName={displayActive} dark={dark}/></div>
      </section>

      {/* Trends */}
      <section id="trends" className="max-w-6xl mx-auto px-4 sm:px-6 mb-12">
        <div className="flex items-center gap-3 mb-5"><div className="w-1 h-7 bg-[#27AE60] rounded-full"/><h2 className={sectionTitle} style={{fontFamily:"'Playfair Display',serif"}}>Key Emerging Trends</h2></div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">{TREND_DATA.map((t,i)=><TrendCard key={t.title} {...t} index={i} dark={dark}/>)}</div>
      </section>

      {/* Outlook */}
      <section id="outlook" className="max-w-6xl mx-auto px-4 sm:px-6 mb-12">
        <div className="rounded-2xl overflow-hidden" style={{background:"linear-gradient(135deg,#0E6BA8 0%,#083d66 100%)",boxShadow:"0 16px 48px rgba(14,107,168,0.28)"}}>
          <div className="p-8 md:p-10">
            <div className="flex items-center gap-3 mb-1"><div className="w-1 h-7 bg-[#FF9933] rounded-full"/><h2 className="text-xl font-black text-white" style={{fontFamily:"'Playfair Display',serif"}}>Future Outlook: 2030 Vision</h2></div>
            <p className="text-white/50 text-xs mb-7 ml-4">India's strategic roadmap for tourism leadership</p>
            <div className="grid md:grid-cols-3 gap-4">
              {[{icon:"✈️",title:"100 New Airports",desc:"Upgraded connectivity to Tier 2/3 cities, making India's hinterlands accessible to global tourists."},{icon:"🪪",title:"Digital Travel Identity",desc:"Seamless digital passes for foreign tourists enabling quick, frictionless entry and exit at all major hubs."},{icon:"🏥",title:"Medical Tourism Hub",desc:"Positioning India as a global leader in wellness and specialised medical procedures."}]
                .map((item,i)=>(<div key={i} className="rounded-xl p-5 bg-white/10 border border-white/10 hover:bg-white/15 transition-all duration-300"><div className="text-3xl mb-3">{item.icon}</div><h4 className="font-bold text-white text-sm mb-2" style={{fontFamily:"'Playfair Display',serif"}}>{item.title}</h4><p className="text-white/60 text-xs leading-relaxed">{item.desc}</p></div>))}
            </div>
          </div>
        </div>
      </section>

      {/* Feedback */}
      <FeedbackPanel user={user} dark={dark} onLoginRequired={() => setShowAuth(true)}/>

      {/* Data Sources */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mb-12">
        <div className={`rounded-2xl p-6 border ${dark?"bg-gray-800 border-gray-700":"bg-white border-gray-100"}`} style={{boxShadow:"0 2px 12px rgba(0,0,0,0.05)"}}>
          <h3 className={`text-sm font-black mb-4 ${dark?"text-gray-200":"text-gray-700"}`} style={{fontFamily:"'Playfair Display',serif"}}>📚 Data Sources & References</h3>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
            {[{org:"Ministry of Tourism, India",doc:"Annual Report on India Tourism Statistics 2024",url:"https://tourism.gov.in"},{org:"UNWTO",doc:"World Tourism Barometer 2024 — South Asia",url:"https://www.unwto.org"},{org:"WTTC",doc:"Travel & Tourism Economic Impact: India 2024",url:"https://wttc.org"},{org:"Reserve Bank of India",doc:"Handbook of Statistics on the Indian Economy",url:"https://rbi.org.in"},{org:"IBEF",doc:"Tourism & Hospitality Industry Report 2024",url:"https://www.ibef.org/industry/tourism-hospitality-india"},{org:"Niti Aayog",doc:"National Tourism Policy Framework 2022–2030",url:"https://niti.gov.in"}]
              .map(s=>(<a key={s.org} href={s.url} target="_blank" rel="noopener noreferrer" className={`flex flex-col gap-1 p-3 rounded-xl border transition group ${dark?"border-gray-700 hover:border-[#0E6BA8]":"border-gray-100 hover:border-[#0E6BA8] hover:bg-blue-50/50"}`}><span className="text-[10px] font-black text-[#0E6BA8] uppercase tracking-wider">{s.org}</span><span className={`text-xs font-medium leading-snug ${dark?"text-gray-300":"text-gray-600"}`}>{s.doc}</span></a>))}
          </div>
          <p className={`text-[10px] mt-4 ${dark?"text-gray-500":"text-gray-400"}`}>* Visitor figures are a blend of official published data and estimates for 2023–2024. GDP contribution figures are based on WTTC methodology. Seasonality data represents approximate averages.</p>
        </div>
      </section>

      {/* Footer */}
      <footer className={`text-center py-5 text-xs ${dark?"bg-black text-gray-600":"bg-gray-900 text-gray-500"}`}>
        <span style={{fontFamily:"'Playfair Display',serif",fontStyle:"italic",color:dark?"#6b7280":"#aaa"}}>India Tourism Insights</span>
        <span className="mx-2" style={{color:"#374151"}}>·</span>2025 College Project Prototype
        <span className="mx-2" style={{color:"#374151"}}>·</span>Built with React, Chart.js, D3 & Supabase
      </footer>

      {/* Chatbot */}
      <TourismChatbot dark={dark} user={user}/>

      {/* Auth Modal */}
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} dark={dark} onAuthSuccess={() => setShowAuth(false)}/>}
    </div>
  );
}