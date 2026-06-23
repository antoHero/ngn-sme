import { useState, useEffect, useCallback, useRef } from "react";

// Load Manrope font
if (typeof document !== "undefined" && !document.getElementById("manrope-font")) {
 const link = document.createElement("link");
 link.id = "manrope-font";
 link.rel = "stylesheet";
 link.href = "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800;900&display=swap";
 document.head.appendChild(link);
 document.body.style.fontFamily = "'Manrope', sans-serif";
}

/* ─────────────────────────────────────────────────────────────
 SUBSCRIPTION PLANS
───────────────────────────────────────────────────────────── */
const PLANS = {
 free: {
 name: "Free", price: 0,
 color: "text-slate-500", badge: "bg-slate-100 text-slate-600", ring: "ring-slate-300",
 accent: "#64748b", gradient: "bg-gradient-to-br from-slate-400 to-slate-500",
 features: { customerRecords:false, multipleStaff:false, pnlReports:0, supplierManagement:false, debtTracking:false, prioritySupport:false, multiBranch:false, advancedAnalytics:false, apiAccess:false, accountManager:false },
 limits: { staff:1, branches:1, pnlPerWeek:0 },
 perks: ["Basic inventory","POS & sales","Low stock alerts","Data export","1 staff account"],
 },
 growth: {
 name: "Growth", price: 5000,
 color: "text-emerald-600", badge: "bg-emerald-50 text-emerald-700", ring: "ring-emerald-300",
 accent: "#10b981", gradient: "bg-gradient-to-br from-emerald-400 to-teal-500",
 features: { customerRecords:true, multipleStaff:true, pnlReports:4, supplierManagement:true, debtTracking:true, prioritySupport:true, multiBranch:false, advancedAnalytics:true, apiAccess:false, accountManager:false },
 limits: { staff:5, branches:1, pnlPerWeek:4 },
 perks: ["Everything in Free","Customer & debt records","Supplier management","Up to 5 staff","P&L reports","Advanced analytics","Priority support"],
 },
 pro: {
 name: "Pro", price: 9000,
 color: "text-violet-700", badge: "bg-violet-50 text-violet-700", ring: "ring-violet-400",
 accent: "#7c3aed", gradient: "bg-gradient-to-br from-violet-500 to-purple-600",
 features: { customerRecords:true, multipleStaff:true, pnlReports:999, supplierManagement:true, debtTracking:true, prioritySupport:true, multiBranch:true, advancedAnalytics:true, apiAccess:true, accountManager:false },
 limits: { staff:999, branches:999, pnlPerWeek:999 },
 perks: ["Everything in Growth","Multi-branch (unlimited)","Unlimited staff","API access","Unlimited P&L reports"],
 },
};

/* ─────────────────────────────────────────────────────────────
 UTILS
───────────────────────────────────────────────────────────── */
const fmt = (n) => "₦" + Number(n||0).toLocaleString("en-NG");
const fmtShort = (n) => { n=Number(n||0); if(n>=1e6) return "₦"+(n/1e6).toFixed(1)+"M"; if(n>=1e3) return "₦"+(n/1e3).toFixed(1)+"k"; return fmt(n); };
const timeAgo = (ts) => { const d=Date.now()-ts; if(d<60000) return "Just now"; if(d<3600000) return Math.floor(d/60000)+"m ago"; if(d<86400000) return Math.floor(d/3600000)+"h ago"; return new Date(ts).toLocaleDateString(); };
const greetWord = () => { const h=new Date().getHours(); return h<12?"Good morning":h<17?"Good afternoon":"Good evening"; };
const emojiFor = (name) => { const map={indomie:"🍜",noodle:"🍜",pasta:"🍝",milk:"🥛",rice:"🍚",garri:"🫘",beans:"🫘",yam:"🥔",tomato:"🍅",oil:"🫙",sugar:"🍬",salt:"🧂",flour:"🫙",coke:"🥤",drink:"🥤",water:"💧",bread:"🍞",biscuit:"🍪",egg:"🥚",chicken:"🍗",fish:"🐟",meat:"🥩",soap:"🧼",detergent:"🧴",dettol:"🧴",toothpaste:"🦷",tissue:"🧻",phone:"📱",milo:"🍫",pepper:"🌶️",onion:"🧅"}; const lc=(name||"").toLowerCase(); for(const[k,v] of Object.entries(map)) if(lc.includes(k)) return v; return "📦"; };
const uid = () => "id_"+Date.now()+"_"+Math.random().toString(36).slice(2,6);
const today0 = () => { const d=new Date(); return new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime(); };
const load = (k,def) => { try{ const v=localStorage.getItem(k); return v?JSON.parse(v):def; }catch{ return def; }};
const save = (k,v) => { try{ localStorage.setItem(k,JSON.stringify(v)); }catch{} };

/* ─────────────────────────────────────────────────────────────
 DEMO DATA
───────────────────────────────────────────────────────────── */
const DEMO_USER = {name:"Amara Okafor",phone:"+234 812 345 6789",email:"amara@example.com",bizName:"Amara's Provision Store",bizType:"provision",address:"Balogun Market, Lagos",state:"Lagos",avatar:"👩🏾‍💼",password:"demo123"};
const DEMO_INVENTORY = [
 {id:"i1",name:"Indomie Noodles",quantity:48,unit:"carton",costPrice:4200,sellingPrice:5000,lowStockThreshold:10,emoji:"🍜",
  subUnit:{name:"pack",ratio:10,sellingPrice:550}},
 {id:"i2",name:"Peak Milk (160g)",quantity:3,unit:"carton",costPrice:7000,sellingPrice:8500,lowStockThreshold:5,emoji:"🥛",
  subUnit:{name:"tin",ratio:12,sellingPrice:750}},
 {id:"i3",name:"Dangote Sugar (1kg)",quantity:22,unit:"bag",costPrice:800,sellingPrice:1000,lowStockThreshold:5,emoji:"🍬"},
 {id:"i4",name:"Coca-Cola (50cl)",quantity:4,unit:"carton",costPrice:2800,sellingPrice:3500,lowStockThreshold:5,emoji:"🥤",
  subUnit:{name:"bottle",ratio:24,sellingPrice:200}},
 {id:"i5",name:"Vegetable Oil (5L)",quantity:15,unit:"bottle",costPrice:5500,sellingPrice:6500,lowStockThreshold:3,emoji:"🫙"},
 {id:"i6",name:"Omo Detergent",quantity:12,unit:"carton",costPrice:4800,sellingPrice:6000,lowStockThreshold:5,emoji:"🧴",
  subUnit:{name:"sachet",ratio:20,sellingPrice:350}},
 {id:"i7",name:"Garri (5kg)",quantity:30,unit:"bag",costPrice:2500,sellingPrice:3200,lowStockThreshold:10,emoji:"🫘"},
 {id:"i8",name:"Golden Penny Rice",quantity:2,unit:"bag",costPrice:4500,sellingPrice:5500,lowStockThreshold:5,emoji:"🍚"},
 {id:"i9",name:"Milo (400g)",quantity:18,unit:"carton",costPrice:8000,sellingPrice:9500,lowStockThreshold:5,emoji:"🍫",
  subUnit:{name:"tin",ratio:12,sellingPrice:850}},
 {id:"i10",name:"Dettol Soap",quantity:60,unit:"piece",costPrice:400,sellingPrice:600,lowStockThreshold:20,emoji:"🧼"},
];
const DEMO_SALES = [
 {id:"s1",items:[{itemId:"i1",name:"Indomie Noodles",qty:2,sellingPrice:5000,costPrice:4200},{itemId:"i3",name:"Dangote Sugar",qty:1,sellingPrice:1000,costPrice:800}],totalAmount:11000,paymentMethod:"cash",note:"",timestamp:Date.now()-3600000},
 {id:"s2",items:[{itemId:"i5",name:"Vegetable Oil (5L)",qty:1,sellingPrice:6500,costPrice:5500}],totalAmount:6500,paymentMethod:"transfer",note:"Mama Ngozi",timestamp:Date.now()-1800000},
 {id:"s3",items:[{itemId:"i7",name:"Garri (5kg)",qty:3,sellingPrice:3200,costPrice:2500}],totalAmount:9600,paymentMethod:"pos",note:"",timestamp:Date.now()-900000},
 {id:"s4",items:[{itemId:"i2",name:"Peak Milk",qty:2,sellingPrice:8500,costPrice:7000}],totalAmount:17000,paymentMethod:"transfer",note:"",timestamp:Date.now()-7200000},
 {id:"s5",items:[{itemId:"i9",name:"Milo",qty:1,sellingPrice:9500,costPrice:8000},{itemId:"i10",name:"Dettol Soap",qty:5,sellingPrice:600,costPrice:400}],totalAmount:12500,paymentMethod:"cash",note:"",timestamp:Date.now()-86400000},
];
const DEMO_CUSTOMERS = [
 {id:"c1",name:"Mama Ngozi",phone:"08012345678",email:"",address:"5 Eko Street, Lagos",totalPurchases:45000,debtAmount:2500,creditSales:[],lastSeen:Date.now()-86400000,avatar:"👩🏾"},
 {id:"c2",name:"Alhaji Musa",phone:"07098765432",email:"musa@email.com",address:"Kano Road, Kaduna",totalPurchases:120000,debtAmount:0,creditSales:[],lastSeen:Date.now()-3600000,avatar:"👨🏾"},
 {id:"c3",name:"Chioma Adeyemi",phone:"09056781234",email:"",address:"Ikeja, Lagos",totalPurchases:32000,debtAmount:5000,creditSales:[],lastSeen:Date.now()-172800000,avatar:"👩🏽"},
];
const DEMO_SUPPLIERS = [
 {id:"sup1",name:"Lagos Wholesale Ltd",contact:"08031234567",category:"Provisions",outstanding:15000,lastDelivery:Date.now()-172800000},
 {id:"sup2",name:"Kano Foods Inc.",contact:"07065432198",category:"Grains",outstanding:0,lastDelivery:Date.now()-604800000},
];
const DEMO_STAFF = [
 {id:"st1",name:"Chisom Eze",role:"Cashier",phone:"08056781234",active:true},
 {id:"st2",name:"Emeka Obi",role:"Inventory Manager",phone:"07012349876",active:true},
];
const MOCK_PRODUCTS = [
 {name:"Indomie Noodles",unit:"carton",costPrice:4200,sellingPrice:5000},
 {name:"Peak Milk (160g)",unit:"carton",costPrice:7000,sellingPrice:8500},
 {name:"Dangote Sugar (1kg)",unit:"bag",costPrice:800,sellingPrice:1000},
 {name:"Golden Penny Rice (5kg)",unit:"bag",costPrice:4500,sellingPrice:5500},
 {name:"Vegetable Oil (5L)",unit:"bottle",costPrice:5500,sellingPrice:6500},
 {name:"Coca-Cola (50cl)",unit:"carton",costPrice:2800,sellingPrice:3500},
 {name:"Dettol Soap",unit:"carton",costPrice:3600,sellingPrice:4500},
 {name:"Omo Detergent",unit:"carton",costPrice:4800,sellingPrice:6000},
 {name:"Garri (5kg)",unit:"bag",costPrice:2500,sellingPrice:3200},
 {name:"Maggi Cubes",unit:"carton",costPrice:2400,sellingPrice:3000},
];

/* ─────────────────────────────────────────────────────────────
 HOOK: is mobile?
───────────────────────────────────────────────────────────── */
function useIsMobile() {
 const [mob, setMob] = useState(() => window.innerWidth < 768);
 useEffect(() => {
 const fn = () => setMob(window.innerWidth < 768);
 window.addEventListener("resize", fn);
 return () => window.removeEventListener("resize", fn);
 }, []);
 return mob;
}

/* ─────────────────────────────────────────────────────────────
 ROOT
───────────────────────────────────────────────────────────── */
export default function SwiftStock() {
 const isMobile = useIsMobile();

 /* ── shared state ── */
 const [screen, setScreen] = useState("splash");
 const [tab, setTab] = useState("home");
 const [user, setUser] = useState(() => load("ss_user", null));
 const [inventory, setInventory] = useState(() => load("ss_inv", []));
 const [sales, setSales] = useState(() => load("ss_sales",[]));
 const [customers, setCustomers] = useState(() => load("ss_cust", []));
 const [suppliers, setSuppliers] = useState(() => load("ss_supp", []));
 const [staff, setStaff] = useState(() => load("ss_staff",[]));
 const [cart, setCart] = useState([]);
 const [fuelCost, setFuelCost] = useState(() => load("ss_fuel", 0));
 const [subscription, setSubscription] = useState(() => load("ss_sub", {plan:"free",since:null,payHistory:[]}));
 const [settings, setSettings] = useState(() => load("ss_set", {receipt:false,oversell:false,sound:true,lowstock:true,currency:"₦ Naira",lowThreshold:5}));
 const [toast, setToast] = useState(null);
 const [modal, setModal] = useState(null);
 const [moreOpen, setMoreOpen] = useState(false);
 const [activeRole, setActiveRole] = useState(() => load("ss_role","manager"));
 const [activityLog, setActivityLog] = useState(() => load("ss_activity",[]));
 const isCashier = activeRole === "cashier";
 const [branches, setBranches] = useState(() => load("ss_branches", []));
 const [activeBranch, setActiveBranch] = useState(null);
 const [apiKey, setApiKey] = useState(() => load("ss_apikey", null));
 const [supportTickets, setSupportTickets] = useState(() => load("ss_tickets", []));
 const toastRef = useRef(null);

 /* ── derived ── */
 const plan = PLANS[subscription.plan] || PLANS.free;
 const features = plan.features;
 const todaySales = sales.filter(s => s.timestamp >= today0());
 const todayRev = todaySales.reduce((a,s) => a+s.totalAmount, 0);
 const todayProfit = todaySales.reduce((a,s) => a+s.items.reduce((b,i)=>b+(i.sellingPrice-i.costPrice)*i.qty,0),0) - fuelCost;
 const lowItems = inventory.filter(i => i.quantity <= i.lowStockThreshold);
 const totalRev = sales.reduce((a,s) => a+s.totalAmount, 0);
 const totalProfit = sales.reduce((a,s) => a+s.items.reduce((b,i)=>b+(i.sellingPrice-i.costPrice)*i.qty,0),0);

 /* ── persist ── */
 useEffect(()=>{ save("ss_user",user); },[user]);
 useEffect(()=>{ save("ss_inv",inventory); },[inventory]);
 useEffect(()=>{ save("ss_sales",sales); },[sales]);
 useEffect(()=>{ save("ss_cust",customers); },[customers]);
 useEffect(()=>{ save("ss_supp",suppliers); },[suppliers]);
 useEffect(()=>{ save("ss_staff",staff); },[staff]);
 useEffect(()=>{ save("ss_fuel",fuelCost); },[fuelCost]);
 useEffect(()=>{ save("ss_sub",subscription); },[subscription]);
 useEffect(()=>{ save("ss_set",settings); },[settings]);
 useEffect(()=>{ save("ss_branches",branches); },[branches]);
 useEffect(()=>{ save("ss_role",activeRole); },[activeRole]);
 useEffect(()=>{ save("ss_activity",activityLog); },[activityLog]);
 useEffect(()=>{ save("ss_apikey",apiKey); },[apiKey]);
 useEffect(()=>{ save("ss_tickets",supportTickets); },[supportTickets]);

 /* ── helpers ── */
 const showToast = useCallback((msg,type="ok")=>{
 clearTimeout(toastRef.current);
 setToast({msg,type});
 toastRef.current = setTimeout(()=>setToast(null),2800);
 },[]);

 const startApp = () => { setScreen("app"); setTab("home"); };

 const loadDemo = () => {
 setUser(DEMO_USER); setInventory(DEMO_INVENTORY); setSales(DEMO_SALES);
 setCustomers(DEMO_CUSTOMERS); setSuppliers(DEMO_SUPPLIERS); setStaff(DEMO_STAFF);
 setFuelCost(3000);
 setSubscription({plan:"growth",since:"2025-06-01",payHistory:[{plan:"Growth",amount:5000,date:"2025-06-01",status:"paid"}]});
 showToast("🎉 Demo loaded — Pro plan active");
 setScreen("app"); setTab("home");
 };

 const changePlan = (key) => {
 setSubscription(prev=>({...prev,plan:key,since:new Date().toISOString().split("T")[0],payHistory:[...(prev.payHistory||[]),{plan:PLANS[key].name,amount:PLANS[key].price,date:new Date().toISOString().split("T")[0],status:"paid"}]}));
 setModal(null);
 showToast(`✅ Switched to ${PLANS[key].name} plan`);
 };

 const gated = (key, label, action) => {
 if (!features[key]) { showToast(`🔒 ${label} requires a higher plan`); setTab("plans"); return; }
 action?.();
 };

 const logActivity = (action, detail="") => { setActivityLog(p => [{id:uid(), role:activeRole, action, detail, ts:Date.now()}, ...p].slice(0,200)); };
 const doLogout = () => { setCart([]); setScreen("splash"); showToast("👋 Logged out"); };

 /* ═══════════════════════════════════════════════════════════
 SHARED PANELS (used by both desktop & mobile)
 ═══════════════════════════════════════════════════════════ */

 /* ── Home Panel ── */
 function HomePanel() {
 return (
 <div className="h-full overflow-y-auto overflow-x-hidden">
 {/* Desktop hero greeting */}
 <div className="hidden md:block px-8 pt-8 pb-4">
 <h1 className="text-2xl font-black text-slate-800 tracking-tight">{greetWord()}, {(user?.name||"Trader").split(" ")[0]} 👋</h1>
 <p className="text-slate-400 text-sm mt-1">{user?.bizName} · <span className={`font-semibold ${plan.color}`}>{plan.name} Plan</span></p>
 </div>

 {/* Stats row — 2-col mobile, 4-col desktop, all equal height */}
 <div className="grid grid-cols-2 md:grid-cols-4 gap-3 px-4 md:px-8 py-4 md:pt-0 md:pb-5">
 {[
 {label:"Today's Revenue",val:fmtShort(todayRev),sub:todaySales.length+" txn"+(todaySales.length!==1?"s":"")},
 {label:"Net Profit",val:fmtShort(todayProfit),sub:fuelCost>0?`After ₦${fuelCost.toLocaleString()} overhead`:"No overhead"},
 {label:"Total Items",val:inventory.length,sub:"Products tracked"},
 {label:"Low Stock",val:lowItems.length,sub:lowItems.length>0?"Needs restock":"All stocked"},
 ].map(s=>(
 <div key={s.label} className="rounded-sm p-4 bg-white border border-slate-200 text-slate-800">
 <div className="text-xs font-bold uppercase tracking-wide text-slate-400 mb-1 leading-tight">{s.label}</div>
 <div className="text-xl md:text-2xl font-black">{s.val}</div>
 <div className="text-xs opacity-60 mt-1">{s.sub}</div>
 </div>
 ))}
 </div>

 {/* Fuel widget — full width, below stats */}
 <div className="mx-4 md:mx-8 mb-4 bg-emerald-50 border border-emerald-500 rounded-sm p-4 flex items-center gap-4">
 <div className="flex-1 min-w-0">
 <div className="text-xs font-bold text-slate-800 uppercase tracking-wide">Today's Overhead / Fuel</div>
 <div className="text-xl font-black text-slate-800 mt-0.5">{fuelCost>0?fmt(fuelCost):"Not set"}</div>
 </div>
 <button onClick={()=>setModal({type:"fuel"})} className="flex-shrink-0 bg-emerald-500 text-white text-sm font-bold px-4 py-2 rounded-sm hover:bg-emerald-600 transition-colors">Edit</button>
 </div>

 <div className="grid md:grid-cols-3 gap-6 px-4 md:px-8 pb-8">
 {/* Left column */}
 <div className="md:col-span-2 space-y-5">

 {/* Quick actions */}
 <div>
 <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Quick Actions</div>
 <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
 {[
 {icon:"➕",label:"Add Stock",sub:"Restock",fn:()=>setModal({type:"addstock"}),accent:true},
 {icon:"🛒",label:"New Sale",sub:"POS",fn:()=>setTab("sell")},
 {icon:"📊",label:"P&L Report",sub:features.pnlReports>0?`${plan.limits.pnlPerWeek}/week`:"Upgrade",fn:()=>features.pnlReports>0?setTab("reports"):setTab("plans")},
 {icon:"👥",label:"Customers",sub:features.customerRecords?"View records":"Upgrade",fn:()=>gated("customerRecords","Customer Records",()=>setModal({type:"customers"}))},
 ].map(q=>(
 <button key={q.label} onClick={q.fn} className={`flex flex-col items-start gap-2 p-4 rounded-sm border text-left transition-all hover:scale-[1.02] active:scale-[0.98] ${q.accent?"bg-emerald-500 border-emerald-500 ":"bg-white border-slate-200 hover:border-emerald-500"}`}>
 <div className={`w-10 h-10 rounded-sm flex items-center justify-center text-xl ${q.accent?"bg-white/20":"bg-slate-100"}`}>{q.icon}</div>
 <div>
 <div className={`text-sm font-bold ${q.accent?"text-white":"text-slate-800"}`}>{q.label}</div>
 <div className={`text-xs ${q.accent?"text-emerald-100":"text-slate-400"}`}>{q.sub}</div>
 </div>
 </button>
 ))}
 </div>
 </div>

 {/* Recent transactions */}
 <div className="bg-white border border-slate-200 rounded-sm overflow-hidden">
 <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
 <div className="text-sm font-black text-slate-800">Recent Transactions</div>
 <button onClick={()=>setTab("reports")} className="text-xs text-emerald-600 font-bold hover:underline">View all →</button>
 </div>
 {sales.length===0 ? (
 <div className="text-center py-10 text-slate-400 text-sm">No sales recorded yet</div>
 ) : [...sales].reverse().slice(0,5).map(s=>(
 <div key={s.id} className="flex items-center gap-4 px-5 py-3.5 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
  <div className="flex-1 min-w-0">
 <div className="text-sm font-semibold text-slate-800 truncate">{s.items.map(i=>i.name).join(", ")}</div>
 <div className="text-xs text-slate-400">{timeAgo(s.timestamp)} · {s.paymentMethod}</div>
 </div>
 <div className="text-sm font-black text-emerald-600 flex-shrink-0">{fmt(s.totalAmount)}</div>
 </div>
 ))}
 </div>
 </div>

 {/* Right column */}
 <div className="space-y-5">
 {/* Low stock */}
 <div className="bg-white border border-slate-200 rounded-sm overflow-hidden">
 <div className="px-5 py-4 border-b border-slate-100">
 <div className="text-sm font-black text-slate-800">⚠️ Low Stock</div>
 </div>
 {lowItems.length===0 ? (
 <div className="px-5 py-6 text-center text-sm text-slate-400">✅ All items well stocked</div>
 ) : lowItems.map(i=>(
 <div key={i.id} className="flex items-center gap-3 px-5 py-3 border-b border-slate-50 last:border-0">
 <div className="flex-1 min-w-0">
 <div className="text-sm font-semibold text-slate-800 truncate">{i.name}</div>
 <div className="text-xs text-red-500">{i.quantity} {i.unit}(s) left</div>
 </div>
 </div>
 ))}
 </div>

 {/* Plan card */}
 <div className={`${plan.gradient} rounded-sm p-5 text-white`}>
 <div className="text-xs font-bold uppercase tracking-widest opacity-70 mb-1">Current Plan</div>
 <div className="text-2xl font-black mb-1">{plan.name}</div>
 <div className="text-sm opacity-80">{plan.price===0?"Free forever":`₦${plan.price.toLocaleString()}/month`}</div>
 <button onClick={()=>setTab("plans")} className="mt-4 bg-white/20 hover:bg-white/30 text-white text-sm font-bold px-4 py-2 rounded-sm transition-colors w-full">
 {subscription.plan==="pro"?"Manage Plan":"Upgrade Plan →"}
 </button>
 </div>

 {/* All-time stats */}
 <div className="bg-white border border-slate-200 rounded-sm p-5">
 <div className="text-sm font-black text-slate-800 mb-4">All-Time Performance</div>
 <div className="space-y-3">
 {[
 ["Total Revenue",fmtShort(totalRev),"text-slate-800"],
 ["Gross Profit",fmtShort(totalProfit),"text-emerald-600"],
 ["Transactions",sales.length,"text-slate-800"],
 ["Margin",totalRev>0?((totalProfit/totalRev)*100).toFixed(1)+"%":"—","text-slate-800"],
 ].map(([l,v,c])=>(
 <div key={l} className="flex justify-between items-center">
 <span className="text-sm text-slate-500">{l}</span>
 <span className={`text-sm font-black ${c}`}>{v}</span>
 </div>
 ))}
 </div>
 </div>
 </div>
 </div>
 </div>
 );
 }

 /* ── Stock Panel ── */
 function StockPanel() {
 const [q,setQ] = useState("");
 const [filter,setFilter] = useState("all");
 let items = inventory.filter(i=>!q||i.name.toLowerCase().includes(q.toLowerCase()));
 if(filter==="low") items=items.filter(i=>i.quantity<=i.lowStockThreshold);
 if(filter==="ok") items=items.filter(i=>i.quantity>i.lowStockThreshold);
 const totalCost = inventory.reduce((a,i)=>a+i.quantity*i.costPrice,0);
 const totalSell = inventory.reduce((a,i)=>a+i.quantity*i.sellingPrice,0);

 return (
 <div className="h-full flex flex-col">
 {/* Toolbar */}
 <div className="flex-shrink-0 px-4 md:px-8 py-4 md:py-5 bg-white border-b border-slate-100">
 <div className="hidden md:flex items-center justify-between mb-4">
 <h2 className="text-xl font-black text-slate-800">Inventory</h2>
 <div className="flex gap-2">
               <button onClick={()=>setModal({type:"scan"})} className="bg-slate-800 hover:bg-slate-900 text-white font-bold text-sm px-3 py-2.5 rounded-sm transition-colors">📷 Scan</button>
               <button onClick={()=>setModal({type:"voice"})} className="bg-slate-800 hover:bg-slate-900 text-white font-bold text-sm px-3 py-2.5 rounded-sm transition-colors">🎙️ Voice</button>
               <button onClick={()=>setModal({type:"smarttext"})} className="bg-slate-800 hover:bg-slate-900 text-white font-bold text-sm px-3 py-2.5 rounded-sm transition-colors">📋 Smart Text</button>
               <button onClick={()=>setModal({type:"addstock"})} className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm px-4 py-2.5 rounded-sm transition-colors">➕ Add</button>
             </div>
 </div>
 <div className="flex gap-3">
 <div className="relative flex-1">
 <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
 <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search products…" className="w-full pl-9 pr-4 py-2.5 bg-slate-100 rounded-sm text-sm outline-none focus:ring-2 focus:ring-emerald-300"/>
 </div>
 <div className="flex gap-1.5 overflow-x-auto">
 {[["all","All"],["low","⚠️ Low"],["ok","✅ OK"]].map(([k,l])=>(
 <button key={k} onClick={()=>setFilter(k)} className={`flex-none text-xs font-bold px-3 py-2.5 rounded-sm ${filter===k?"bg-emerald-500 text-white":"bg-slate-100 text-slate-600"}`}>{l}</button>
 ))}
 </div>
 <div className="md:hidden flex gap-1.5 flex-none">
               <button onClick={()=>setModal({type:"scan"})} className="w-10 h-10 bg-slate-800 text-white rounded-sm flex items-center justify-center text-lg">📷</button>
               <button onClick={()=>setModal({type:"voice"})} className="w-10 h-10 bg-slate-800 text-white rounded-sm flex items-center justify-center text-lg">🎙️</button>
               <button onClick={()=>setModal({type:"smarttext"})} className="w-10 h-10 bg-slate-800 text-white rounded-sm flex items-center justify-center text-lg">📋</button>
               <button onClick={()=>setModal({type:"addstock"})} className="bg-emerald-500 text-white font-bold text-sm px-3 py-2.5 rounded-sm">+</button>
             </div>
 </div>
 {/* Summary chips */}
 <div className="flex gap-2 mt-3 overflow-x-auto pb-0.5">
 {[
 [`📦 ${inventory.length} Products`,"bg-slate-100 text-slate-600"],
 [`⚠️ ${lowItems.length} Low`,"bg-red-50 text-red-600"],
 [`Cost: ${fmtShort(totalCost)}`,"bg-slate-100 text-slate-800"],
 [`Value: ${fmtShort(totalSell)}`,"bg-emerald-50 text-emerald-700"],
 ].map(([t,cls])=>(
 <span key={t} className={`flex-none text-xs font-bold px-3 py-1.5 rounded-sm ${cls}`}>{t}</span>
 ))}
 </div>
 </div>

 {/* Table */}
 <div className="flex-1 overflow-y-auto px-4 md:px-8 py-4">
 {items.length===0 ? (
 <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
 <span className="text-5xl">{inventory.length===0?"📦":"🔍"}</span>
 <div className="text-lg font-black text-slate-700">{inventory.length===0?"No products yet":"No results"}</div>
 <div className="text-sm text-slate-400">{inventory.length===0?"Add your first product to get started":"Try a different search"}</div>
 {inventory.length===0 && <button onClick={()=>setModal({type:"addstock"})} className="mt-2 bg-emerald-500 text-white font-bold px-6 py-3 rounded-sm">➕ Add Product</button>}
 </div>
 ) : (
 /* Desktop table / Mobile cards */
 <div className="hidden md:block">
 <table className="w-full">
 <thead>
 <tr className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
 <th className="pb-3 text-left">Product</th>
 <th className="pb-3 text-right">Cost</th>
 <th className="pb-3 text-right">Sell Price</th>
 <th className="pb-3 text-right">Margin</th>
 <th className="pb-3 text-right">Stock</th>
 <th className="pb-3 text-right">Actions</th>
 </tr>
 </thead>
 <tbody>
 {items.map(item=>{
 const isLow=item.quantity<=item.lowStockThreshold;
 const margin=item.sellingPrice>0?((item.sellingPrice-item.costPrice)/item.sellingPrice*100).toFixed(1):0;
 return (
 <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors group">
 <td className="py-4 flex items-center gap-3">
 <div>
 <div className="text-sm font-bold text-slate-800">{item.name}</div>
 <div className="text-xs text-slate-400">{item.unit}</div>
 </div>
 </td>
 <td className="py-4 text-right text-sm font-semibold text-slate-600">{fmt(item.costPrice)}</td>
 <td className="py-4 text-right text-sm font-black text-slate-800">{fmt(item.sellingPrice)}</td>
 <td className="py-4 text-right"><span className="text-xs font-bold bg-emerald-50 text-emerald-700 px-2 py-1 rounded-sm">{margin}%</span></td>
 <td className="py-4 text-right">
 <span className={`text-sm font-black ${isLow?"text-red-600":"text-slate-800"}`}>{item.quantity} <span className="text-xs font-normal text-slate-400">{item.unit}s</span></span>
 {isLow&&<div className="text-xs text-red-500">⚠️ Low</div>}
 </td>
 <td className="py-4 text-right">
 <div className="flex gap-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
 <button onClick={()=>setModal({type:"addstock",editing:item})} className="text-xs font-bold bg-slate-100 text-slate-800 px-3 py-1.5 rounded-sm hover:bg-blue-100">Edit</button>
 <button onClick={()=>setModal({type:"deleteItem",item})} className="text-xs font-bold bg-red-50 text-red-500 px-3 py-1.5 rounded-sm hover:bg-red-100">Delete</button>
 </div>
 </td>
 </tr>
 );
 })}
 </tbody>
 </table>
 </div>
 )}
 {/* Mobile cards */}
 {items.length>0 && (
 <div className="md:hidden space-y-0">
 {items.map((item,idx)=>{
 const isLow=item.quantity<=item.lowStockThreshold;
 return (
 <div key={item.id} className={`bg-white flex items-center gap-3 px-4 py-3.5 border-x border-b border-slate-200 ${idx===0?"rounded-sm border-t":""} ${idx===items.length-1?"rounded-sm":""}`}>
 <div className="flex-1 min-w-0">
 <div className="text-sm font-bold text-slate-800 truncate">{item.name}</div>
 <div className="text-xs text-slate-400">₦{item.costPrice.toLocaleString()} cost · ₦{item.sellingPrice.toLocaleString()} sell</div>
 </div>
 <div className="text-right flex-shrink-0">
 <div className={`text-sm font-black ${isLow?"text-red-600":"text-slate-800"}`}>{item.quantity}</div>
 {isLow?<div className="text-xs text-red-500">⚠️ Low</div>:<div className="text-xs text-slate-400">{item.unit}s</div>}
 </div>
 <div className="flex gap-1">
 <button onClick={()=>setModal({type:"addstock",editing:item})} className="w-8 h-8 rounded-sm bg-slate-100 text-slate-800 text-sm flex items-center justify-center">✏️</button>
 <button onClick={()=>setModal({type:"deleteItem",item})} className="w-8 h-8 rounded-sm bg-red-50 text-red-500 text-sm flex items-center justify-center">🗑</button>
 </div>
 </div>
 );
 })}
 </div>
 )}
 </div>
 </div>
 );
 }

 /* ── Sell Panel ── */
  function SellPanel() {
  const [q,setQ]               = useState("");
  const [payMethod,setPay]     = useState("cash");
  const [payMode,setPayMode]   = useState("full");
  const [partialAmt,setPartial]= useState("");
  const [note,setNote]         = useState("");
  const [showCart,setShowCart] = useState(false);
  const [picker,setPicker]     = useState(null);
  const [pickerQty,setPickerQty] = useState(1);
  const [pickerUnit,setPickerUnit] = useState("");
  const [selCustomer,setSelCust]  = useState(null);
  const [showCustPick,setShowCP]  = useState(false);
  const [newCustMode,setNewCM]    = useState(false);
  const [newCust,setNewCust]      = useState({name:"",phone:"",address:"",avatar:"👤"});

  const [showReceipt,setShowReceipt] = useState(false);
  const [lastReceipt,setLastReceipt] = useState(null);

  const cartTotal = cart.reduce((a,c)=>a+c.sellingPrice*c.qty,0);
  const cartCount = cart.reduce((a,c)=>a+c.qty,0);
  const filtered  = inventory.filter(i=>!q||i.name.toLowerCase().includes(q.toLowerCase()));
  const UNITS = ["piece","carton","bag","bottle","pack","dozen","kg","litre","crate","roll","set","box"];
  const AVATARS_CP = ["👤","👩🏾","👨🏾","👩🏽","👨🏽","👴🏾","👵🏾","🧕🏾","👩🏾‍💼","👨🏾‍💼"];

  const openPicker = (item) => {
    if(item.quantity===0&&!settings.oversell){showToast("Out of stock");return;}
    setPicker(item); setPickerQty(1); setPickerUnit(item.unit);
  };

  const getUnitMeta = (item,sellUnit) => {
    if(!item) return {deductsQty:1,sellingPrice:item?.sellingPrice||0,costPrice:item?.costPrice||0};
    if(sellUnit===item.unit) return {deductsQty:1,sellingPrice:item.sellingPrice,costPrice:item.costPrice};
    if(item.subUnit&&sellUnit===item.subUnit.name) return {deductsQty:1/item.subUnit.ratio,sellingPrice:item.subUnit.sellingPrice,costPrice:item.costPrice/item.subUnit.ratio};
    return {deductsQty:1,sellingPrice:item.sellingPrice,costPrice:item.costPrice};
  };

  const confirmPicker = () => {
    if(!picker) return;
    const qty=Math.max(1,pickerQty);
    const meta=getUnitMeta(picker,pickerUnit);
    const stockDeduction=qty*meta.deductsQty;
    if(stockDeduction>picker.quantity&&!settings.oversell){showToast("Not enough stock (needs "+stockDeduction.toFixed(2)+" "+picker.unit+"s)");return;}
    setCart(prev=>{
      const ex=prev.find(c=>c.itemId===picker.id&&c.sellUnit===pickerUnit);
      if(ex){
        const nq=ex.qty+qty;
        if(nq*meta.deductsQty>picker.quantity&&!settings.oversell){showToast("Max stock reached");return prev;}
        return prev.map(c=>(c.itemId===picker.id&&c.sellUnit===pickerUnit)?{...c,qty:nq}:c);
      }
      return [...prev,{itemId:picker.id,name:picker.name,qty,sellUnit:pickerUnit,stockUnit:picker.unit,deductsQty:meta.deductsQty,sellingPrice:meta.sellingPrice,costPrice:meta.costPrice,emoji:picker.emoji}];
    });
    showToast(picker.name+" ("+qty+" "+pickerUnit+"s) added");
    setPicker(null);
  };

  const checkout = () => {
    if(!cart.length){showToast("Cart is empty");return;}
    if(payMode==="credit"&&!selCustomer){showToast("Select a customer for credit sale");setShowCP(true);return;}
    if(payMode==="partial"&&(!partialAmt||Number(partialAmt)<=0)){showToast("Enter amount paid");return;}
    const amountPaid = payMode==="full"?cartTotal:payMode==="partial"?Number(partialAmt):0;
    const amountOwed = cartTotal-amountPaid;
    const saleId=uid();
    const saleItems=cart.map(c=>({itemId:c.itemId,name:c.name,qty:c.qty,sellUnit:c.sellUnit,stockUnit:c.stockUnit,deductsQty:c.deductsQty,sellingPrice:c.sellingPrice,costPrice:c.costPrice}));
    setSales(prev=>[...prev,{id:saleId,items:saleItems,totalAmount:cartTotal,amountPaid,amountOwed,paymentMethod:payMode==="credit"?"credit":payMode==="partial"?"partial+"+payMethod:payMethod,payMode,customerId:selCustomer?.id||null,customerName:selCustomer?.name||null,note,timestamp:Date.now(),settled:amountOwed===0}]);
    if(selCustomer){
      setCustomers(prev=>prev.map(c=>{
        if(c.id!==selCustomer.id) return c;
        const base={...c,totalPurchases:(c.totalPurchases||0)+cartTotal,lastSeen:Date.now()};
        if(amountOwed>0){
          return {...base,debtAmount:(c.debtAmount||0)+amountOwed,
            creditSales:[...(c.creditSales||[]),{saleId,amount:cartTotal,paid:amountPaid,owed:amountOwed,date:Date.now(),settled:false,payMode}]};
        }
        return base;
      }));
    }
    setInventory(prev=>prev.map(i=>{const lines=cart.filter(x=>x.itemId===i.id);if(!lines.length)return i;return {...i,quantity:Math.max(0,i.quantity-lines.reduce((a,c)=>a+(c.qty*(c.deductsQty||1)),0))};}));
    setCart([]); setShowCart(false); setNote(""); setPayMode("full"); setPartial(""); setSelCust(null);
    logActivity("Sale completed", fmt(cartTotal)+" via "+(payMode==="credit"?"credit":payMode==="partial"?"part pay":payMethod));
    const receipt = generateReceipt({
      id:saleId, items:saleItems, totalAmount:cartTotal, amountPaid, amountOwed,
      paymentMethod:payMode==="credit"?"credit":payMode==="partial"?"partial+"+payMethod:payMethod,
      payMode, customer:selCustomer, note, timestamp:Date.now(), bizName:user?.bizName||"SwiftStock", userName:user?.name||""
    });
    setLastReceipt(receipt);
    setShowReceipt(true);
    showToast(payMode==="credit"?"Credit sale recorded for "+selCustomer.name:payMode==="partial"?"Partial — "+fmt(amountOwed)+" balance recorded":"Sale of "+fmt(cartTotal)+" recorded!");
  };

  const createAndSelectCustomer = () => {
    if(!newCust.name.trim()){showToast("Enter customer name");return;}
    const c={id:uid(),name:newCust.name,phone:newCust.phone,email:"",address:newCust.address,avatar:newCust.avatar,totalPurchases:0,debtAmount:0,creditSales:[],lastSeen:Date.now()};
    setCustomers(prev=>[...prev,c]);
    setSelCust(c); setNewCM(false); setNewCust({name:"",phone:"",address:"",avatar:"👤"}); setShowCP(false);
    showToast(c.name+" added");
  };

  const generateReceipt = (data) => {
    const lines = data.items.map(i=>i.name+" ×"+i.qty+" ("+i.sellUnit+") @ "+fmt(i.sellingPrice)+" = "+fmt(i.sellingPrice*i.qty)).join("\n");
    const txt = [
      "============================",
      (data.bizName||"SwiftStock").toUpperCase(),
      "============================",
      "Date: "+new Date(data.timestamp).toLocaleString(),
      "Receipt #: "+data.id.slice(-6).toUpperCase(),
      "----------------------------",
      lines,
      "----------------------------",
      "TOTAL:       "+fmt(data.totalAmount),
      data.payMode==="partial"?"PAID:        "+fmt(data.amountPaid):"",
      data.amountOwed>0?"BALANCE:     "+fmt(data.amountOwed):"",
      data.customer?"Customer:    "+data.customer.name:"",
      data.note?"Note:        "+data.note:"",
      "============================",
      "Thank you for your purchase!",
      "Powered by SwiftStock",
    ].filter(Boolean).join("\n");
    return {txt, data};
  };

  const ReceiptOverlay = () => {
    if(!lastReceipt) return null;
    const {txt,data} = lastReceipt;
    const phone = data.customer?.phone?.replace(/\D/g,"");
    const waLink = phone ? "https://wa.me/"+phone+"?text="+encodeURIComponent("Receipt from "+data.bizName+":\n\n"+txt) : null;
    const printReceipt = () => {
      const w=window.open("","_blank");
      if(!w) return;
      w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"/><title>Receipt</title>
      <style>*{margin:0;padding:0;box-sizing:border-box;}body{font-family:'Courier New',monospace;background:#fff;padding:20px;max-width:320px;margin:auto;}
      .top{text-align:center;margin-bottom:12px;}.biz{font-size:18px;font-weight:900;letter-spacing:1px;}.sub{font-size:11px;color:#666;margin-top:2px;}
      .divider{border-top:1px dashed #ccc;margin:10px 0;}.row{display:flex;justify-content:space-between;font-size:12px;padding:3px 0;}
      .item-name{flex:1;font-size:12px;}.item-amt{font-size:12px;font-weight:bold;}.total-row{display:flex;justify-content:space-between;font-size:14px;font-weight:900;padding:6px 0;}
      .badge{display:inline-block;font-size:10px;font-weight:bold;padding:2px 8px;border-radius:3px;background:#e8f5e9;color:#1b5e20;}
      .footer{text-align:center;font-size:10px;color:#999;margin-top:14px;}
      @media print{body{padding:0;}}</style></head><body>
      <div class="top"><div class="biz">${data.bizName||"SwiftStock"}</div>
      <div class="sub">Receipt #${data.id.slice(-6).toUpperCase()}</div>
      <div class="sub">${new Date(data.timestamp).toLocaleString()}</div></div>
      <div class="divider"></div>
      ${data.items.map(i=>`<div class="row"><span class="item-name">${i.name} ×${i.qty} ${i.sellUnit}</span><span class="item-amt">${fmt(i.sellingPrice*i.qty)}</span></div>`).join("")}
      <div class="divider"></div>
      <div class="total-row"><span>TOTAL</span><span>${fmt(data.totalAmount)}</span></div>
      ${data.payMode==="partial"?`<div class="row"><span>Paid now</span><span>${fmt(data.amountPaid)}</span></div><div class="row" style="color:#c62828"><span>Balance owed</span><span>${fmt(data.amountOwed)}</span></div>`:""}
      ${data.amountOwed>0&&data.payMode==="credit"?`<div class="row" style="color:#c62828"><span>Credit (full balance)</span><span>${fmt(data.amountOwed)}</span></div>`:""}
      <div class="divider"></div>
      <div class="row"><span>Payment</span><span style="text-transform:capitalize">${data.paymentMethod}</span></div>
      ${data.customer?`<div class="row"><span>Customer</span><span>${data.customer.name}</span></div>`:""}
      ${data.note?`<div class="row"><span>Note</span><span>${data.note}</span></div>`:""}
      <div class="footer"><div>Thank you for your purchase!</div><div style="margin-top:4px">Powered by SwiftStock</div></div>
      </body></html>`);
      w.document.close(); w.focus(); setTimeout(()=>w.print(),300);
    };
    return (
      <div className="fixed inset-0 bg-black/70 z-50 flex items-end md:items-center justify-center md:p-4">
        <div className="bg-white w-full md:max-w-sm max-h-[92vh] flex flex-col rounded-t-xl md:rounded-sm overflow-hidden">
          {/* Header */}
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
            <div>
              <div className="text-sm font-black text-slate-800">Receipt</div>
              <div className="text-xs text-slate-400">#{data.id.slice(-6).toUpperCase()} · {new Date(data.timestamp).toLocaleDateString()}</div>
            </div>
            <button onClick={()=>setShowReceipt(false)} className="w-8 h-8 rounded-sm bg-slate-100 flex items-center justify-center text-slate-500 font-bold hover:bg-slate-200">✕</button>
          </div>
          {/* Receipt body */}
          <div className="flex-1 overflow-y-auto">
            <div className="p-5 space-y-4">
              {/* Business */}
              <div className="text-center pb-3 border-b border-dashed border-slate-200">
                <div className="text-lg font-black text-slate-800 tracking-wide uppercase">{data.bizName||"SwiftStock"}</div>
                {data.userName&&<div className="text-xs text-slate-400 mt-0.5">Served by {data.userName}</div>}
                <div className="text-xs text-slate-400 mt-0.5">{new Date(data.timestamp).toLocaleString()}</div>
              </div>
              {/* Items */}
              <div className="space-y-2">
                {data.items.map((item,i)=>(
                  <div key={i} className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-slate-800">{item.name}</div>
                      <div className="text-xs text-slate-400">{item.qty} {item.sellUnit} × {fmt(item.sellingPrice)}</div>
                    </div>
                    <div className="text-sm font-bold text-slate-800 flex-shrink-0">{fmt(item.sellingPrice*item.qty)}</div>
                  </div>
                ))}
              </div>
              {/* Totals */}
              <div className="border-t border-dashed border-slate-200 pt-3 space-y-1.5">
                <div className="flex justify-between text-base font-black text-slate-800">
                  <span>Total</span><span>{fmt(data.totalAmount)}</span>
                </div>
                {data.payMode==="partial"&&<>
                  <div className="flex justify-between text-sm text-slate-600"><span>Paid now</span><span className="font-semibold">{fmt(data.amountPaid)}</span></div>
                  <div className="flex justify-between text-sm text-red-600 font-bold"><span>Balance owed</span><span>{fmt(data.amountOwed)}</span></div>
                </>}
                {data.payMode==="credit"&&<div className="flex justify-between text-sm text-red-600 font-bold"><span>Full on credit</span><span>{fmt(data.totalAmount)}</span></div>}
              </div>
              {/* Meta */}
              <div className="border-t border-slate-100 pt-3 space-y-1.5">
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Payment</span>
                  <span className="font-semibold capitalize bg-slate-100 px-2 py-0.5 rounded-sm">{data.paymentMethod}</span>
                </div>
                {data.customer&&<div className="flex justify-between text-xs text-slate-500"><span>Customer</span><span className="font-semibold">{data.customer.name}</span></div>}
                {data.note&&<div className="flex justify-between text-xs text-slate-500"><span>Note</span><span className="font-semibold">{data.note}</span></div>}
              </div>
              <div className="text-center text-xs text-slate-400 pt-1 border-t border-dashed border-slate-200">
                Thank you for your purchase! · Powered by SwiftStock
              </div>
            </div>
          </div>
          {/* Actions */}
          <div className="p-4 border-t border-slate-100 space-y-2 flex-shrink-0">
            {waLink?(
              <a href={waLink} target="_blank" rel="noopener noreferrer"
                className="w-full bg-green-500 hover:bg-green-600 text-white font-black py-3.5 rounded-sm text-sm transition-colors flex items-center justify-center gap-2">
                <span>📲</span> Share on WhatsApp
              </a>
            ):(
              <div className="bg-slate-50 border border-slate-200 rounded-sm px-4 py-3 text-xs text-slate-400 text-center">
                No customer phone number — add one to enable WhatsApp sharing
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <button onClick={printReceipt} className="bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 rounded-sm text-sm transition-colors flex items-center justify-center gap-1.5">
                🖨️ Print
              </button>
              <button onClick={()=>{
                const blob=new Blob([txt],{type:"text/plain"});
                const url=URL.createObjectURL(blob);
                const a=document.createElement("a");
                a.href=url; a.download="receipt-"+data.id.slice(-6)+".txt"; a.click();
              }} className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-sm text-sm transition-colors flex items-center justify-center gap-1.5">
                ⬇ Download
              </button>
            </div>
            <button onClick={()=>setShowReceipt(false)} className="w-full text-slate-400 text-xs font-semibold py-1.5 hover:text-slate-600">Close</button>
          </div>
        </div>
      </div>
    );
  };

  const CartPanel = () => (
    <div className="flex flex-col h-full border-l border-slate-200 bg-white">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <div className="text-sm font-black text-slate-800">Cart ({cartCount} item{cartCount!==1?"s":""})</div>
        {isMobile&&<button onClick={()=>setShowCart(false)} className="text-slate-400 text-lg font-bold w-8 h-8 flex items-center justify-center rounded-sm hover:bg-slate-100">✕</button>}
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {cart.length===0?(
          <div className="flex flex-col items-center justify-center h-32 text-slate-400 gap-2">
            <span className="text-3xl">🛒</span><span className="text-sm">Tap a product to add</span>
          </div>
        ):cart.map(c=>(
          <div key={c.itemId+c.sellUnit} className="bg-slate-50 border border-slate-100 rounded-sm p-3">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1 min-w-0 mr-2">
                <div className="text-sm font-bold text-slate-800 truncate">{c.name}</div>
                <div className="text-xs text-slate-400">{c.sellUnit} · {fmt(c.sellingPrice)}/unit</div>
              </div>
              <button onClick={()=>setCart(prev=>prev.filter(x=>!(x.itemId===c.itemId&&x.sellUnit===c.sellUnit)))} className="text-red-400 text-sm flex-shrink-0">✕</button>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <button onClick={()=>setCart(prev=>prev.map(x=>(x.itemId===c.itemId&&x.sellUnit===c.sellUnit)?{...x,qty:Math.max(1,x.qty-1)}:x))} className="w-7 h-7 rounded-sm bg-slate-200 text-slate-700 font-bold flex items-center justify-center">−</button>
                <span className="text-sm font-bold w-7 text-center">{c.qty}</span>
                <button onClick={()=>setCart(prev=>prev.map(x=>(x.itemId===c.itemId&&x.sellUnit===c.sellUnit)?{...x,qty:x.qty+1}:x))} className="w-7 h-7 rounded-sm bg-slate-200 text-slate-700 font-bold flex items-center justify-center">+</button>
                <span className="text-xs text-slate-400 ml-1">{c.sellUnit}s</span>
              </div>
              <div className="text-sm font-black text-emerald-600">{fmt(c.sellingPrice*c.qty)}</div>
            </div>
          </div>
        ))}
      </div>
      {cart.length>0&&(
        <div className="p-4 border-t border-slate-100 space-y-3">
          <div>
            <div className="text-xs font-black text-slate-400 uppercase tracking-wide mb-2">Payment Mode</div>
            <div className="grid grid-cols-3 gap-1.5">
              {[["full","Full"],["partial","Part Pay"],["credit","Credit"]].map(([k,l])=>(
                <button key={k} onClick={()=>{setPayMode(k);if(k!=="credit")setSelCust(null);}} className={"py-2 rounded-sm text-xs font-bold border transition-all "+(payMode===k?"bg-slate-800 text-white border-slate-800":"bg-slate-100 text-slate-600 border-slate-200")}>{l}</button>
              ))}
            </div>
          </div>
          {payMode!=="credit"&&(
            <div className="flex gap-1.5">
              {[["cash","Cash"],["transfer","Transfer"],["pos","POS"]].map(([k,l])=>(
                <button key={k} onClick={()=>setPay(k)} className={"flex-1 py-2 rounded-sm text-xs font-bold border transition-all "+(payMethod===k?"bg-emerald-500 text-white border-emerald-500":"bg-slate-100 text-slate-600 border-slate-200")}>{l}</button>
              ))}
            </div>
          )}
          {payMode==="partial"&&(
            <div>
              <div className="text-xs font-black text-slate-400 uppercase tracking-wide mb-1.5">Amount Paid Now (₦)</div>
              <input type="number" value={partialAmt} onChange={e=>setPartial(e.target.value)} placeholder={"Max "+fmt(cartTotal)} className="w-full bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300 font-bold"/>
              {partialAmt>0&&Number(partialAmt)<cartTotal&&<div className="text-xs text-amber-600 mt-1 font-semibold">Balance: {fmt(cartTotal-Number(partialAmt))}</div>}
            </div>
          )}
          {(payMode==="partial"||payMode==="credit")&&(
          <div>
            <div className="text-xs font-black text-slate-400 uppercase tracking-wide mb-2">
              Customer{payMode==="credit"?" (required)":" (optional)"}
            </div>
            {selCustomer?(
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-sm px-3 py-2.5">
                <span className="text-xl">{selCustomer.avatar||"👤"}</span>
                <div className="flex-1 min-w-0"><div className="text-sm font-bold text-slate-800 truncate">{selCustomer.name}</div><div className="text-xs text-slate-400">{selCustomer.phone}</div></div>
                <button onClick={()=>setSelCust(null)} className="text-slate-400 text-sm">✕</button>
              </div>
            ):(
              <button onClick={()=>setShowCP(true)} className={"w-full border-2 border-dashed rounded-sm py-3 text-sm font-bold transition-all "+(payMode==="credit"?"border-red-300 text-red-400 hover:border-red-500 hover:text-red-600":"border-slate-300 text-slate-500 hover:border-emerald-400 hover:text-emerald-600")}>
                + Select or Add Customer
              </button>
            )}
          </div>
          )}
          <input value={note} onChange={e=>setNote(e.target.value)} placeholder="Note (optional)…" className="w-full bg-slate-100 rounded-sm px-3 py-2 text-sm outline-none"/>
          <div className="bg-slate-50 rounded-sm px-3 py-2.5 border border-slate-200">
            <div className="flex justify-between text-sm font-black text-slate-800"><span>Total</span><span className="text-emerald-600">{fmt(cartTotal)}</span></div>
            {payMode==="partial"&&partialAmt>0&&Number(partialAmt)<cartTotal&&(
              <div className="flex justify-between text-xs text-red-500 font-bold mt-1"><span>Balance owed</span><span>{fmt(cartTotal-Number(partialAmt))}</span></div>
            )}
            {payMode==="credit"&&<div className="flex justify-between text-xs text-red-500 font-bold mt-1"><span>Full on credit</span><span>{fmt(cartTotal)}</span></div>}
          </div>
          <button onClick={checkout} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-3.5 rounded-sm text-sm transition-colors">
            {payMode==="credit"?"Record Credit Sale":payMode==="partial"?"Record Partial Payment":"Complete Sale"}
          </button>
          <button onClick={()=>setCart([])} className="w-full text-slate-400 text-xs font-semibold py-1">Clear Cart</button>
        </div>
      )}
    </div>
  );

  return (
    <div className="h-full flex flex-col md:flex-row overflow-hidden">
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-shrink-0 px-4 md:px-6 py-4 bg-white border-b border-slate-100 flex items-center gap-3">
          <div className="hidden md:block text-lg font-black text-slate-800 mr-2">Point of Sale</div>
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
            <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search products…" className="w-full pl-9 pr-4 py-2.5 bg-slate-100 rounded-sm text-sm outline-none focus:ring-2 focus:ring-emerald-300"/>
          </div>
          {isMobile&&(
            <button onClick={()=>setShowCart(true)} className="relative flex-none bg-emerald-500 text-white text-sm font-bold w-11 h-11 rounded-sm flex items-center justify-center">
              🛒
              {cartCount>0&&<span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-sm flex items-center justify-center font-bold">{cartCount}</span>}
            </button>
          )}
        </div>
        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          {filtered.length===0?(
            <div className="text-center py-16 text-slate-400 text-sm">No products found</div>
          ):(
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {filtered.map(item=>{
                const inCart=cart.find(c=>c.itemId===item.id);
                const isLow=item.quantity<=item.lowStockThreshold;
                const oos=item.quantity===0&&!settings.oversell;
                return (
                  <button key={item.id} onClick={()=>!oos&&openPicker(item)} disabled={oos}
                    className={"flex items-center gap-3 bg-white border rounded-sm px-4 py-3.5 text-left w-full transition-all "+(oos?"opacity-40 cursor-not-allowed":"hover:border-emerald-400 active:scale-[0.99]")+" "+(inCart?"border-emerald-400 bg-emerald-50/40":"border-slate-200")}>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold text-slate-800">{item.name}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{item.quantity} {item.unit}(s){oos?" · Out of stock":isLow?" · Low stock":""}{item.subUnit?" · also per "+item.subUnit.name:""}</div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-sm font-black text-slate-800">{fmt(item.sellingPrice)}</div>
                      {inCart&&<div className="text-xs font-bold text-emerald-600 mt-0.5">In cart: {inCart.qty}</div>}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="hidden md:flex md:w-72 lg:w-80 flex-col flex-shrink-0"><CartPanel/></div>

      {isMobile&&showCart&&(
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center md:p-4" onClick={e=>e.target===e.currentTarget&&setShowCart(false)}>
          <div className="bg-white w-full md:max-w-sm max-h-[85vh] flex flex-col rounded-sm overflow-hidden"><CartPanel/></div>
        </div>
      )}

      {showCustPick&&(
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center md:p-4" onClick={e=>e.target===e.currentTarget&&setShowCP(false)}>
          <div className="bg-white w-full md:max-w-sm max-h-[85vh] flex flex-col rounded-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="text-sm font-black text-slate-800">{newCustMode?"New Customer":"Select Customer"}</div>
              <button onClick={()=>{setShowCP(false);setNewCM(false);}} className="text-slate-400 text-lg">✕</button>
            </div>
            {!newCustMode?(
              <>
                <div className="px-4 py-3 border-b border-slate-100">
                  <input placeholder="Search by name or phone…" onChange={e=>{}} className="w-full bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none"/>
                </div>
                <div className="flex-1 overflow-y-auto">
                  {customers.length===0?(
                    <div className="text-center py-8 text-slate-400 text-sm">No customers yet</div>
                  ):customers.map(c=>(
                    <button key={c.id} onClick={()=>{setSelCust(c);setShowCP(false);}} className="w-full flex items-center gap-3 px-5 py-3.5 border-b border-slate-100 last:border-0 hover:bg-slate-50 text-left">
                      <span className="text-2xl flex-shrink-0">{c.avatar||"👤"}</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold text-slate-800">{c.name}</div>
                        <div className="text-xs text-slate-400">{c.phone||"No phone"}{c.debtAmount>0?" · Owes "+fmt(c.debtAmount):""}</div>
                      </div>
                      {c.debtAmount>0&&<span className="text-xs font-bold bg-red-50 text-red-500 px-2 py-0.5 rounded-sm">Debt</span>}
                    </button>
                  ))}
                </div>
                <div className="p-4 border-t border-slate-100">
                  <button onClick={()=>setNewCM(true)} className="w-full bg-slate-800 text-white font-bold py-3 rounded-sm text-sm">+ New Customer</button>
                </div>
              </>
            ):(
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                <div>
                  <div className="text-xs font-black text-slate-400 uppercase tracking-wide mb-2">Avatar</div>
                  <div className="flex gap-2 flex-wrap">
                    {AVATARS_CP.map(a=>(
                      <button key={a} onClick={()=>setNewCust(p=>({...p,avatar:a}))} className={"w-10 h-10 rounded-sm text-xl flex items-center justify-center border-2 "+(newCust.avatar===a?"border-emerald-500 bg-emerald-50":"border-slate-200")}>{a}</button>
                    ))}
                  </div>
                </div>
                {[["Full Name *","name","text","e.g. Mama Ngozi"],["Phone","phone","tel","080XXXXXXXX"],["Address","address","text","Street, City"]].map(([l,k,t,p])=>(
                  <div key={k}><label className="text-xs font-black text-slate-400 uppercase tracking-wide mb-1.5 block">{l}</label>
                    <input type={t} value={newCust[k]} onChange={e=>setNewCust(p=>({...p,[k]:e.target.value}))} placeholder={p} className="w-full bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none"/></div>
                ))}
                <button onClick={createAndSelectCustomer} className="w-full bg-emerald-500 text-white font-black py-3.5 rounded-sm text-sm">Save & Select</button>
                <button onClick={()=>setNewCM(false)} className="w-full text-slate-400 text-sm font-semibold py-2">← Back</button>
              </div>
            )}
          </div>
        </div>
      )}

      {showReceipt&&<ReceiptOverlay/>}

      {picker&&(()=>{
        const sellUnits=[{unit:picker.unit,price:picker.sellingPrice,isStock:true},...(picker.subUnit?[{unit:picker.subUnit.name,price:picker.subUnit.sellingPrice,isStock:false,ratio:picker.subUnit.ratio}]:[])];
        const activeMeta=getUnitMeta(picker,pickerUnit);
        const maxQty=pickerUnit===picker.unit?picker.quantity:Math.floor(picker.quantity*(picker.subUnit?.ratio||1));
        return (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center md:p-4" onClick={e=>e.target===e.currentTarget&&setPicker(null)}>
            <div className="bg-white w-full md:max-w-sm rounded-sm overflow-hidden">
              <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100">
                <div className="flex-1 min-w-0"><div className="text-sm font-black text-slate-800 truncate">{picker.name}</div><div className="text-xs text-slate-400">Stock: {picker.quantity} {picker.unit}(s){picker.subUnit?" · "+Math.floor(picker.quantity*picker.subUnit.ratio)+" "+picker.subUnit.name+"(s)":""}</div></div>
                <button onClick={()=>setPicker(null)} className="text-slate-400 text-lg font-bold w-8 h-8 flex items-center justify-center rounded-sm hover:bg-slate-100">✕</button>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Selling As</div>
                  <div className="grid grid-cols-2 gap-2">
                    {sellUnits.map(su=>(
                      <button key={su.unit} onClick={()=>{setPickerUnit(su.unit);setPickerQty(1);}} className={"flex flex-col items-start p-3 border-2 rounded-sm text-left transition-all "+(pickerUnit===su.unit?"border-emerald-500 bg-emerald-50":"border-slate-200 hover:border-slate-300")}>
                        <div className={"text-sm font-black capitalize "+(pickerUnit===su.unit?"text-emerald-700":"text-slate-800")}>{su.unit}</div>
                        <div className={"text-xs mt-0.5 "+(pickerUnit===su.unit?"text-emerald-600":"text-slate-400")}>{fmt(su.price)}/unit{!su.isStock&&su.ratio?" · "+su.ratio+"/"+picker.unit:""}</div>
                        {pickerUnit===su.unit&&<span className="text-xs bg-emerald-500 text-white px-1.5 py-0.5 rounded-sm mt-1 font-bold">Selected</span>}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">{"Quantity ("+pickerUnit+"s)"}</div>
                  <div className="flex items-center gap-3">
                    <button onClick={()=>setPickerQty(q=>Math.max(1,q-1))} className="w-12 h-12 rounded-sm bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-2xl flex items-center justify-center">−</button>
                    <input type="number" min="1" max={maxQty||9999} value={pickerQty} onChange={e=>setPickerQty(Math.max(1,parseInt(e.target.value)||1))} className="flex-1 text-center text-2xl font-black text-slate-800 bg-slate-50 border border-slate-200 rounded-sm py-2.5 outline-none focus:ring-2 focus:ring-emerald-300"/>
                    <button onClick={()=>setPickerQty(q=>(!settings.oversell&&q>=maxQty)?q:q+1)} className="w-12 h-12 rounded-sm bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-2xl flex items-center justify-center">+</button>
                  </div>
                  <div className="text-xs text-slate-400 mt-1.5 text-center">Max: {maxQty} {pickerUnit}(s)</div>
                </div>
                <div className="bg-slate-50 border border-slate-100 rounded-sm p-4 space-y-1">
                  <div className="flex justify-between text-sm"><span className="text-slate-500">Subtotal</span><span className="font-black text-emerald-600 text-base">{fmt(activeMeta.sellingPrice*pickerQty)}</span></div>
                  <div className="flex justify-between text-xs text-slate-400"><span>{pickerQty} {pickerUnit}(s) × {fmt(activeMeta.sellingPrice)}</span><span>Deducts {(pickerQty*activeMeta.deductsQty).toFixed(pickerQty*activeMeta.deductsQty%1===0?0:2)} {picker.unit}(s)</span></div>
                </div>
                <button onClick={confirmPicker} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-4 rounded-sm text-sm transition-colors">Add to Cart — {fmt(activeMeta.sellingPrice*pickerQty)}</button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
  }

 function CustomersPanel() {
   const [search,setSearch]   = useState("");
   const [activeId,setActiveId] = useState(null);
   const [addMode,setAddMode] = useState(false);
   const [editMode,setEditMode] = useState(false);
   const [form,setForm] = useState({name:"",phone:"",email:"",address:"",avatar:"👤"});
   const [settleModal,setSettleModal] = useState(null);
   const [settleAmt,setSettleAmt] = useState("");
   const AVATARS = ["👤","👩🏾","👨🏾","👩🏽","👨🏽","👴🏾","👵🏾","🧕🏾","👩🏾‍💼","👨🏾‍💼","🧑🏾","👦🏾","👧🏾"];

   const debtors = customers.filter(c=>(c.debtAmount||0)>0);
   const filtered = debtors.filter(c=>!search||c.name.toLowerCase().includes(search.toLowerCase())||(c.phone||"").includes(search));
   const activeCustomer = customers.find(c=>c.id===activeId);
   const totalDebt = debtors.reduce((a,c)=>a+(c.debtAmount||0),0);
   const totalPurchases = debtors.reduce((a,c)=>a+(c.totalPurchases||0),0);

   const saveCustomer = () => {
     if(!form.name.trim()){showToast("Enter customer name");return;}
     if(editMode&&activeId){
       setCustomers(prev=>prev.map(c=>c.id===activeId?{...c,...form}:c));
       showToast(form.name+" updated"); setEditMode(false);
     } else {
       setCustomers(prev=>[...prev,{id:uid(),...form,totalPurchases:0,debtAmount:0,creditSales:[],lastSeen:Date.now()}]);
       showToast(form.name+" added"); setAddMode(false);
     }
     setForm({name:"",phone:"",email:"",address:"",avatar:"👤"});
   };

   const deleteCustomer = (id) => {
     setCustomers(prev=>prev.filter(c=>c.id!==id));
     setActiveId(null); showToast("Customer removed");
   };

   const settlePayment = () => {
     if(!settleAmt||Number(settleAmt)<=0){showToast("Enter amount");return;}
     const amt=Number(settleAmt);
     setCustomers(prev=>prev.map(c=>{
       if(c.id!==settleModal.customer.id) return c;
       const newDebt=Math.max(0,(c.debtAmount||0)-amt);
       const updatedCredits=(c.creditSales||[]).map(s=>{
         if(settleModal.creditSale&&s.saleId!==settleModal.creditSale.saleId) return s;
         const newOwed=Math.max(0,s.owed-amt);
         return {...s,owed:newOwed,paid:(s.paid||0)+Math.min(amt,s.owed),settled:newOwed===0};
       });
       return {...c,debtAmount:newDebt,creditSales:updatedCredits};
     }));
     showToast(fmt(amt)+" payment recorded");
     setSettleModal(null); setSettleAmt("");
   };

   const CustomerForm = () => (
     <div className="space-y-4">
       <div>
         <div className="text-xs font-black text-slate-400 uppercase tracking-wide mb-2">Avatar</div>
         <div className="flex gap-2 flex-wrap">
           {AVATARS.map(a=>(
             <button key={a} onClick={()=>setForm(p=>({...p,avatar:a}))} className={"w-11 h-11 rounded-sm text-2xl flex items-center justify-center border-2 transition-all "+(form.avatar===a?"border-emerald-500 bg-emerald-50":"border-slate-200 hover:border-slate-300")}>
               {a}
             </button>
           ))}
         </div>
       </div>
       {[["Full Name *","name","text","e.g. Mama Ngozi"],["Phone","phone","tel","080XXXXXXXX"],["Email","email","email","customer@email.com"],["Address","address","text","Street, Area, City"]].map(([label,key,type,ph])=>(
         <div key={key}>
           <label className="text-xs font-black text-slate-400 uppercase tracking-wide mb-1.5 block">{label}</label>
           <input type={type} value={form[key]} onChange={e=>setForm(p=>({...p,[key]:e.target.value}))} placeholder={ph} className="w-full bg-slate-100 rounded-sm px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/>
         </div>
       ))}
       <button onClick={saveCustomer} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-4 rounded-sm text-sm">{editMode?"Save Changes":"Add Customer"}</button>
       <button onClick={()=>{setAddMode(false);setEditMode(false);setForm({name:"",phone:"",email:"",address:"",avatar:"👤"});}} className="w-full text-slate-400 text-sm font-semibold py-2">Cancel</button>
     </div>
   );

   if(activeCustomer&&!addMode&&!editMode) return (
     <div className="h-full flex flex-col">
       <div className="flex-shrink-0 px-4 md:px-8 py-4 bg-white border-b border-slate-100 flex items-center gap-3">
         <button onClick={()=>setActiveId(null)} className="w-9 h-9 rounded-sm bg-slate-100 flex items-center justify-center text-slate-600 font-bold">←</button>
         <div className="flex-1 text-base font-black text-slate-800">Customer Profile</div>
         <button onClick={()=>{setForm({name:activeCustomer.name,phone:activeCustomer.phone||"",email:activeCustomer.email||"",address:activeCustomer.address||"",avatar:activeCustomer.avatar||"👤"});setEditMode(true);}} className="text-xs font-bold bg-slate-100 text-slate-700 px-3 py-2 rounded-sm">Edit</button>
         <button onClick={()=>deleteCustomer(activeCustomer.id)} className="text-xs font-bold bg-red-50 text-red-500 px-3 py-2 rounded-sm">Delete</button>
       </div>
       <div className="flex-1 overflow-y-auto px-4 md:px-8 py-5 space-y-5">
         <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-sm p-6 text-white flex items-center gap-4">
           <div className="text-5xl">{activeCustomer.avatar||"👤"}</div>
           <div className="flex-1">
             <div className="text-xl font-black">{activeCustomer.name}</div>
             {activeCustomer.phone&&<div className="text-slate-300 text-sm mt-1">{activeCustomer.phone}</div>}
             {activeCustomer.email&&<div className="text-slate-400 text-xs mt-0.5">{activeCustomer.email}</div>}
             {activeCustomer.address&&<div className="text-slate-400 text-xs mt-0.5">{activeCustomer.address}</div>}
           </div>
         </div>
         <div className="grid grid-cols-3 gap-3">
           {[["Total Purchases",fmt(activeCustomer.totalPurchases||0),false],["Outstanding",fmt(activeCustomer.debtAmount||0),activeCustomer.debtAmount>0],["Last Seen",timeAgo(activeCustomer.lastSeen||Date.now()),false]].map(([l,v,red])=>(
             <div key={l} className="bg-white border border-slate-200 rounded-sm p-3 text-center">
               <div className="text-xs text-slate-400 font-semibold">{l}</div>
               <div className={"text-sm font-black mt-1 "+(red?"text-red-500":"text-slate-800")}>{v}</div>
             </div>
           ))}
         </div>
         {activeCustomer.debtAmount>0&&(
           <div className="bg-red-50 border border-red-200 rounded-sm p-4">
             <div className="flex items-center justify-between mb-3">
               <div className="text-sm font-black text-red-700">Outstanding Balance</div>
               <div className="text-lg font-black text-red-600">{fmt(activeCustomer.debtAmount)}</div>
             </div>
             <button onClick={()=>setSettleModal({customer:activeCustomer,creditSale:null})} className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-2.5 rounded-sm text-sm">Record Payment</button>
           </div>
         )}
         {(activeCustomer.creditSales||[]).length>0&&(
           <div className="bg-white border border-slate-200 rounded-sm overflow-hidden">
             <div className="px-4 py-3 border-b border-slate-100 text-sm font-black text-slate-800">Credit History</div>
             {[...(activeCustomer.creditSales||[])].reverse().map((s,i)=>(
               <div key={s.saleId||i} className="px-4 py-3.5 border-b border-slate-100 last:border-0 flex items-center justify-between">
                 <div>
                   <div className="text-sm font-semibold text-slate-800">{fmt(s.amount)}</div>
                   <div className="text-xs text-slate-400">{timeAgo(s.date)} · Paid {fmt(s.paid||0)}</div>
                 </div>
                 {s.settled?(
                   <span className="text-xs font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-sm">Settled</span>
                 ):(
                   <div className="text-right">
                     <div className="text-xs font-black text-red-500">Owes {fmt(s.owed)}</div>
                     <button onClick={()=>setSettleModal({customer:activeCustomer,creditSale:s})} className="text-xs font-bold text-emerald-600 mt-0.5 hover:underline">Settle →</button>
                   </div>
                 )}
               </div>
             ))}
           </div>
         )}
         <div className="bg-white border border-slate-200 rounded-sm overflow-hidden">
           <div className="px-4 py-3 border-b border-slate-100 text-sm font-black text-slate-800">All Transactions</div>
           {sales.filter(s=>s.customerId===activeCustomer.id).length===0?(
             <div className="px-4 py-6 text-sm text-slate-400 text-center">No transactions recorded</div>
           ):[...sales.filter(s=>s.customerId===activeCustomer.id)].reverse().map(s=>(
             <div key={s.id} className="px-4 py-3 border-b border-slate-100 last:border-0 flex items-center justify-between">
               <div>
                 <div className="text-sm font-semibold text-slate-800 truncate max-w-[180px]">{s.items.map(i=>i.name).join(", ")}</div>
                 <div className="text-xs text-slate-400">{timeAgo(s.timestamp)} · {s.payMode||s.paymentMethod}</div>
               </div>
               <div className="text-sm font-black text-slate-800">{fmt(s.totalAmount)}</div>
             </div>
           ))}
         </div>
       </div>
       {settleModal&&(
         <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center md:p-4" onClick={e=>e.target===e.currentTarget&&setSettleModal(null)}>
           <div className="bg-white w-full md:max-w-sm rounded-sm overflow-hidden">
             <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
               <div className="text-sm font-black text-slate-800">Record Payment — {settleModal.customer.name}</div>
               <button onClick={()=>setSettleModal(null)} className="text-slate-400 font-bold">✕</button>
             </div>
             <div className="p-5 space-y-4">
               <div className="bg-red-50 border border-red-200 rounded-sm px-4 py-3">
                 <div className="text-xs text-red-600 font-semibold">Outstanding</div>
                 <div className="text-xl font-black text-red-600">{fmt(settleModal.customer.debtAmount)}</div>
               </div>
               <div>
                 <label className="text-xs font-black text-slate-400 uppercase tracking-wide mb-1.5 block">Amount Received (₦)</label>
                 <input type="number" value={settleAmt} onChange={e=>setSettleAmt(e.target.value)} placeholder="0" className="w-full bg-slate-100 rounded-sm px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-300 font-bold text-lg"/>
               </div>
               <div className="flex gap-2">
                 <button onClick={()=>setSettleAmt(String(settleModal.customer.debtAmount))} className="flex-1 bg-slate-100 text-slate-700 font-bold py-2.5 rounded-sm text-xs">Full Amount</button>
                 <button onClick={()=>setSettleAmt(String(Math.floor(settleModal.customer.debtAmount/2)))} className="flex-1 bg-slate-100 text-slate-700 font-bold py-2.5 rounded-sm text-xs">Half</button>
               </div>
               <button onClick={settlePayment} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-4 rounded-sm text-sm">Confirm Payment</button>
             </div>
           </div>
         </div>
       )}
     </div>
   );

   if(editMode) return (
     <div className="h-full overflow-y-auto px-4 md:px-8 py-6">
       <div className="flex items-center gap-3 mb-5">
         <button onClick={()=>setEditMode(false)} className="w-9 h-9 rounded-sm bg-slate-100 flex items-center justify-center text-slate-600 font-bold">←</button>
         <div className="text-base font-black text-slate-800">Edit Customer</div>
       </div>
       <CustomerForm/>
     </div>
   );

   return (
     <div className="h-full flex flex-col">
       <div className="flex-shrink-0 px-4 md:px-8 py-4 bg-white border-b border-slate-100">
         <div className="hidden md:flex items-center justify-between mb-4">
           <h2 className="text-xl font-black text-slate-800">Customers</h2>
           <button onClick={()=>{setAddMode(true);setForm({name:"",phone:"",email:"",address:"",avatar:"👤"});}} className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm px-5 py-2.5 rounded-sm">+ Add Customer</button>
         </div>
         <div className="grid grid-cols-3 gap-3 mb-3">
           <div className="bg-slate-50 border border-slate-200 rounded-sm p-3 text-center">
             <div className="text-base font-black text-slate-800">{customers.length}</div>
             <div className="text-xs text-slate-400">Customers</div>
           </div>
           <div className="bg-slate-50 border border-slate-200 rounded-sm p-3 text-center">
             <div className="text-base font-black text-red-500">{fmtShort(totalDebt)}</div>
             <div className="text-xs text-slate-400">Total Debt</div>
           </div>
           <div className="bg-slate-50 border border-slate-200 rounded-sm p-3 text-center">
             <div className="text-base font-black text-slate-800">{fmtShort(totalPurchases)}</div>
             <div className="text-xs text-slate-400">Purchases</div>
           </div>
         </div>
         <div className="flex gap-2">
           <div className="relative flex-1">
             <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
             <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search customers…" className="w-full pl-9 pr-4 py-2.5 bg-slate-100 rounded-sm text-sm outline-none focus:ring-2 focus:ring-emerald-300"/>
           </div>
           <button onClick={()=>{setAddMode(true);setForm({name:"",phone:"",email:"",address:"",avatar:"👤"});}} className="md:hidden bg-emerald-500 text-white font-bold text-sm px-4 py-2.5 rounded-sm">+ Add</button>
         </div>
       </div>
       {addMode?(
         <div className="flex-1 overflow-y-auto px-4 md:px-8 py-5">
           <div className="text-base font-black text-slate-800 mb-4">New Customer</div>
           <CustomerForm/>
         </div>
       ):(
         <div className="flex-1 overflow-y-auto pb-20">
           {filtered.length===0?(
             <div className="flex flex-col items-center justify-center h-48 text-slate-400 gap-2">
               <span className="text-4xl">👥</span>
               <div className="text-sm">No customers yet</div>
               <button onClick={()=>setAddMode(true)} className="text-emerald-600 font-bold text-sm hover:underline">Add your first customer</button>
             </div>
           ):filtered.map(c=>(
             <button key={c.id} onClick={()=>setActiveId(c.id)} className="w-full flex items-center gap-4 px-4 md:px-8 py-4 border-b border-slate-100 hover:bg-slate-50 text-left transition-colors">
               <div className="text-3xl flex-shrink-0">{c.avatar||"👤"}</div>
               <div className="flex-1 min-w-0">
                 <div className="text-sm font-bold text-slate-800">{c.name}</div>
                 <div className="text-xs text-slate-400">{c.phone||"No phone"} · {timeAgo(c.lastSeen||Date.now())}</div>
                 {c.debtAmount>0&&<div className="text-xs font-bold text-red-500 mt-0.5">Owes {fmt(c.debtAmount)}</div>}
               </div>
               <div className="text-right flex-shrink-0">
                 <div className="text-sm font-black text-slate-800">{fmt(c.totalPurchases||0)}</div>
                 <div className="text-xs text-slate-400">purchases</div>
               </div>
               <span className="text-slate-300">›</span>
             </button>
           ))}
         </div>
       )}
     </div>
   );
 }

 /* ── Reports Panel ── */
 function ReportsPanel() {
 const pnlOk = features.pnlReports>0;
 const analytics = features.advancedAnalytics;

 // ── timeframe state ──
 const [timeframe, setTimeframe] = useState("all");
 const [customFrom, setCustomFrom] = useState("");
 const [customTo,   setCustomTo]   = useState("");
 const [showDownload, setShowDownload] = useState(false);
 const [dlFormat, setDlFormat] = useState("pdf");
 const [dlTimeframe, setDlTimeframe] = useState("this_month");
 const [dlCustomFrom, setDlCustomFrom] = useState("");
 const [dlCustomTo,   setDlCustomTo]   = useState("");

 // ── filter sales by timeframe ──
 const getRange = (tf, from, to) => {
   const now = Date.now();
   const d = new Date(); d.setHours(0,0,0,0);
   if (tf==="today")      return [d.getTime(), now];
   if (tf==="yesterday")  { const s=new Date(d); s.setDate(s.getDate()-1); const e=new Date(d); return [s.getTime(), e.getTime()]; }
   if (tf==="this_week")  { const s=new Date(d); s.setDate(s.getDate()-s.getDay()); return [s.getTime(), now]; }
   if (tf==="last_week")  { const s=new Date(d); s.setDate(s.getDate()-s.getDay()-7); const e=new Date(d); e.setDate(e.getDate()-e.getDay()); return [s.getTime(), e.getTime()]; }
   if (tf==="this_month") { const s=new Date(d.getFullYear(),d.getMonth(),1); return [s.getTime(), now]; }
   if (tf==="last_month") { const s=new Date(d.getFullYear(),d.getMonth()-1,1); const e=new Date(d.getFullYear(),d.getMonth(),1); return [s.getTime(), e.getTime()]; }
   if (tf==="this_year")  { const s=new Date(d.getFullYear(),0,1); return [s.getTime(), now]; }
   if (tf==="custom" && from && to) { return [new Date(from).getTime(), new Date(to).getTime()+86399999]; }
   return [0, now]; // all
 };

 const [rangeStart, rangeEnd] = getRange(timeframe, customFrom, customTo);
 const filtered = sales.filter(s => s.timestamp >= rangeStart && s.timestamp <= rangeEnd);
 const filtRev    = filtered.reduce((a,s)=>a+s.totalAmount, 0);
 const filtProfit = filtered.reduce((a,s)=>a+s.items.reduce((b,i)=>b+(i.sellingPrice-i.costPrice)*i.qty,0),0);
 const filtCogs   = filtRev - filtProfit;
 const topItems   = Object.entries(
   filtered.flatMap(s=>s.items).reduce((acc,i)=>{acc[i.name]=(acc[i.name]||0)+i.qty*i.sellingPrice;return acc;},{})
 ).sort((a,b)=>b[1]-a[1]).slice(0,6);

 const TF_OPTIONS = [
   {k:"today",      l:"Today"},
   {k:"yesterday",  l:"Yesterday"},
   {k:"this_week",  l:"This Week"},
   {k:"last_week",  l:"Last Week"},
   {k:"this_month", l:"This Month"},
   {k:"last_month", l:"Last Month"},
   {k:"this_year",  l:"This Year"},
   {k:"all",        l:"All Time"},
   {k:"custom",     l:"Custom"},
 ];

 // ── download engine ──
 const doDownload = () => {
   const [rs, re] = getRange(dlTimeframe, dlCustomFrom, dlCustomTo);
   const data = sales.filter(s => s.timestamp >= rs && s.timestamp <= re);
   const rev    = data.reduce((a,s)=>a+s.totalAmount, 0);
   const profit = data.reduce((a,s)=>a+s.items.reduce((b,i)=>b+(i.sellingPrice-i.costPrice)*i.qty,0),0);
   const cogs   = rev - profit;
   const margin = rev>0 ? ((profit/rev)*100).toFixed(1)+"%" : "0%";
   const label  = TF_OPTIONS.find(t=>t.k===dlTimeframe)?.l || dlTimeframe;
   const biz    = user?.bizName || "SwiftStock";
   const now    = new Date().toLocaleString();

   const buildTxRows = (rows) => {
     return rows.map(function(s) {
       return "<tr><td>"+new Date(s.timestamp).toLocaleDateString()+"</td>"
         +"<td>"+s.items.map(function(i){return i.name+" x"+i.qty;}).join(", ")+"</td>"
         +"<td style='text-align:right'>"+fmt(s.totalAmount)+"</td>"
         +"<td>"+s.paymentMethod+"</td>"
         +"<td>"+(s.note||"—")+"</td></tr>";
     }).join("");
   };

   const buildTopRows = (rows) => {
     var entries = [];
     var map = {};
     rows.forEach(function(s){ s.items.forEach(function(i){ map[i.name]=(map[i.name]||0)+i.qty*i.sellingPrice; }); });
     Object.keys(map).forEach(function(k){ entries.push([k,map[k]]); });
     entries.sort(function(a,b){return b[1]-a[1];});
     return entries.slice(0,6).map(function(e,i){
       return "<tr><td>"+(i+1)+"</td><td>"+e[0]+"</td><td style='text-align:right;color:#10b981;font-weight:700'>"+fmt(e[1])+"</td></tr>";
     }).join("");
   };

   const CSS_SHARED = ""
     +"*{margin:0;padding:0;box-sizing:border-box}"
     +"body{font-family:Manrope,system-ui,sans-serif;background:#f8fafc;color:#1e293b;padding:40px}"
     +".wrap{max-width:900px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:2px}"
     +".header{background:linear-gradient(135deg,#10b981,#0d9488);color:#fff;padding:28px 36px}"
     +".header h1{font-size:24px;font-weight:900}"
     +".header p{opacity:.8;margin-top:4px;font-size:13px}"
     +".body{padding:28px 36px}"
     +".st{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.1em;color:#94a3b8;margin-bottom:12px;margin-top:24px}"
     +".kpi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:4px}"
     +".kpi{border:1px solid #e2e8f0;border-radius:2px;padding:14px}"
     +".kpi-label{font-size:11px;color:#94a3b8;font-weight:600;text-transform:uppercase}"
     +".kpi-val{font-size:20px;font-weight:900;margin-top:4px}"
     +".green{color:#10b981}.red{color:#ef4444}.blue{color:#3b82f6}"
     +"table{width:100%;border-collapse:collapse;margin-top:8px;font-size:13px}"
     +"th{text-align:left;padding:9px 11px;background:#f8fafc;font-size:11px;font-weight:800;"
     +"text-transform:uppercase;color:#64748b;border-bottom:2px solid #e2e8f0}"
     +"td{padding:9px 11px;border-bottom:1px solid #f1f5f9;vertical-align:top}"
     +"tr:last-child td{border-bottom:none}"
     +".footer{padding:16px 36px;background:#f8fafc;border-top:1px solid #e2e8f0;"
     +"font-size:12px;color:#94a3b8;display:flex;justify-content:space-between}";

   const topR = buildTopRows(data);
   const txR  = buildTxRows(data);
   const noTx = "<tr><td colspan='5' style='text-align:center;color:#94a3b8;padding:20px'>No transactions in this period</td></tr>";

   const HTML_BODY = ""
     +"<div class='wrap'>"
     +"<div class='header'><h1>"+biz+"</h1><p>Sales Report &middot; "+label+" &middot; Generated "+now+"</p></div>"
     +"<div class='body'>"
     +"<div class='st'>Summary</div>"
     +"<div class='kpi-grid'>"
     +"<div class='kpi'><div class='kpi-label'>Revenue</div><div class='kpi-val'>"+fmt(rev)+"</div></div>"
     +"<div class='kpi'><div class='kpi-label'>Cost of Goods</div><div class='kpi-val red'>"+fmt(cogs)+"</div></div>"
     +"<div class='kpi'><div class='kpi-label'>Gross Profit</div><div class='kpi-val green'>"+fmt(profit)+"</div></div>"
     +"<div class='kpi'><div class='kpi-label'>Margin</div><div class='kpi-val blue'>"+margin+"</div></div>"
     +"<div class='kpi'><div class='kpi-label'>Transactions</div><div class='kpi-val'>"+data.length+"</div></div>"
     +"</div>"
     +(topR ? "<div class='st'>Top Products</div><table><thead><tr><th>#</th><th>Product</th><th style='text-align:right'>Revenue</th></tr></thead><tbody>"+topR+"</tbody></table>" : "")
     +"<div class='st'>Transactions</div>"
     +"<table><thead><tr><th>Date</th><th>Items</th><th style='text-align:right'>Amount</th><th>Payment</th><th>Note</th></tr></thead>"
     +"<tbody>"+(txR||noTx)+"</tbody></table>"
     +"</div>"
     +"<div class='footer'><span>SwiftStock &middot; Inventory Management</span><span>"+now+"</span></div>"
     +"</div>";

   if (dlFormat === "pdf") {
     var pdfHtml = "<!DOCTYPE html><html><head><meta charset='UTF-8'><title>SwiftStock Report</title>"
       +"<style>"+CSS_SHARED
       +"@page{size:A4;margin:15mm}"
       +"@media print{body{padding:0}.wrap{border:none;border-radius:0}}"
       +"</style></head><body>"
       +HTML_BODY
       +"</body></html>";
     var win = window.open("","_blank");
     if (win) {
       win.document.open();
       win.document.write(pdfHtml);
       win.document.close();
       setTimeout(function(){ win.print(); }, 800);
     } else {
       dlBlob(pdfHtml, "swiftstock-report-"+dlTimeframe+".html", "text/html");
     }
   }

   else if (dlFormat === "csv") {
     var rows = [
       ["SwiftStock Report","Business: "+biz,""],
       ["Period",label,""],
       ["Generated",now,""],
       ["","",""],
       ["SUMMARY","",""],
       ["Total Revenue",fmt(rev),""],
       ["Cost of Goods",fmt(cogs),""],
       ["Gross Profit",fmt(profit),""],
       ["Profit Margin",margin,""],
       ["Transactions",data.length,""],
       ["","",""],
       ["TRANSACTIONS","",""],
       ["Date","Items","Amount","Payment","Note"]
     ];
     data.forEach(function(s){
       rows.push([
         new Date(s.timestamp).toLocaleDateString(),
         s.items.map(function(i){return i.name+"(x"+i.qty+")";}).join("; "),
         fmt(s.totalAmount),
         s.paymentMethod,
         s.note||""
       ]);
     });
     var csv = rows.map(function(r){
       return r.map(function(c){ return '"'+String(c).replace(/"/g,'""')+'"'; }).join(",");
     }).join("\n");
     dlBlob(csv, "swiftstock-report-"+dlTimeframe+".csv", "text/csv");
   }

   else if (dlFormat === "docx") {
     var docCss = ""
       +"body{font-family:Calibri,sans-serif;font-size:11pt;color:#1e293b;margin:2cm}"
       +"h1{font-size:20pt;font-weight:bold;color:#059669;margin-bottom:4pt}"
       +"h2{font-size:13pt;font-weight:bold;color:#475569;margin-top:16pt;margin-bottom:6pt;"
       +"border-bottom:1pt solid #e2e8f0;padding-bottom:4pt}"
       +".meta{font-size:10pt;color:#64748b;margin-bottom:16pt}"
       +"table{width:100%;border-collapse:collapse;font-size:10pt;margin-bottom:12pt}"
       +"th{background:#f1f5f9;padding:7pt 9pt;text-align:left;font-weight:bold;"
       +"font-size:9pt;text-transform:uppercase;border:1pt solid #e2e8f0}"
       +"td{padding:6pt 9pt;border:1pt solid #f1f5f9;vertical-align:top}"
       +".krow{margin-bottom:16pt}"
       +".kpi{display:inline-block;border:1pt solid #e2e8f0;padding:10pt 14pt;margin:4pt;min-width:90pt}"
       +".kl{font-size:8pt;color:#94a3b8;text-transform:uppercase;font-weight:bold}"
       +".kv{font-size:16pt;font-weight:bold;margin-top:3pt}"
       +".green{color:#10b981}.red{color:#ef4444}.blue{color:#3b82f6}";

     var docTxR = data.map(function(s){
       return "<tr><td>"+new Date(s.timestamp).toLocaleDateString()+"</td>"
         +"<td>"+s.items.map(function(i){return i.name+" x"+i.qty;}).join(", ")+"</td>"
         +"<td>"+fmt(s.totalAmount)+"</td>"
         +"<td>"+s.paymentMethod+"</td>"
         +"<td>"+(s.note||"—")+"</td></tr>";
     }).join("");

     var docHtml = "<!DOCTYPE html>"
       +"<html xmlns:o='urn:schemas-microsoft-com:office:office' "
       +"xmlns:w='urn:schemas-microsoft-com:office:word' "
       +"xmlns='http://www.w3.org/TR/REC-html40'>"
       +"<head><meta charset='UTF-8'><title>SwiftStock Report</title>"
       +"<style>"+docCss+"</style></head><body>"
       +"<h1>"+biz+"</h1>"
       +"<div class='meta'>Sales Report &middot; <strong>"+label+"</strong> &middot; Generated "+now+"</div>"
       +"<h2>Summary</h2>"
       +"<div class='krow'>"
       +"<div class='kpi'><div class='kl'>Revenue</div><div class='kv'>"+fmt(rev)+"</div></div>"
       +"<div class='kpi'><div class='kl'>Cost of Goods</div><div class='kv red'>"+fmt(cogs)+"</div></div>"
       +"<div class='kpi'><div class='kl'>Gross Profit</div><div class='kv green'>"+fmt(profit)+"</div></div>"
       +"<div class='kpi'><div class='kl'>Margin</div><div class='kv blue'>"+margin+"</div></div>"
       +"<div class='kpi'><div class='kl'>Transactions</div><div class='kv'>"+data.length+"</div></div>"
       +"</div>"
       +"<h2>Transactions</h2>"
       +"<table><thead><tr><th>Date</th><th>Items</th><th>Amount</th><th>Payment</th><th>Note</th></tr></thead>"
       +"<tbody>"+(docTxR||"<tr><td colspan='5'>No transactions</td></tr>")+"</tbody></table>"
       +"<p style='font-size:9pt;color:#94a3b8;margin-top:20pt'>Generated by SwiftStock &middot; "+now+"</p>"
       +"</body></html>";

     dlBlob(docHtml, "swiftstock-report-"+dlTimeframe+".doc", "application/msword");
   }

   setShowDownload(false);
   showToast("Report downloaded!");
 };

 const dlBlob = (content, filename, type) => {
   const blob = new Blob([content], {type});
   const url  = URL.createObjectURL(blob);
   const a    = document.createElement("a");
   a.href = url; a.download = filename; a.click();
   URL.revokeObjectURL(url);
 };

 const TF_LABEL = TF_OPTIONS.find(t=>t.k===timeframe)?.l || "All Time";

 return (
 <div className="h-full overflow-y-auto px-4 md:px-8 py-6 space-y-6">

   {/* Header row */}
   <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
     <div className="hidden md:block">
       <h2 className="text-xl font-black text-slate-800">Reports & Analytics</h2>
       <p className="text-xs text-slate-400 mt-0.5">{plan.name} Plan · {plan.limits.pnlPerWeek===999?"Unlimited":plan.limits.pnlPerWeek} P&L/week</p>
     </div>
     <div className="flex items-center gap-2 flex-wrap">
       <button onClick={()=>setShowDownload(true)} className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-bold px-4 py-2.5 rounded-sm transition-colors">
         <span>⬇</span> Download Report
       </button>
     </div>
   </div>

   {/* Timeframe selector */}
   <div className="bg-white border border-slate-200 rounded-sm p-4">
     <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">View Period</div>
     <div className="flex flex-wrap gap-2">
       {TF_OPTIONS.map(t=>(
         <button key={t.k} onClick={()=>setTimeframe(t.k)} className={`text-xs font-bold px-3 py-1.5 rounded-sm border transition-all ${timeframe===t.k?"bg-slate-800 text-white border-slate-800":"bg-white text-slate-600 border-slate-200 hover:border-slate-400"}`}>{t.l}</button>
       ))}
     </div>
     {timeframe==="custom" && (
       <div className="flex gap-3 mt-3">
         <div className="flex-1"><label className="text-xs text-slate-400 font-semibold block mb-1">From</label><input type="date" value={customFrom} onChange={e=>setCustomFrom(e.target.value)} className="w-full bg-slate-100 rounded-sm px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/></div>
         <div className="flex-1"><label className="text-xs text-slate-400 font-semibold block mb-1">To</label><input type="date" value={customTo} onChange={e=>setCustomTo(e.target.value)} className="w-full bg-slate-100 rounded-sm px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/></div>
       </div>
     )}
   </div>

   {/* KPI row */}
   <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
     {[
       {l:"Revenue",v:fmtShort(filtRev),c:"text-slate-800"},
       {l:"Gross Profit",v:fmtShort(filtProfit),c:"text-emerald-600"},
       {l:"Transactions",v:filtered.length,c:"text-slate-800"},
       {l:"Margin",v:filtRev>0?((filtProfit/filtRev)*100).toFixed(1)+"%":"0%",c:"text-slate-800"},
     ].map(k=>(
       <div key={k.l} className="bg-white border border-slate-200 rounded-sm p-4">
         <div className="text-xs text-slate-400 font-semibold uppercase tracking-wide">{k.l}</div>
         <div className={`text-xl md:text-2xl font-black mt-1 ${k.c}`}>{k.v}</div>
         <div className="text-xs text-slate-400 mt-1">{TF_LABEL}</div>
       </div>
     ))}
   </div>

   <div className="grid md:grid-cols-2 gap-6">
     {/* P&L */}
     <div className={`rounded-sm border p-5 ${pnlOk?"bg-white border-slate-200":"bg-slate-50 border-slate-200"}`}>
       <div className="flex items-center justify-between mb-4">
         <div className="text-sm font-black text-slate-800">📈 P&L · {TF_LABEL}</div>
         {!pnlOk&&<span className="text-xs bg-slate-200 text-slate-500 px-2 py-1 rounded-sm">🔒 Starter+</span>}
       </div>
       {pnlOk?(
         <div className="space-y-3">
           {[["Revenue",filtRev,"text-slate-800"],["Cost of Goods",filtCogs,"text-red-500"],["Gross Profit",filtProfit,"text-emerald-600"]].map(([l,v,c])=>(
             <div key={l} className="flex justify-between items-center py-2 border-b border-slate-50 last:border-0">
               <span className="text-sm text-slate-500">{l}</span>
               <span className={`text-sm font-black ${c}`}>{fmt(v)}</span>
             </div>
           ))}
         </div>
       ):(
         <div className="text-center py-8">
           <div className="text-4xl mb-3">🔒</div>
           <div className="text-sm text-slate-500 mb-4">Upgrade to Starter or higher</div>
           <button onClick={()=>setTab("plans")} className="bg-emerald-500 text-white text-sm font-bold px-5 py-2.5 rounded-sm">Upgrade Now</button>
         </div>
       )}
     </div>

     {/* Top products */}
     <div className="bg-white border border-slate-200 rounded-sm p-5">
       <div className="text-sm font-black text-slate-800 mb-4">🏆 Top Products · {TF_LABEL}</div>
       {topItems.length===0?(
         <div className="text-center py-8 text-slate-400 text-sm">No sales in this period</div>
       ):topItems.map(([name,rev],idx)=>(
         <div key={name} className="flex items-center gap-3 py-2.5 border-b border-slate-50 last:border-0">
           <div className="text-sm font-black text-slate-300 w-5">{idx+1}</div>
           <div className="flex-1 text-sm text-slate-700 font-medium truncate">{name}</div>
           <div className="text-sm font-black text-emerald-600">{fmtShort(rev)}</div>
           <div className="w-16 h-1.5 bg-slate-100 rounded-sm overflow-hidden">
             <div className="h-full bg-emerald-500 rounded-sm" style={{width:`${(rev/topItems[0][1]*100)}%`}}/>
           </div>
         </div>
       ))}
     </div>

     {/* Advanced analytics */}
     {analytics?(
       <div className="bg-white border border-slate-200 rounded-sm p-5 md:col-span-2">
         <div className="text-sm font-black text-slate-800 mb-4">📉 Advanced Analytics · {TF_LABEL}</div>
         <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
           {[
             ["Avg Sale",filtered.length>0?fmt(Math.round(filtRev/filtered.length)):"—"],
             ["Margin",filtRev>0?((filtProfit/filtRev)*100).toFixed(1)+"%":"—"],
             ["Inventory Value",fmtShort(inventory.reduce((a,i)=>a+i.quantity*i.costPrice,0))],
             ["Top Payment",filtered.length>0?["cash","transfer","pos"].sort((a,b)=>filtered.filter(s=>s.paymentMethod===b).length-filtered.filter(s=>s.paymentMethod===a).length)[0]:"—"],
           ].map(([l,v])=>(
             <div key={l} className="bg-slate-50 rounded-sm p-4">
               <div className="text-xs text-slate-400 font-semibold uppercase tracking-wide mb-1">{l}</div>
               <div className="text-base font-black text-slate-800 capitalize">{v}</div>
             </div>
           ))}
         </div>
       </div>
     ):(
       <div className="from-blue-50 to-indigo-50 border border-slate-200 rounded-sm p-6 text-center md:col-span-2">
         <div className="text-3xl mb-2">📉</div>
         <div className="text-sm font-bold text-slate-700 mb-1">Advanced Analytics</div>
         <div className="text-xs text-slate-500 mb-4">Available on Pro & Enterprise</div>
         <button onClick={()=>setTab("plans")} className="bg-slate-800 text-white text-sm font-bold px-5 py-2.5 rounded-sm">Upgrade to Pro</button>
       </div>
     )}
   </div>

   {/* Transaction history */}
   <div className="bg-white border border-slate-200 rounded-sm overflow-hidden">
     <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
       <div className="text-sm font-black text-slate-800">Transaction History · {TF_LABEL}</div>
       <div className="text-xs text-slate-400">{filtered.length} records</div>
     </div>
     {filtered.length===0?(
       <div className="text-center py-10 text-slate-400 text-sm">No transactions in this period</div>
     ):[...filtered].reverse().map(s=>(
       <div key={s.id} className="flex items-center gap-4 px-5 py-3.5 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
         <div className="flex-1 min-w-0">
           <div className="text-sm font-semibold text-slate-800 truncate">{s.items.map(i=>i.name).join(", ")}</div>
           <div className="text-xs text-slate-400">{timeAgo(s.timestamp)} · {s.paymentMethod}{s.note?` · ${s.note}`:""}</div>
         </div>
         <div className="text-sm font-black text-slate-800 flex-shrink-0">{fmt(s.totalAmount)}</div>
       </div>
     ))}
   </div>

   {/* ── DOWNLOAD MODAL ── */}
   {showDownload && (
     <div className="fixed inset-0 bg-black/40 z-50 flex items-end md:items-center justify-center md:p-4" onClick={e=>e.target===e.currentTarget&&setShowDownload(false)}>
       <div className="bg-white w-full md:max-w-lg max-h-[92vh] overflow-y-auto rounded-sm">
         <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
           <div>
             <div className="text-base font-black text-slate-800">⬇ Download Report</div>
             <div className="text-xs text-slate-400 mt-0.5">Choose format and time period</div>
           </div>
           <button onClick={()=>setShowDownload(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">✕</button>
         </div>
         <div className="p-6 space-y-5">

           {/* Format selector */}
           <div>
             <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Export Format</div>
             <div className="grid grid-cols-3 gap-2">
               {[
                 {k:"pdf",  icon:"📄", label:"PDF",      sub:"Print-ready report"},
                 {k:"csv",  icon:"📊", label:"CSV",       sub:"Excel / Sheets"},
                 {k:"docx", icon:"📝", label:"Document",  sub:"Word-compatible"},
               ].map(f=>(
                 <button key={f.k} onClick={()=>setDlFormat(f.k)} className={`flex flex-col items-center gap-2 p-4 border-2 rounded-sm text-center transition-all ${dlFormat===f.k?"border-emerald-500 bg-emerald-50":"border-slate-200 hover:border-slate-300"}`}>
                   <span className="text-3xl">{f.icon}</span>
                   <div>
                     <div className={`text-sm font-black ${dlFormat===f.k?"text-emerald-700":"text-slate-800"}`}>{f.label}</div>
                     <div className="text-xs text-slate-400 mt-0.5">{f.sub}</div>
                   </div>
                 </button>
               ))}
             </div>
           </div>

           {/* Timeframe selector */}
           <div>
             <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Time Period</div>
             <div className="flex flex-wrap gap-2">
               {TF_OPTIONS.map(t=>(
                 <button key={t.k} onClick={()=>setDlTimeframe(t.k)} className={`text-xs font-bold px-3 py-1.5 rounded-sm border transition-all ${dlTimeframe===t.k?"bg-slate-800 text-white border-slate-800":"bg-white text-slate-600 border-slate-200 hover:border-slate-400"}`}>{t.l}</button>
               ))}
             </div>
             {dlTimeframe==="custom" && (
               <div className="flex gap-3 mt-3">
                 <div className="flex-1"><label className="text-xs text-slate-400 font-semibold block mb-1">From</label><input type="date" value={dlCustomFrom} onChange={e=>setDlCustomFrom(e.target.value)} className="w-full bg-slate-100 rounded-sm px-3 py-2 text-sm outline-none"/></div>
                 <div className="flex-1"><label className="text-xs text-slate-400 font-semibold block mb-1">To</label><input type="date" value={dlCustomTo} onChange={e=>setDlCustomTo(e.target.value)} className="w-full bg-slate-100 rounded-sm px-3 py-2 text-sm outline-none"/></div>
               </div>
             )}
           </div>

           {/* Preview summary */}
           <div className="bg-slate-50 border border-slate-200 rounded-sm p-4">
             <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Preview</div>
             {(() => {
               const [rs,re] = getRange(dlTimeframe, dlCustomFrom, dlCustomTo);
               const d = sales.filter(s=>s.timestamp>=rs&&s.timestamp<=re);
               const r = d.reduce((a,s)=>a+s.totalAmount,0);
               const p = d.reduce((a,s)=>a+s.items.reduce((b,i)=>b+(i.sellingPrice-i.costPrice)*i.qty,0),0);
               const tf = TF_OPTIONS.find(t=>t.k===dlTimeframe)?.l||"All Time";
               return (
                 <div className="grid grid-cols-3 gap-3">
                   <div><div className="text-xs text-slate-400">Period</div><div className="text-sm font-bold text-slate-800">{tf}</div></div>
                   <div><div className="text-xs text-slate-400">Transactions</div><div className="text-sm font-bold text-slate-800">{d.length}</div></div>
                   <div><div className="text-xs text-slate-400">Revenue</div><div className="text-sm font-bold text-emerald-600">{fmtShort(r)}</div></div>
                   <div><div className="text-xs text-slate-400">Profit</div><div className="text-sm font-bold text-emerald-600">{fmtShort(p)}</div></div>
                   <div><div className="text-xs text-slate-400">Format</div><div className="text-sm font-bold text-slate-800 uppercase">{dlFormat}</div></div>
                   <div><div className="text-xs text-slate-400">File</div><div className="text-xs font-bold text-slate-500">report.{dlFormat}</div></div>
                 </div>
               );
             })()}
           </div>

           <button onClick={doDownload} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-4 rounded-sm text-sm transition-colors">
             ⬇ Download {dlFormat==="pdf"?"PDF":dlFormat==="csv"?"CSV Spreadsheet":"Word Document"}
           </button>
           <button onClick={()=>setShowDownload(false)} className="w-full text-slate-400 text-sm font-semibold py-2">Cancel</button>
         </div>
       </div>
     </div>
   )}
 </div>
 );
 }


 /* ── Plans Panel ── */
 function PlansPanel() {
 const featureList=[
 {key:"customerRecords",label:"Customer Records",icon:"👥"},
 {key:"multipleStaff",label:"Multiple Staff Accounts",icon:"🧑‍🤝‍🧑"},
 {key:"pnlReports",label:"P&L Reports",icon:"📈"},
 {key:"supplierManagement",label:"Supplier Management",icon:"🚚"},
 {key:"debtTracking",label:"Debt Tracking",icon:"💳"},
 {key:"prioritySupport",label:"Priority Support",icon:"🎧"},
 {key:"multiBranch",label:"Multi-Branch",icon:"🏪"},
 {key:"advancedAnalytics",label:"Advanced Analytics",icon:"📉"},
 {key:"apiAccess",label:"API Access",icon:"🔌"},
 ];

 return (
 <div className="h-full overflow-y-auto px-4 md:px-8 py-6 space-y-6">
 <div className="hidden md:flex items-center justify-between">
 <h2 className="text-xl font-black text-slate-800">Subscription Plans</h2>
 <span className={`text-xs font-bold px-3 py-1.5 rounded-sm ${plan.badge}`}>Current: {plan.name}</span>
 </div>

 {/* Plan cards */}
 <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
 {Object.entries(PLANS).map(([key,p])=>{
 const isCurr=subscription.plan===key;
 return (
 <div key={key} className={`rounded-sm border-2 p-5 transition-all ${isCurr?"ring-2 ring-offset-2 "+p.ring+" border-transparent":"border-slate-200 hover:border-slate-300"}`}>
 <div className={`inline-flex items-center justify-center w-10 h-10 rounded-sm ${p.gradient} text-white text-xl mb-3`}>
 {key==="free"?"🎁":key==="growth"?"🌱":"👑"}
 </div>
 <div className="flex items-start justify-between mb-1">
 <span className={`text-lg font-black ${p.color}`}>{p.name}</span>
 {isCurr&&<span className={`text-xs font-bold px-2 py-0.5 rounded-sm ${p.badge}`}>Active</span>}
 </div>
 <div className="text-2xl font-black text-slate-800 mb-3">{p.price===0?"Free":`₦${p.price.toLocaleString()}`}<span className="text-xs font-medium text-slate-400">{p.price>0?"/mo":""}</span></div>
 <ul className="space-y-1.5 mb-4">
 {p.perks.map(perk=>(
 <li key={perk} className="flex items-start gap-2 text-xs text-slate-600">
 <span className="text-emerald-600 mt-0.5 flex-shrink-0">✓</span>{perk}
 </li>
 ))}
 </ul>
 {!isCurr&&(
 <button onClick={()=>changePlan(key)} className={`w-full py-2.5 rounded-sm text-sm font-black transition-all ${key==="free"?"bg-slate-100 text-slate-700 hover:bg-slate-200":"bg-gradient-to-r "+p.gradient+" text-white hover:opacity-90"}`}>
 {p.price<(PLANS[subscription.plan]?.price||0)?"Downgrade":"Upgrade"}
 </button>
 )}
 {isCurr&&<div className="w-full py-2.5 text-center text-sm font-bold text-slate-400 bg-slate-50 rounded-sm">Current Plan</div>}
 </div>
 );
 })}
 </div>

 {/* Feature comparison */}
 <div className="bg-white border border-slate-200 rounded-sm overflow-hidden">
 <div className="px-5 py-4 border-b border-slate-100 text-sm font-black text-slate-800">Feature Comparison</div>
 <div className="overflow-x-auto">
 <table className="w-full min-w-[500px]">
 <thead>
 <tr className="border-b border-slate-100">
 <th className="text-left px-5 py-3 text-xs font-black text-slate-400 uppercase tracking-widest w-48">Feature</th>
 {Object.entries(PLANS).map(([k,p])=>(
 <th key={k} className={`text-center px-4 py-3 text-xs font-black uppercase tracking-widest ${subscription.plan===k?p.color:"text-slate-400"}`}>{p.name}</th>
 ))}
 </tr>
 </thead>
 <tbody>
 {featureList.map(f=>(
 <tr key={f.key} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50">
 <td className="px-5 py-3.5 text-sm text-slate-700 font-semibold flex items-center gap-2">{f.icon} {f.label}</td>
 {Object.entries(PLANS).map(([k,p])=>{
 const has=f.key==="pnlReports"?p.features[f.key]>0:p.features[f.key];
 const isActive=subscription.plan===k;
 return (
 <td key={k} className="text-center px-4 py-3.5">
 <span className={`inline-flex items-center justify-center w-7 h-7 rounded-sm text-sm font-bold ${has?(isActive?"bg-emerald-500 text-white":"bg-emerald-50 text-emerald-600"):"bg-slate-100 text-slate-300"}`}>
 {has?"✓":"✕"}
 </span>
 </td>
 );
 })}
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 </div>
 </div>
 );
 }

 /* ── Profile / Settings Panel ── */
 function SettingsPanel() {
   const [customUnits, setCustomUnits] = useState(()=>load("ss_units",["piece","carton","bag","bottle","pack","dozen","kg","litre","crate","roll","set","box","sachet","tin","bundle"]));
   const [newUnit, setNewUnit] = useState("");
   const [editIdx, setEditIdx] = useState(null);
   const [editVal, setEditVal] = useState("");
   const DEFAULT_UNITS = ["piece","carton","bag","bottle","pack","dozen","kg","litre","crate","roll","set","box","sachet","tin","bundle"];

   useEffect(()=>{save("ss_units",customUnits);},[customUnits]);

   const addUnit = () => {
     const v = newUnit.trim().toLowerCase();
     if(!v){showToast("Enter a unit name");return;}
     if(customUnits.includes(v)){showToast("Unit already exists");return;}
     setCustomUnits(p=>[...p,v]);
     setNewUnit("");
     showToast(v+" added as unit");
   };

   const saveEdit = () => {
     const v = editVal.trim().toLowerCase();
     if(!v){showToast("Enter a unit name");return;}
     if(customUnits.find((u,i)=>u===v&&i!==editIdx)){showToast("Unit already exists");return;}
     setCustomUnits(p=>p.map((u,i)=>i===editIdx?v:u));
     setEditIdx(null); setEditVal("");
     showToast("Unit updated");
   };

   const deleteUnit = (idx) => {
     const u = customUnits[idx];
     if(DEFAULT_UNITS.includes(u)){showToast("Can't delete a default unit");return;}
     setCustomUnits(p=>p.filter((_,i)=>i!==idx));
     showToast(u+" removed");
   };

   return (
     <div className="h-full overflow-y-auto px-4 md:px-8 py-6 space-y-6">
       <div className="hidden md:block">
         <h2 className="text-xl font-black text-slate-800">Settings</h2>
         <p className="text-xs text-slate-400 mt-1">Customize SwiftStock to your business</p>
       </div>

       {/* Stock Units */}
       <div className="bg-white border border-slate-200 rounded-sm overflow-hidden">
         <div className="px-5 py-4 border-b border-slate-100">
           <div className="text-sm font-black text-slate-800">Stock Units</div>
           <div className="text-xs text-slate-400 mt-0.5">Add, edit or remove units used across inventory and POS</div>
         </div>
         {/* Add new unit */}
         <div className="px-5 py-4 border-b border-slate-100 flex gap-2">
           <input value={newUnit} onChange={e=>setNewUnit(e.target.value)}
             onKeyDown={e=>e.key==="Enter"&&addUnit()}
             placeholder="New unit (e.g. sack, roll, ream)" className="flex-1 bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300 capitalize"/>
           <button onClick={addUnit} className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm px-4 py-2.5 rounded-sm transition-colors">Add</button>
         </div>
         {/* Units list */}
         <div className="divide-y divide-slate-100">
           {customUnits.map((u,i)=>(
             <div key={u+i} className="flex items-center gap-3 px-5 py-3">
               {editIdx===i?(
                 <>
                   <input value={editVal} onChange={e=>setEditVal(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")saveEdit();if(e.key==="Escape"){setEditIdx(null);setEditVal("");}}} autoFocus className="flex-1 bg-slate-100 rounded-sm px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300 capitalize"/>
                   <button onClick={saveEdit} className="text-xs font-bold bg-emerald-500 text-white px-3 py-1.5 rounded-sm">Save</button>
                   <button onClick={()=>{setEditIdx(null);setEditVal("");}} className="text-xs font-semibold text-slate-400">Cancel</button>
                 </>
               ):(
                 <>
                   <span className="flex-1 text-sm font-semibold text-slate-800 capitalize">{u}</span>
                   {DEFAULT_UNITS.includes(u)&&<span className="text-xs text-slate-300 font-semibold">default</span>}
                   <button onClick={()=>{setEditIdx(i);setEditVal(u);}} className="w-8 h-8 rounded-sm bg-blue-50 text-blue-500 text-sm flex items-center justify-center hover:bg-blue-100">✏️</button>
                   {!DEFAULT_UNITS.includes(u)?(
                     <button onClick={()=>deleteUnit(i)} className="w-8 h-8 rounded-sm bg-red-50 text-red-400 text-sm flex items-center justify-center hover:bg-red-100">🗑</button>
                   ):(
                     <div className="w-8 h-8"/>
                   )}
                 </>
               )}
             </div>
           ))}
         </div>
       </div>

       {/* App preferences */}
       <div className="bg-white border border-slate-200 rounded-sm overflow-hidden">
         <div className="px-5 py-4 border-b border-slate-100 text-sm font-black text-slate-800">App Preferences</div>
         {[
           {label:"Allow overselling (sell beyond stock)",key:"oversell"},
           {label:"Low stock alerts",key:"lowstock"},
           {label:"Sound on sale",key:"sound"},
         ].map(s=>(
           <div key={s.key} className="flex items-center justify-between px-5 py-3.5 border-b border-slate-50 last:border-0">
             <span className="text-sm text-slate-700 font-medium">{s.label}</span>
             <button onClick={()=>setSettings(p=>({...p,[s.key]:!p[s.key]}))}
               className={"w-11 h-6 rounded-sm transition-colors relative "+(settings[s.key]?"bg-emerald-500":"bg-slate-200")}>
               <span className={"absolute top-0.5 w-5 h-5 bg-white rounded-sm transition-all "+(settings[s.key]?"left-5":"left-0.5")}/>
             </button>
           </div>
         ))}
       </div>

       {/* Import & Sync */}
       <div className="bg-white border border-slate-200 rounded-sm overflow-hidden">
         <div className="px-5 py-4 border-b border-slate-100">
           <div className="text-sm font-black text-slate-800">Import & Sync</div>
           <div className="text-xs text-slate-400 mt-0.5">Transfer your existing data from other apps into SwiftStock</div>
         </div>
         {/* CSV/Excel import */}
         <div className="px-5 py-4 border-b border-slate-100">
           <div className="flex items-center justify-between mb-2">
             <div>
               <div className="text-sm font-bold text-slate-800">Import from Excel / CSV</div>
               <div className="text-xs text-slate-400 mt-0.5">Upload a spreadsheet of products, customers or sales</div>
             </div>
           </div>
           <div className="grid grid-cols-3 gap-2 mb-3">
             {[["📦","Products"],["👥","Customers"],["🧾","Sales"]].map(([icon,label])=>(
               <label key={label} className="flex flex-col items-center gap-1.5 border-2 border-dashed border-slate-200 hover:border-emerald-400 rounded-sm py-3 cursor-pointer transition-all">
                 <span className="text-xl">{icon}</span>
                 <span className="text-xs font-bold text-slate-600">{label}</span>
                 <span className="text-xs text-slate-400">CSV / XLSX</span>
                 <input type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={e=>{
                   const file=e.target.files?.[0]; if(!file) return;
                   showToast("📂 "+file.name+" received — parsing "+label.toLowerCase()+"...");
                   setTimeout(()=>showToast("✅ "+label+" imported successfully (demo)"),1800);
                   e.target.value="";
                 }}/>
               </label>
             ))}
           </div>
           <div className="bg-slate-50 rounded-sm px-3 py-2 text-xs text-slate-400">
             Column headers should match: <span className="font-mono text-slate-600">name, quantity, price, unit</span> for products · <span className="font-mono text-slate-600">name, phone, debt</span> for customers
           </div>
         </div>
         {/* Third-party apps */}
         <div className="px-5 py-4">
           <div className="text-xs font-black text-slate-400 uppercase tracking-wide mb-3">Connect an App</div>
           <div className="space-y-2">
             {[
               {name:"QuickBooks",    icon:"📗", color:"bg-green-50  border-green-200",  desc:"Import chart of accounts, products & customers"},
               {name:"Zoho Books",    icon:"📘", color:"bg-blue-50   border-blue-200",   desc:"Sync inventory items and contacts"},
               {name:"Wave",          icon:"🌊", color:"bg-cyan-50   border-cyan-200",   desc:"Import invoices and product list"},
               {name:"Sage",          icon:"🟢", color:"bg-emerald-50 border-emerald-200",desc:"Transfer stock items and supplier data"},
               {name:"Excel / Google Sheets", icon:"📊", color:"bg-slate-50 border-slate-200", desc:"Paste or upload a formatted sheet"},
             ].map(app=>(
               <div key={app.name} className={`flex items-center gap-3 border rounded-sm px-4 py-3 ${app.color}`}>
                 <span className="text-xl flex-shrink-0">{app.icon}</span>
                 <div className="flex-1 min-w-0">
                   <div className="text-sm font-bold text-slate-800">{app.name}</div>
                   <div className="text-xs text-slate-500">{app.desc}</div>
                 </div>
                 <button onClick={()=>showToast("🔗 Opening "+app.name+" connection flow...")} className="text-xs font-black bg-white border border-slate-200 text-slate-700 px-3 py-1.5 rounded-sm hover:bg-slate-50 transition-colors flex-shrink-0">Connect</button>
               </div>
             ))}
           </div>
           <div className="text-xs text-slate-400 mt-3 text-center">More integrations coming soon · <span className="text-emerald-600 font-semibold">Request one</span></div>
         </div>
       </div>

       {/* Data */}
       <div className="bg-white border border-slate-200 rounded-sm overflow-hidden">
         <div className="px-5 py-4 border-b border-slate-100 text-sm font-black text-slate-800">Data Management</div>
         <button onClick={()=>{ const blob=new Blob([JSON.stringify({user,inventory,sales,customers,exportedAt:new Date().toISOString()},null,2)],{type:"application/json"}); const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download="swiftstock-backup.json"; a.click(); showToast("Data exported!"); }} className="w-full flex items-center gap-4 px-5 py-3.5 border-b border-slate-50 hover:bg-slate-50 transition-colors text-left">
           <div className="text-sm font-semibold text-slate-800 flex-1">Export All Data</div>
           <span className="text-slate-400 text-xs">JSON</span>
           <span className="text-slate-300">›</span>
         </button>
         <button onClick={()=>setModal({type:"clearAll"})} className="w-full flex items-center gap-4 px-5 py-3.5 hover:bg-red-50 transition-colors text-left">
           <div className="text-sm font-semibold text-red-500 flex-1">Clear All Data</div>
           <span className="text-slate-300">›</span>
         </button>
       </div>
     </div>
   );
 }


 function ProfilePanel() {
 return (
 <div className="h-full overflow-y-auto px-4 md:px-8 py-6">
 <div className="hidden md:flex items-center justify-between mb-6">
 <h2 className="text-xl font-black text-slate-800">Profile & Settings</h2>
 </div>

 <div className="grid md:grid-cols-3 gap-6">
 {/* Left: user card */}
 <div className="space-y-5">
 <div className={`${plan.gradient} rounded-sm p-6 text-white`}>
 <div className="text-5xl mb-3">{user?.avatar||"👤"}</div>
 <div className="text-xl font-black">{user?.name||"User"}</div>
 <div className="text-sm opacity-80">{user?.bizName}</div>
 <div className="text-xs opacity-60 mt-1">{user?.phone}</div>
 <div className="mt-3 bg-white/20 rounded-sm px-3 py-1.5 inline-block text-sm font-bold">{plan.name} Plan</div>
 </div>

 <div className="grid grid-cols-3 gap-3">
 {[["🧾",sales.length,"Sales"],["📦",inventory.length,"Items"],["💰",fmtShort(totalRev),"Revenue"]].map(([i,v,l])=>(
 <div key={l} className="bg-white border border-slate-200 rounded-sm p-3 text-center">
 <div className="text-xl mb-1">{i}</div>
 <div className="text-sm font-black text-slate-800">{v}</div>
 <div className="text-xs text-slate-400">{l}</div>
 </div>
 ))}
 </div>

 </div>

 {/* Right: settings */}
 <div className="md:col-span-2 space-y-5">
 {/* Account info */}
 <div className="bg-white border border-slate-200 rounded-sm overflow-hidden">
 <div className="px-5 py-4 border-b border-slate-100 text-sm font-black text-slate-800">Account Details</div>
 {[["🏪","Business",user?.bizName],["📱","Phone",user?.phone],["✉️","Email",user?.email||"—"],["📍","Location",`${user?.address||""} ${user?.state||""}`.trim()||"—"]].map(([i,l,v])=>(
 <div key={l} className="flex items-center gap-4 px-5 py-3.5 border-b border-slate-50 last:border-0">
 <div className="w-8 h-8 rounded-sm bg-slate-100 flex items-center justify-center text-base">{i}</div>
 <div className="flex-1"><div className="text-xs text-slate-400">{l}</div><div className="text-sm font-semibold text-slate-800">{v}</div></div>
 </div>
 ))}
 </div>

 {/* Gated features */}
 <div className="bg-white border border-slate-200 rounded-sm overflow-hidden">
 <div className="px-5 py-4 border-b border-slate-100 text-sm font-black text-slate-800">Premium Features</div>
 {[
 {icon:"👥",label:"Customer Records",key:"customerRecords",action:()=>gated("customerRecords","Customer Records",()=>setModal({type:"customers"}))},
 {icon:"🚚",label:"Supplier Management",key:"supplierManagement",action:()=>gated("supplierManagement","Supplier Management",()=>setModal({type:"suppliers"}))},
 {icon:"🧑‍🤝‍🧑",label:"Staff Accounts",key:"multipleStaff",action:()=>gated("multipleStaff","Multiple Staff",()=>setModal({type:"staff"}))},
 {icon:"🎧",label:"Priority Support",key:"prioritySupport",action:()=>gated("prioritySupport","Priority Support",()=>setModal({type:"prioritySupport"}))},
 {icon:"🏪",label:"Multi-Branch",key:"multiBranch",action:()=>gated("multiBranch","Multi-Branch",()=>setModal({type:"multiBranch"}))},
 {icon:"🔌",label:"API Access",key:"apiAccess",action:()=>gated("apiAccess","API Access",()=>setModal({type:"apiAccess"}))},
 ].map(f=>{
 const ok=features[f.key];
 return (
 <button key={f.key} onClick={f.action} className="w-full flex items-center gap-4 px-5 py-3.5 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors text-left">
 <div className="w-8 h-8 rounded-sm bg-slate-100 flex items-center justify-center text-base">{f.icon}</div>
 <div className="flex-1 text-sm font-semibold text-slate-800">{f.label}</div>
 <span className={`text-xs font-bold px-2.5 py-1 rounded-sm ${ok?"bg-emerald-100 text-emerald-700":"bg-slate-100 text-slate-500"}`}>{ok?"Active":"🔒 Upgrade"}</span>
 <span className="text-slate-300">›</span>
 </button>
 );
 })}
 </div>

 {/* Data */}
 <div className="bg-white border border-slate-200 rounded-sm overflow-hidden">
 <div className="px-5 py-4 border-b border-slate-100 text-sm font-black text-slate-800">Data</div>
 <button onClick={()=>{ const blob=new Blob([JSON.stringify({user,inventory,sales,customers,suppliers,staff,exportedAt:new Date().toISOString()},null,2)],{type:"application/json"}); const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download="swiftstock-export.json"; a.click(); showToast("📤 Data exported!"); }} className="w-full flex items-center gap-4 px-5 py-3.5 border-b border-slate-50 hover:bg-slate-50 transition-colors text-left">
 <div className="w-8 h-8 rounded-sm bg-slate-100 flex items-center justify-center text-base">📤</div>
 <div className="flex-1 text-sm font-semibold text-slate-800">Export All Data</div>
 <span className="text-slate-400 text-xs font-semibold">JSON</span>
 <span className="text-slate-300">›</span>
 </button>
 <button onClick={()=>setModal({type:"clearAll"})} className="w-full flex items-center gap-4 px-5 py-3.5 hover:bg-red-50 transition-colors text-left">
 <div className="w-8 h-8 rounded-sm bg-red-50 flex items-center justify-center text-base">🗑️</div>
 <div className="flex-1 text-sm font-semibold text-red-500">Clear All Data</div>
 <span className="text-slate-300">›</span>
 </button>
 </div>
 <button onClick={doLogout} className="w-full bg-red-50 border border-red-200 text-red-600 font-bold py-4 rounded-sm text-sm hover:bg-red-100 transition-colors flex items-center justify-center gap-2 mt-2">🚪 Logout</button>
 </div>
 </div>
 </div>
 );
 }

 /* ─────────────────────────────────────────────────────────
 MODALS
 ───────────────────────────────────────────────────────── */
  function AddStockModal({editing}){
  const STOCK_UNITS = ["piece","carton","bag","bottle","pack","dozen","kg","litre","crate","roll","set","box","sachet","tin","bundle"];

  const [name,  setName]  = useState(editing?.name||"");
  const [qty,   setQty]   = useState("");
  const [unit,  setUnit]  = useState(editing?.unit||"piece");
  const [cost,  setCost]  = useState(editing?.costPrice||"");
  const [sell,  setSell]  = useState(editing?.sellingPrice||"");
  const [thresh,setThresh]= useState(editing?.lowStockThreshold||5);
  const [suggs, setSuggs] = useState([]);
  const [unitWarning, setUnitWarning] = useState(null); // {existingUnit, newUnit, existingItem}
  const [confirmed, setConfirmed] = useState(false);

  // Sub-unit state
  const [enableSub,  setEnableSub]  = useState(!!(editing?.subUnit));
  const [subName,    setSubName]    = useState(editing?.subUnit?.name||"piece");
  const [subRatio,   setSubRatio]   = useState(editing?.subUnit?.ratio||1);
  const [subSell,    setSubSell]    = useState(editing?.subUnit?.sellingPrice||"");

  const profit    = sell&&cost ? Number(sell)-Number(cost) : null;
  const subProfit = subSell&&cost&&subRatio ? Number(subSell)-(Number(cost)/Number(subRatio)) : null;
  const autoSubSell = sell&&subRatio ? Math.ceil(Number(sell)/Number(subRatio)) : "";

  // Find matching existing item by name
  const existingItem = !editing ? inventory.find(i=>i.name.toLowerCase()===name.toLowerCase()) : null;
  const unitMismatch = existingItem && existingItem.unit !== unit;

  const onName=(v)=>{
    setName(v);
    setConfirmed(false);
    setUnitWarning(null);
    if(v.length>0){
      const lc=v.toLowerCase();
      const ex=inventory.filter(i=>i.name.toLowerCase().includes(lc)).slice(0,2);
      const mk=MOCK_PRODUCTS.filter(p=>p.name.toLowerCase().includes(lc)&&!ex.find(e=>e.name.toLowerCase()===p.name.toLowerCase())).slice(0,4-ex.length);
      setSuggs([...ex.map(i=>({...i,isEx:true})),...mk]);
    } else setSuggs([]);
  };

  const onUnitChange=(v)=>{
    setUnit(v);
    setConfirmed(false);
    setUnitWarning(null);
  };

  const fill=(s)=>{
    setName(s.name); setUnit(s.unit||"piece");
    setCost(s.costPrice||""); setSell(s.sellingPrice||"");
    if(s.subUnit){ setEnableSub(true); setSubName(s.subUnit.name); setSubRatio(s.subUnit.ratio); setSubSell(s.subUnit.sellingPrice); }
    setSuggs([]); setConfirmed(false); setUnitWarning(null);
  };

  const doSave=()=>{
    if(!name.trim()){showToast("Enter product name");return;}
    if(!cost||Number(cost)<=0){showToast("Enter valid cost price");return;}
    if(!sell||Number(sell)<=0){showToast("Enter valid selling price");return;}
    if(enableSub){
      if(!subName.trim()){showToast("Enter sub-unit name");return;}
      if(!subRatio||Number(subRatio)<1){showToast("Enter how many "+subName+"s make 1 "+unit);return;}
      if(!subSell||Number(subSell)<=0){showToast("Enter selling price per "+subName);return;}
    }
    const q = Number(qty)||0;
    const subUnitData = enableSub ? {name:subName,ratio:Number(subRatio),sellingPrice:Number(subSell)} : null;

    if(editing){
      setInventory(prev=>prev.map(i=>i.id===editing.id?{
        ...i,name,unit,costPrice:Number(cost),sellingPrice:Number(sell),
        lowStockThreshold:Number(thresh),emoji:emojiFor(name),
        quantity:i.quantity+q,subUnit:subUnitData
      }:i));
      showToast(name+" updated!");
      setModal(null);
      return;
    }

    // New stock entry
    if(existingItem){
      if(unitMismatch && !confirmed){
        // Show warning — unit mismatch
        setUnitWarning({existingUnit:existingItem.unit, newUnit:unit, existingItem});
        return;
      }
      if(unitMismatch && confirmed){
        // User confirmed → create as a new separate inventory entry
        setInventory(prev=>[...prev,{id:uid(),name:name+" ("+unit+")",unit,costPrice:Number(cost),sellingPrice:Number(sell),quantity:q,lowStockThreshold:Number(thresh),emoji:emojiFor(name),subUnit:subUnitData}]);
        showToast(name+" ("+unit+") added as new item!");
      } else {
        // Same unit → restock existing
        setInventory(prev=>prev.map(i=>i.id===existingItem.id?{...i,quantity:i.quantity+q,costPrice:Number(cost),sellingPrice:Number(sell),subUnit:subUnitData}:i));
        showToast(name+" restocked +"+q+" "+unit+"(s)");
      }
    } else {
      setInventory(prev=>[...prev,{id:uid(),name,unit,costPrice:Number(cost),sellingPrice:Number(sell),quantity:q,lowStockThreshold:Number(thresh),emoji:emojiFor(name),subUnit:subUnitData}]);
      showToast(name+" added!");
    }
    setModal(null);
  };

  return(
    <div className="p-6 max-h-[85vh] overflow-y-auto">
      <div className="text-lg font-black text-slate-800 mb-5">{editing?"➕ Restock — "+editing.name:"Add Stock"}</div>
      <div className="space-y-4">

        {/* Branch selector for enterprise multi-branch */}
        {features.multiBranch && branches.length>0 && !editing && (()=>{
          const [selBranch,setSelBranch]=useState("hq");
          return(
            <div>
              <label className="text-xs font-black text-slate-400 uppercase tracking-wide mb-1.5 block">Add to Branch</label>
              <select value={selBranch} onChange={e=>setSelBranch(e.target.value)} className="w-full bg-slate-100 rounded-sm px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-300">
                <option value="hq">{user?.bizName||"Main Store"} (HQ)</option>
                {branches.filter(b=>b.active).map(b=><option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
          );
        })()}

        {/* Name */}
        <div className="relative">
          <label className="text-xs font-black text-slate-400 uppercase tracking-wide mb-1.5 block">Product Name</label>
          <input value={name} onChange={e=>onName(e.target.value)} placeholder="e.g. Indomie Noodles" className="w-full bg-slate-100 rounded-sm px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/>
          {suggs.length>0&&(
            <div className="absolute top-full left-0 right-0 bg-white border border-slate-200 rounded-sm z-10 mt-1 overflow-hidden">
              {suggs.map((s,i)=>(
                <button key={i} onClick={()=>fill(s)} className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-slate-50 border-b border-slate-100 last:border-0">
                  <span className="text-xl">{emojiFor(s.name)}</span>
                  <div>
                    <div className="text-sm font-semibold text-slate-800">{s.name}{s.isEx&&<span className="ml-1 text-xs bg-blue-100 text-slate-800 px-1.5 py-0.5 rounded-sm">In Stock</span>}</div>
                    <div className="text-xs text-slate-400">{s.isEx?(s.quantity+" "+s.unit+"(s)"):"Suggested"}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Existing item restock banner */}
        {!editing && existingItem && !unitMismatch && (
          <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-200 rounded-sm px-4 py-3">
            <span className="text-lg mt-0.5">📦</span>
            <div>
              <div className="text-sm font-black text-emerald-700">Restocking existing item</div>
              <div className="text-xs text-emerald-600 mt-0.5">
                Current stock: <strong>{existingItem.quantity} {existingItem.unit}(s)</strong>. Quantity entered will be added to this.
              </div>
            </div>
          </div>
        )}

        {/* Unit mismatch warning */}
        {unitWarning && (
          <div className="bg-amber-50 border-2 border-amber-400 rounded-sm p-4 space-y-3">
            <div className="flex items-start gap-2">
              <span className="text-xl flex-shrink-0">⚠️</span>
              <div>
                <div className="text-sm font-black text-amber-800">Different unit detected</div>
                <div className="text-xs text-amber-700 mt-1">
                  <strong>{name}</strong> already exists in your inventory as <strong>{unitWarning.existingUnit}(s)</strong> with {unitWarning.existingItem.quantity} in stock.
                  You are adding as <strong>{unitWarning.newUnit}(s)</strong>.
                </div>
              </div>
            </div>
            <div className="text-xs font-semibold text-amber-700">What would you like to do?</div>
            <div className="grid grid-cols-1 gap-2">
              <button onClick={()=>{ setUnit(unitWarning.existingUnit); setUnitWarning(null); }}
                className="w-full bg-emerald-500 text-white font-bold py-2.5 rounded-sm text-xs text-left px-3">
                ✅ Restock existing — change unit to <strong>{unitWarning.existingUnit}</strong> and add to current stock
              </button>
              <button onClick={()=>{ setConfirmed(true); setUnitWarning(null); doSave(); }}
                className="w-full bg-amber-500 text-white font-bold py-2.5 rounded-sm text-xs text-left px-3">
                ➕ Create new item — add <strong>{name} ({unitWarning.newUnit})</strong> as a separate inventory entry
              </button>
              <button onClick={()=>setUnitWarning(null)}
                className="w-full bg-slate-100 text-slate-600 font-bold py-2 rounded-sm text-xs">
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Qty + Stock Unit */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-black text-slate-400 uppercase tracking-wide mb-1.5 block">Quantity{editing?" (add)":""}{!editing&&existingItem&&!unitMismatch?" (adding to "+existingItem.quantity+")":""}</label>
            <input type="number" value={qty} onChange={e=>setQty(e.target.value)} placeholder="0" min="0" className="w-full bg-slate-100 rounded-sm px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/>
          </div>
          <div>
            <label className="text-xs font-black text-slate-400 uppercase tracking-wide mb-1.5 block">Stock Unit</label>
            <select value={unit} onChange={e=>onUnitChange(e.target.value)} className="w-full bg-slate-100 rounded-sm px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-300">
              {STOCK_UNITS.map(u=><option key={u}>{u}</option>)}
            </select>
          </div>
        </div>

        {/* Pricing */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-black text-slate-400 uppercase tracking-wide mb-1.5 block">Cost Price (₦)</label>
            <input type="number" value={cost} onChange={e=>setCost(e.target.value)} placeholder="0" className="w-full bg-slate-100 rounded-sm px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/>
          </div>
          <div>
            <label className="text-xs font-black text-slate-400 uppercase tracking-wide mb-1.5 block">{"Sell Price / "+unit+" (₦)"}</label>
            <input type="number" value={sell} onChange={e=>setSell(e.target.value)} placeholder="0" className="w-full bg-slate-100 rounded-sm px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/>
          </div>
        </div>
        {profit!==null&&(
          <div className={"text-sm font-bold rounded-sm px-4 py-2.5 "+(profit>=0?"bg-emerald-50 text-emerald-700":"bg-red-50 text-red-600")}>
            {profit>=0?"✅":"⚠️"} Profit per {unit}: {fmt(profit)} ({sell>0?((profit/Number(sell))*100).toFixed(1):0}% margin)
          </div>
        )}

        {/* Low stock threshold */}
        <div>
          <label className="text-xs font-black text-slate-400 uppercase tracking-wide mb-1.5 block">Low Stock Alert at ({unit}s)</label>
          <input type="number" value={thresh} onChange={e=>setThresh(e.target.value)} min="1" className="w-full bg-slate-100 rounded-sm px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/>
        </div>

        {/* ── Sub-unit section ── */}
        <div className="border border-slate-200 rounded-sm overflow-hidden">
          <button onClick={()=>setEnableSub(p=>!p)}
            className={"w-full flex items-center justify-between px-4 py-3 text-left transition-colors "+(enableSub?"bg-emerald-50":"bg-slate-50 hover:bg-slate-100")}>
            <div>
              <div className={"text-sm font-black "+(enableSub?"text-emerald-700":"text-slate-700")}>
                {enableSub?"✅":"○"} Also sell in smaller units
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                {enableSub?"Enabled — define sub-unit below":"e.g. sell per piece from a carton"}
              </div>
            </div>
            <span className={"text-xs font-bold px-2 py-1 rounded-sm "+(enableSub?"bg-emerald-500 text-white":"bg-slate-200 text-slate-500")}>{enableSub?"ON":"OFF"}</span>
          </button>

          {enableSub&&(
            <div className="p-4 space-y-4 border-t border-slate-200 bg-white">
              {/* Sub-unit name + ratio */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-black text-slate-400 uppercase tracking-wide mb-1.5 block">Sub-unit Name</label>
                  <select value={subName} onChange={e=>setSubName(e.target.value)} className="w-full bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300">
                    {STOCK_UNITS.filter(u=>u!==unit).map(u=><option key={u}>{u}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-black text-slate-400 uppercase tracking-wide mb-1.5 block">{"How many "+subName+"s = 1 "+unit+"?"}</label>
                  <input type="number" value={subRatio} onChange={e=>setSubRatio(Math.max(1,parseInt(e.target.value)||1))} min="1" placeholder="e.g. 24" className="w-full bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/>
                </div>
              </div>

              {/* Sub-unit sell price */}
              <div>
                <label className="text-xs font-black text-slate-400 uppercase tracking-wide mb-1.5 block">{"Selling Price per "+subName+" (₦)"}</label>
                <div className="flex gap-2">
                  <input type="number" value={subSell} onChange={e=>setSubSell(e.target.value)} placeholder={autoSubSell||"0"} className="flex-1 bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/>
                  {autoSubSell&&!subSell&&(
                    <button onClick={()=>setSubSell(String(autoSubSell))} className="text-xs font-bold bg-slate-200 text-slate-700 px-3 py-2 rounded-sm whitespace-nowrap hover:bg-slate-300 transition-colors">
                      Use ₦{autoSubSell}
                    </button>
                  )}
                </div>
                {subSell&&subRatio>0&&sell&&(
                  <div className="text-xs text-slate-400 mt-1.5">
                    {subRatio} {subName}s = {fmt(Number(subSell)*Number(subRatio))} vs {fmt(Number(sell))} per {unit}
                    {Number(subSell)*Number(subRatio) > Number(sell)
                      ? <span className="text-emerald-600 font-bold"> · +{fmt(Number(subSell)*Number(subRatio)-Number(sell))} bulk-break premium</span>
                      : <span className="text-slate-800 font-bold"> · selling below {unit} price</span>}
                  </div>
                )}
              </div>

              {/* Sub-unit profit */}
              {subProfit!==null&&(
                <div className={"text-sm font-bold rounded-sm px-3 py-2 "+(subProfit>=0?"bg-emerald-50 text-emerald-700":"bg-red-50 text-red-600")}>
                  {subProfit>=0?"✅":"⚠️"} Profit per {subName}: {fmt(subProfit)} ({subSell>0?((subProfit/Number(subSell))*100).toFixed(1):0}% margin)
                </div>
              )}

              {/* Summary box */}
              {unit&&subName&&subRatio>0&&(
                <div className="bg-slate-100 border border-blue-100 rounded-sm p-3 text-xs text-slate-800">
                  <span className="font-black">Stock tracking: </span>
                  Inventory deducts in <strong>{unit}s</strong>. Selling 1 {unit} deducts 1. Selling {subRatio} {subName}s also deducts 1 {unit}.
                </div>
              )}
            </div>
          )}
        </div>

        <button onClick={doSave} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-4 rounded-sm text-sm transition-colors">Save Item</button>
        <button onClick={()=>setModal(null)} className="w-full text-slate-400 text-sm font-semibold py-2">Cancel</button>
      </div>
    </div>
  );
  }
 function CustomersModal(){
 const [newName,setNN]=useState(""); const [newPhone,setNP]=useState("");
 return(
 <div className="p-6">
 <div className="text-lg font-black text-slate-800 mb-1">👥 Customer Records</div>
 <span className={`text-xs font-bold px-2 py-0.5 rounded-sm ${plan.badge} mb-4 inline-block`}>{plan.name} Feature</span>
 <div className="flex gap-2 mt-3 mb-4">
 <input value={newName} onChange={e=>setNN(e.target.value)} placeholder="Name" className="flex-1 bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none"/>
 <input value={newPhone} onChange={e=>setNP(e.target.value)} placeholder="Phone" className="flex-1 bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none"/>
 <button onClick={()=>{ if(!newName)return; setCustomers(p=>[...p,{id:uid(),name:newName,phone:newPhone,totalPurchases:0,debtAmount:0,lastSeen:Date.now()}]); setNN("");setNP("");showToast("✅ Customer added"); }} className="bg-emerald-500 text-white text-sm font-bold px-4 py-2.5 rounded-sm">Add</button>
 </div>
 <div className="space-y-2 max-h-64 overflow-y-auto">
 {customers.length===0?<div className="text-center py-8 text-slate-400 text-sm">No customers yet</div>:customers.map(c=>(
 <div key={c.id} className="bg-slate-50 border border-slate-200 rounded-sm px-4 py-3 flex items-center justify-between">
 <div><div className="text-sm font-bold text-slate-800">{c.name}</div><div className="text-xs text-slate-400">{c.phone} · {timeAgo(c.lastSeen)}</div></div>
 <div className="text-right"><div className="text-sm font-bold text-slate-700">{fmt(c.totalPurchases)}</div>{c.debtAmount>0&&features.debtTracking&&<div className="text-xs text-red-500">Owes {fmt(c.debtAmount)}</div>}</div>
 </div>
 ))}
 </div>
 <button onClick={()=>setModal(null)} className="w-full mt-4 text-slate-400 text-sm font-semibold py-2">Close</button>
 </div>
 );
 }

 function SuppliersModal(){
 return(
 <div className="p-6">
 <div className="text-lg font-black text-slate-800 mb-1">🚚 Supplier Management</div>
 <span className={`text-xs font-bold px-2 py-0.5 rounded-sm ${plan.badge} mb-4 inline-block`}>{plan.name} Feature</span>
 <div className="space-y-2 max-h-72 overflow-y-auto mt-3">
 {suppliers.length===0?<div className="text-center py-8 text-slate-400 text-sm">No suppliers yet</div>:suppliers.map(s=>(
 <div key={s.id} className="bg-slate-50 border border-slate-200 rounded-sm px-4 py-3">
 <div className="text-sm font-bold text-slate-800">{s.name}</div>
 <div className="text-xs text-slate-400">{s.contact} · {s.category}</div>
 {s.outstanding>0&&<div className="text-xs text-slate-800 font-semibold mt-1">Outstanding: {fmt(s.outstanding)}</div>}
 <div className="text-xs text-slate-400">Last delivery: {timeAgo(s.lastDelivery)}</div>
 </div>
 ))}
 </div>
 <button onClick={()=>setModal(null)} className="w-full mt-4 text-slate-400 text-sm font-semibold py-2">Close</button>
 </div>
 );
 }

 function StaffModal(){
 return(
 <div className="p-6">
 <div className="text-lg font-black text-slate-800 mb-1">🧑‍🤝‍🧑 Staff Accounts</div>
 <span className={`text-xs font-bold px-2 py-0.5 rounded-sm ${plan.badge} mb-4 inline-block`}>{plan.name} · {staff.length}/{plan.limits.staff===999?"∞":plan.limits.staff} slots</span>
 <div className="space-y-2 max-h-64 overflow-y-auto mt-3">
 {staff.map(s=>(
 <div key={s.id} className="bg-slate-50 border border-slate-200 rounded-sm px-4 py-3 flex items-center gap-3">
 <div className="w-9 h-9 rounded-sm bg-emerald-100 flex items-center justify-center text-lg">🧑</div>
 <div className="flex-1"><div className="text-sm font-bold text-slate-800">{s.name}</div><div className="text-xs text-slate-400">{s.role} · {s.phone}</div></div>
 <span className={`text-xs font-bold px-2 py-0.5 rounded-sm ${s.active?"bg-emerald-100 text-emerald-700":"bg-slate-200 text-slate-500"}`}>{s.active?"Active":"Inactive"}</span>
 </div>
 ))}
 </div>
 {staff.length<plan.limits.staff&&<button onClick={()=>{ setStaff(p=>[...p,{id:uid(),name:"New Staff",role:"Cashier",phone:"",active:true}]);showToast("✅ Staff added"); }} className="w-full mt-3 bg-emerald-500 text-white font-bold py-3 rounded-sm text-sm">+ Add Staff Member</button>}
 <button onClick={()=>setModal(null)} className="w-full mt-2 text-slate-400 text-sm font-semibold py-2">Close</button>
 </div>
 );
 }

 function ScanModal() {
   const [phase,setPh]      = useState("idle");
   const [imgData,setImgD]  = useState(null);
   const [imgPrev,setImgPv] = useState(null);
   const [items,setItems]   = useState([]);
   const [selected,setSel]  = useState({});
   const [error,setErr]     = useState("");
   const fileRef = useRef(null);

   const onFile = (e) => {
     const file = e.target.files[0]; if(!file) return;
     const reader = new FileReader();
     reader.onload = (ev) => { setImgD(ev.target.result.split(",")[1]); setImgPv(ev.target.result); setErr(""); };
     reader.readAsDataURL(file);
   };

   const runScan = async () => {
     if(!imgData){setErr("Upload an image first.");return;}
     setPh("scanning"); setErr("");
     try {
       const PROMPT = [
         "You are an inventory scanner for a Nigerian retail shop.",
         "Extract all products visible in this invoice, receipt, or delivery note image.",
         "For each product return: name, quantity (integer), unit (one of: piece/carton/bag/bottle/pack/kg/litre/dozen/crate/tin/sachet), costPrice (number in Naira, 0 if not visible), sellingPrice (number in Naira, use 20 percent above cost if not shown).",
         "Return ONLY a valid JSON array with no markdown fences and no extra text.",
         "Each element: {name,quantity,unit,costPrice,sellingPrice}"
       ].join(" ");
       const res = await fetch("https://api.anthropic.com/v1/messages",{
         method:"POST",
         headers:{"Content-Type":"application/json"},
         body: JSON.stringify({
           model:"claude-sonnet-4-20250514", max_tokens:1000,
           messages:[{role:"user",content:[
             {type:"image",source:{type:"base64",media_type:"image/jpeg",data:imgData}},
             {type:"text",text:PROMPT}
           ]}]
         })
       });
       const d = await res.json();
       const raw = (d.content||[]).find(b=>b.type==="text")?.text||"[]";
       const parsed = JSON.parse(raw.replace(/```json|```/g,"").trim());
       const withId = parsed.map((p,i)=>({...p,id:"sc"+i,emoji:emojiFor(p.name),lowStockThreshold:5,sellingPrice:p.sellingPrice||Math.ceil((p.costPrice||0)*1.2)}));
       setItems(withId);
       const s={}; withId.forEach(p=>s[p.id]=true); setSel(s);
       setPh("review");
     } catch(e){ setErr("Could not read image. Try a clearer photo."); setPh("idle"); }
   };

   const doImport = () => {
     const toAdd=items.filter(p=>selected[p.id]);
     if(!toAdd.length){setErr("Select at least one item.");return;}
     toAdd.forEach(p=>{
       setInventory(prev=>{
         const ex=prev.find(i=>i.name.toLowerCase()===p.name.toLowerCase());
         if(ex) return prev.map(i=>i.id===ex.id?{...i,quantity:i.quantity+p.quantity}:i);
         return [...prev,{id:uid(),name:p.name,quantity:p.quantity,unit:p.unit,costPrice:p.costPrice,sellingPrice:p.sellingPrice,lowStockThreshold:5,emoji:p.emoji}];
       });
     });
     showToast(toAdd.length+" item(s) added from scan");
     setModal(null);
   };

   return (
     <div className="p-6 max-h-[85vh] overflow-y-auto">
       <div className="flex items-center gap-3 mb-5">
         <div className="w-10 h-10 rounded-sm bg-slate-100 flex items-center justify-center text-xl">📷</div>
         <div><div className="text-base font-black text-slate-800">Scan Invoice / Receipt</div><div className="text-xs text-slate-400">AI reads your document and extracts items</div></div>
       </div>
       {phase==="idle"&&(
         <div className="space-y-4">
           <div onClick={()=>fileRef.current?.click()} className="border-2 border-dashed border-slate-300 rounded-sm p-8 text-center cursor-pointer hover:border-blue-400 hover:bg-slate-100 transition-all">
             {imgPrev?<img src={imgPrev} alt="Preview" className="max-h-48 mx-auto rounded-sm object-contain"/>:(
               <div className="space-y-2"><div className="text-4xl">📄</div><div className="text-sm font-bold text-slate-600">Tap to upload image</div><div className="text-xs text-slate-400">Invoice, receipt, delivery note</div></div>
             )}
           </div>
           <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile}/>
           {imgPrev&&<button onClick={()=>{setImgD(null);setImgPv(null);}} className="w-full text-xs text-slate-400 py-1">Remove image</button>}
           {error&&<div className="text-sm text-red-500 bg-red-50 rounded-sm px-3 py-2">{error}</div>}
           <button onClick={runScan} disabled={!imgData} className={"w-full font-black py-4 rounded-sm text-sm "+(imgData?"bg-slate-800 hover:bg-slate-900 text-white":"bg-slate-100 text-slate-400 cursor-not-allowed")}>Scan & Extract Items</button>
           <button onClick={()=>setModal(null)} className="w-full text-slate-400 text-sm font-semibold py-2">Cancel</button>
         </div>
       )}
       {phase==="scanning"&&(
         <div className="text-center py-12 space-y-4">
           <div className="text-5xl">🔍</div>
           <div className="text-sm font-bold text-slate-700">Reading your document...</div>
           <div className="text-xs text-slate-400">AI is extracting products, quantities and prices</div>
         </div>
       )}
       {phase==="review"&&(
         <div className="space-y-4">
           <div className="flex items-center justify-between">
             <div className="text-sm font-black text-slate-800">{items.length} items found</div>
             <div className="flex gap-2">
               <button onClick={()=>{const s={};items.forEach(p=>s[p.id]=true);setSel(s);}} className="text-xs font-bold text-emerald-600">All</button>
               <button onClick={()=>setSel({})} className="text-xs font-bold text-slate-400">None</button>
             </div>
           </div>
           {imgPrev&&<img src={imgPrev} alt="Scanned" className="w-full max-h-32 object-contain rounded-sm border border-slate-200"/>}
           <div className="space-y-2 max-h-60 overflow-y-auto">
             {items.map(p=>(
               <div key={p.id} onClick={()=>setSel(s=>({...s,[p.id]:!s[p.id]}))} className={"flex items-center gap-3 p-3 border-2 rounded-sm cursor-pointer transition-all "+(selected[p.id]?"border-emerald-500 bg-emerald-50":"border-slate-200 bg-white")}>
                 <div className={"w-5 h-5 rounded-sm border-2 flex items-center justify-center flex-shrink-0 "+(selected[p.id]?"bg-emerald-500 border-emerald-500":"border-slate-300")}>
                   {selected[p.id]&&<span className="text-white text-xs font-black">✓</span>}
                 </div>
                 <div className="text-xl">{p.emoji}</div>
                 <div className="flex-1 min-w-0">
                   <div className="text-sm font-bold text-slate-800 truncate">{p.name}</div>
                   <div className="text-xs text-slate-400">{p.quantity} {p.unit}(s) · Cost: {fmt(p.costPrice)} · Sell: {fmt(p.sellingPrice)}</div>
                 </div>
               </div>
             ))}
           </div>
           {error&&<div className="text-sm text-red-500 bg-red-50 rounded-sm px-3 py-2">{error}</div>}
           <button onClick={doImport} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-4 rounded-sm text-sm">Import {Object.values(selected).filter(Boolean).length} Selected Items</button>
           <button onClick={()=>{setPh("idle");setItems([]);setSel({});}} className="w-full text-slate-400 text-sm font-semibold py-2">Scan Again</button>
         </div>
       )}
     </div>
   );
 }

 function VoiceModal() {
   const [phase,setPh]     = useState("idle");
   const [transcript,setTr]= useState("");
   const [interim,setInt]  = useState("");
   const [items,setItems]  = useState([]);
   const [selected,setSel] = useState({});
   const [error,setErr]    = useState("");
   const recRef = useRef(null);

   const startListening = () => {
     const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
     if(!SR){setErr("Speech recognition not supported. Use Chrome.");return;}
     setErr(""); setTr(""); setInt(""); setPh("listening");
     const rec = new SR(); rec.continuous=true; rec.interimResults=true; rec.lang="en-NG";
     rec.onresult=(e)=>{ let fin="",inter=""; for(let i=e.resultIndex;i<e.results.length;i++){ if(e.results[i].isFinal) fin+=e.results[i][0].transcript+" "; else inter+=e.results[i][0].transcript; } setTr(p=>p+fin); setInt(inter); };
     rec.onerror=(e)=>{setErr("Mic error: "+e.error);setPh("idle");};
     rec.onend=()=>setInt("");
     recRef.current=rec; rec.start();
   };

   const stopAndProcess = async () => {
     recRef.current?.stop(); setInt("");
     const full=transcript.trim();
     if(!full){setErr("Nothing recorded. Try again.");setPh("idle");return;}
     setPh("processing");
     try {
       const PROMPT = [
         "You are an inventory assistant for a Nigerian retail shop.",
         "The merchant spoke the following text to add stock items.",
         "Extract each product mentioned with its quantity, unit, and prices.",
         "Fix any speech recognition errors and understand Nigerian trade English (sachet water, pure water, tin tomato, etc).",
         "If cost or selling prices are not mentioned use 0.",
         "Return ONLY a valid JSON array, no markdown, no extra text.",
         "Each element: {name,quantity,unit,costPrice,sellingPrice}.",
         "Speech transcript:", JSON.stringify(full)
       ].join(" ");
       const res = await fetch("https://api.anthropic.com/v1/messages",{
         method:"POST",
         headers:{"Content-Type":"application/json"},
         body: JSON.stringify({
           model:"claude-sonnet-4-20250514", max_tokens:1000,
           messages:[{role:"user",content:PROMPT}]
         })
       });
       const d = await res.json();
       const raw=(d.content||[]).find(b=>b.type==="text")?.text||"[]";
       const parsed=JSON.parse(raw.replace(/```json|```/g,"").trim());
       const withId=parsed.map((p,i)=>({...p,id:"vc"+i,emoji:emojiFor(p.name),lowStockThreshold:5,sellingPrice:p.sellingPrice||Math.ceil((p.costPrice||0)*1.2)}));
       setItems(withId);
       const s={}; withId.forEach(p=>s[p.id]=true); setSel(s);
       setPh("review");
     } catch(e){setErr("Could not process. Try again.");setPh("idle");}
   };

   const doImport = () => {
     const toAdd=items.filter(p=>selected[p.id]);
     if(!toAdd.length){setErr("Select at least one item.");return;}
     toAdd.forEach(p=>{
       setInventory(prev=>{
         const ex=prev.find(i=>i.name.toLowerCase()===p.name.toLowerCase());
         if(ex) return prev.map(i=>i.id===ex.id?{...i,quantity:i.quantity+p.quantity}:i);
         return [...prev,{id:uid(),name:p.name,quantity:p.quantity,unit:p.unit,costPrice:p.costPrice,sellingPrice:p.sellingPrice,lowStockThreshold:5,emoji:p.emoji}];
       });
     });
     showToast(toAdd.length+" item(s) added by voice");
     setModal(null);
   };

   return (
     <div className="p-6 max-h-[85vh] overflow-y-auto">
       <div className="flex items-center gap-3 mb-5">
         <div className="w-10 h-10 rounded-sm bg-slate-100 flex items-center justify-center text-xl">🎙️</div>
         <div><div className="text-base font-black text-slate-800">Voice Add</div><div className="text-xs text-slate-400">Speak your inventory — AI understands Nigerian English</div></div>
       </div>
       {phase==="idle"&&(
         <div className="space-y-4">
           <div className="bg-slate-50 border border-slate-200 rounded-sm p-4">
             <div className="text-xs font-black text-slate-400 uppercase tracking-wide mb-2">Example phrases</div>
             {['10 cartons of Indomie, cost 4200, sell 5000','20 bags garri and 5 crates of Coke','12 tins of Peak Milk at 750, sell 850'].map(ex=>(
               <div key={ex} className="text-xs text-slate-500 py-1 border-b border-slate-100 last:border-0 italic">"{ex}"</div>
             ))}
           </div>
           {transcript&&<div className="bg-slate-50 rounded-sm p-3 text-sm text-slate-700 border border-slate-200"><div className="text-xs font-bold text-slate-400 mb-1">Last recording:</div>{transcript}</div>}
           {error&&<div className="text-sm text-red-500 bg-red-50 rounded-sm px-3 py-2">{error}</div>}
           <button onClick={startListening} className="w-full bg-slate-800 hover:bg-slate-900 text-white font-black py-5 rounded-sm text-sm flex items-center justify-center gap-3"><span className="text-2xl">🎙️</span> Start Speaking</button>
           <button onClick={()=>setModal(null)} className="w-full text-slate-400 text-sm font-semibold py-2">Cancel</button>
         </div>
       )}
       {phase==="listening"&&(
         <div className="space-y-4">
           <div className="text-center py-6">
             <div className="w-20 h-20 rounded-sm bg-rose-100 flex items-center justify-center text-4xl mx-auto mb-4">🎙️</div>
             <div className="text-sm font-black text-slate-800">Listening...</div>
             <div className="text-xs text-slate-400 mt-1">Speak clearly in English or Pidgin</div>
           </div>
           <div className="bg-slate-50 border border-slate-200 rounded-sm p-4 min-h-16 text-sm text-slate-700">
             {transcript}<span className="text-slate-400 italic">{interim}</span>
             {!transcript&&!interim&&<span className="text-slate-300 italic">Waiting for speech...</span>}
           </div>
           <button onClick={stopAndProcess} className="w-full bg-slate-800 text-white font-black py-4 rounded-sm text-sm">Stop & Process</button>
         </div>
       )}
       {phase==="processing"&&(
         <div className="text-center py-12 space-y-4">
           <div className="text-5xl">🧠</div>
           <div className="text-sm font-bold text-slate-700">Processing your speech...</div>
           <div className="bg-slate-50 rounded-sm p-3 text-xs text-slate-500 border border-slate-200 italic">"{transcript}"</div>
         </div>
       )}
       {phase==="review"&&(
         <div className="space-y-4">
           <div className="bg-slate-50 rounded-sm p-3 text-xs text-slate-500 border border-slate-200 italic mb-1">"{transcript}"</div>
           <div className="flex items-center justify-between">
             <div className="text-sm font-black text-slate-800">{items.length} items extracted</div>
             <div className="flex gap-2">
               <button onClick={()=>{const s={};items.forEach(p=>s[p.id]=true);setSel(s);}} className="text-xs font-bold text-emerald-600">All</button>
               <button onClick={()=>setSel({})} className="text-xs font-bold text-slate-400">None</button>
             </div>
           </div>
           <div className="space-y-2 max-h-60 overflow-y-auto">
             {items.map(p=>(
               <div key={p.id} onClick={()=>setSel(s=>({...s,[p.id]:!s[p.id]}))} className={"flex items-center gap-3 p-3 border-2 rounded-sm cursor-pointer transition-all "+(selected[p.id]?"border-emerald-500 bg-emerald-50":"border-slate-200 bg-white")}>
                 <div className={"w-5 h-5 rounded-sm border-2 flex items-center justify-center flex-shrink-0 "+(selected[p.id]?"bg-emerald-500 border-emerald-500":"border-slate-300")}>
                   {selected[p.id]&&<span className="text-white text-xs font-black">✓</span>}
                 </div>
                 <div className="text-xl">{p.emoji}</div>
                 <div className="flex-1 min-w-0">
                   <div className="text-sm font-bold text-slate-800 truncate">{p.name}</div>
                   <div className="text-xs text-slate-400">{p.quantity} {p.unit}(s) · Cost: {fmt(p.costPrice)} · Sell: {fmt(p.sellingPrice)}</div>
                 </div>
               </div>
             ))}
           </div>
           {error&&<div className="text-sm text-red-500 bg-red-50 rounded-sm px-3 py-2">{error}</div>}
           <button onClick={doImport} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-4 rounded-sm text-sm">Import {Object.values(selected).filter(Boolean).length} Selected Items</button>
           <button onClick={()=>{setPh("idle");setItems([]);setTr("");}} className="w-full text-slate-400 text-sm font-semibold py-2">Try Again</button>
         </div>
       )}
     </div>
   );
 }

 function SmartTextModal() {
   const [phase,setPh]     = useState("idle");
   const [rawText,setRaw]  = useState("");
   const [groups,setGroups]= useState([]);
   const [selected,setSel] = useState({});
   const [error,setErr]    = useState("");

   const processText = async () => {
     if(!rawText.trim()){setErr("Paste some text first.");return;}
     setPh("processing"); setErr("");
     try {
       const PROMPT = [
         "You are an inventory assistant for a Nigerian retail shop.",
         "Parse the following invoice or stock list text and extract all products.",
         "Group them by category (e.g. Beverages, Grains and Staples, Household, Personal Care, Dairy, Noodles and Pasta, Oils and Fats, Condiments, Snacks) and subcategory.",
         "For each item extract: name, quantity, unit, costPrice (Naira, 0 if unknown), sellingPrice (20 percent above cost if unknown).",
         "Return ONLY a valid JSON array, no markdown fences, no extra text.",
         "Format: array of {category,subcategory,items} where items is array of {name,quantity,unit,costPrice,sellingPrice}.",
         "Text to parse:", JSON.stringify(rawText)
       ].join(" ");
       const res = await fetch("https://api.anthropic.com/v1/messages",{
         method:"POST",
         headers:{"Content-Type":"application/json"},
         body: JSON.stringify({
           model:"claude-sonnet-4-20250514", max_tokens:2000,
           messages:[{role:"user",content:PROMPT}]
         })
       });
       const d = await res.json();
       const raw=(d.content||[]).find(b=>b.type==="text")?.text||"[]";
       const parsed=JSON.parse(raw.replace(/```json|```/g,"").trim());
       const withIds=parsed.map((g,gi)=>({...g,id:"g"+gi,items:g.items.map((p,pi)=>({...p,id:"g"+gi+"p"+pi,emoji:emojiFor(p.name),lowStockThreshold:5,sellingPrice:p.sellingPrice||Math.ceil((p.costPrice||0)*1.2)}))}));
       setGroups(withIds);
       const s={}; withIds.forEach(g=>g.items.forEach(p=>s[p.id]=true)); setSel(s);
       setPh("review");
     } catch(e){setErr("Could not parse. Check your text and try again.");setPh("idle");}
   };

   const totalSel = Object.values(selected).filter(Boolean).length;

   const doImport = () => {
     if(!totalSel){setErr("Select at least one item.");return;}
     let count=0;
     groups.forEach(g=>g.items.filter(p=>selected[p.id]).forEach(p=>{
       setInventory(prev=>{
         const ex=prev.find(i=>i.name.toLowerCase()===p.name.toLowerCase());
         if(ex) return prev.map(i=>i.id===ex.id?{...i,quantity:i.quantity+p.quantity}:i);
         return [...prev,{id:uid(),name:p.name,quantity:p.quantity,unit:p.unit,costPrice:p.costPrice,sellingPrice:p.sellingPrice,lowStockThreshold:5,emoji:p.emoji}];
       });
       count++;
     }));
     showToast(count+" item(s) bulk imported");
     setModal(null);
   };

   const toggleGroup=(g)=>{
     const allOn=g.items.every(p=>selected[p.id]);
     setSel(s=>{const n={...s};g.items.forEach(p=>n[p.id]=!allOn);return n;});
   };

   return (
     <div className="p-6 max-h-[85vh] overflow-y-auto">
       <div className="flex items-center gap-3 mb-5">
         <div className="w-10 h-10 rounded-sm bg-slate-100 flex items-center justify-center text-xl">📋</div>
         <div><div className="text-base font-black text-slate-800">Smart Text Import</div><div className="text-xs text-slate-400">Paste any invoice — AI groups by category</div></div>
       </div>
       {phase==="idle"&&(
         <div className="space-y-4">
           <div>
             <label className="text-xs font-black text-slate-400 uppercase tracking-wide mb-2 block">Paste your invoice or stock list</label>
             <textarea value={rawText} onChange={e=>setRaw(e.target.value)} rows={9}
               placeholder={"Indomie noodles x10 cartons @4200\nPeak milk 12 tins 750 each\nCoke 24 bottles 150\nGarri 5kg bags x20 cost 2500"}
               className="w-full bg-slate-100 rounded-sm px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-violet-300 resize-none"/>
             <div className="text-xs text-slate-400 mt-1">{rawText.length} characters</div>
           </div>
           {error&&<div className="text-sm text-red-500 bg-red-50 rounded-sm px-3 py-2">{error}</div>}
           <button onClick={processText} disabled={!rawText.trim()} className={"w-full font-black py-4 rounded-sm text-sm "+(rawText.trim()?"bg-slate-800 hover:bg-slate-900 text-white":"bg-slate-100 text-slate-400 cursor-not-allowed")}>Parse & Group Items</button>
           <button onClick={()=>setModal(null)} className="w-full text-slate-400 text-sm font-semibold py-2">Cancel</button>
         </div>
       )}
       {phase==="processing"&&(
         <div className="text-center py-12 space-y-4">
           <div className="text-5xl">✨</div>
           <div className="text-sm font-bold text-slate-700">Parsing your invoice...</div>
           <div className="text-xs text-slate-400">Grouping by category and subcategory</div>
         </div>
       )}
       {phase==="review"&&(
         <div className="space-y-4">
           <div className="flex items-center justify-between">
             <div className="text-sm font-black text-slate-800">{groups.reduce((a,g)=>a+g.items.length,0)} items in {groups.length} categories</div>
             <div className="flex gap-2">
               <button onClick={()=>{const s={};groups.forEach(g=>g.items.forEach(p=>s[p.id]=true));setSel(s);}} className="text-xs font-bold text-emerald-600">All</button>
               <button onClick={()=>setSel({})} className="text-xs font-bold text-slate-400">None</button>
             </div>
           </div>
           <div className="space-y-3 max-h-[45vh] overflow-y-auto">
             {groups.map(g=>(
               <div key={g.id} className="border border-slate-200 rounded-sm overflow-hidden">
                 <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-b border-slate-200">
                   <div><div className="text-xs font-black text-slate-700 uppercase tracking-wide">{g.category}</div>{g.subcategory&&<div className="text-xs text-slate-400">{g.subcategory}</div>}</div>
                   <button onClick={()=>toggleGroup(g)} className={"text-xs font-bold px-2.5 py-1 rounded-sm transition-all "+(g.items.every(p=>selected[p.id])?"bg-emerald-500 text-white":"bg-slate-200 text-slate-600")}>
                     {g.items.every(p=>selected[p.id])?"✓ All":"Select all"}
                   </button>
                 </div>
                 {g.items.map(p=>(
                   <div key={p.id} onClick={()=>setSel(s=>({...s,[p.id]:!s[p.id]}))} className={"flex items-center gap-3 px-4 py-2.5 border-b border-slate-100 last:border-0 cursor-pointer "+(selected[p.id]?"bg-emerald-50":"bg-white hover:bg-slate-50")}>
                     <div className={"w-4 h-4 rounded-sm border-2 flex items-center justify-center flex-shrink-0 "+(selected[p.id]?"bg-emerald-500 border-emerald-500":"border-slate-300")}>
                       {selected[p.id]&&<span className="text-white font-black" style={{fontSize:"9px"}}>✓</span>}
                     </div>
                     <span className="text-base">{p.emoji}</span>
                     <div className="flex-1 min-w-0">
                       <div className="text-sm font-semibold text-slate-800 truncate">{p.name}</div>
                       <div className="text-xs text-slate-400">{p.quantity} {p.unit}(s) · Cost {fmt(p.costPrice)} · Sell {fmt(p.sellingPrice)}</div>
                     </div>
                   </div>
                 ))}
               </div>
             ))}
           </div>
           {error&&<div className="text-sm text-red-500 bg-red-50 rounded-sm px-3 py-2">{error}</div>}
           <button onClick={doImport} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-4 rounded-sm text-sm">Import {totalSel} Selected Items</button>
           <button onClick={()=>{setPh("idle");setGroups([]);}} className="w-full text-slate-400 text-sm font-semibold py-2">Edit Text & Retry</button>
         </div>
       )}
     </div>
   );
 }


 const renderModal = () => {
 if(!modal) return null;
 let content=null;
 if(modal.type==="scan") content=<ScanModal/>;
 else if(modal.type==="voice") content=<VoiceModal/>;
 else if(modal.type==="smarttext") content=<SmartTextModal/>;
 else if(modal.type==="addstock") content=<AddStockModal editing={modal.editing}/>;
 else if(modal.type==="customers") content=<CustomersModal/>;
 else if(modal.type==="suppliers") content=<SuppliersModal/>;
 else if(modal.type==="staff") content=<StaffModal/>;
 else if(modal.type==="fuel") content=(
 <div className="p-6">
 <div className="text-lg font-black text-slate-800 mb-4">⛽ Today's Overhead</div>
 <input type="number" defaultValue={fuelCost} id="fuel-inp" placeholder="0" className="w-full bg-slate-100 rounded-sm px-4 py-3 text-sm outline-none mb-4"/>
 <button onClick={()=>{ setFuelCost(Number(document.getElementById("fuel-inp").value)||0);setModal(null);showToast("✅ Overhead updated"); }} className="w-full bg-emerald-500 text-white font-bold py-3.5 rounded-sm text-sm">Save</button>
 <button onClick={()=>setModal(null)} className="w-full text-slate-400 text-sm font-semibold py-2 mt-1">Cancel</button>
 </div>
 );
 else if(modal.type==="deleteItem") content=(
 <div className="p-6">
 <div className="text-lg font-black text-slate-800 mb-2">🗑️ Delete Item</div>
 <div className="text-sm text-slate-500 mb-5">Delete <strong>{modal.item?.name}</strong>? This cannot be undone.</div>
 <button onClick={()=>{ setInventory(p=>p.filter(i=>i.id!==modal.item.id));setModal(null);showToast("🗑️ Deleted"); }} className="w-full bg-red-500 text-white font-bold py-3.5 rounded-sm text-sm mb-2">Delete</button>
 <button onClick={()=>setModal(null)} className="w-full text-slate-400 text-sm font-semibold py-2">Cancel</button>
 </div>
 );
 else if(modal.type==="prioritySupport") content=(
 <div className="p-6 space-y-4">
   <div className="flex items-center justify-between mb-1">
     <div className="text-lg font-black text-slate-800">🎧 Priority Support</div>
     <button onClick={()=>setModal(null)} className="text-slate-400 hover:text-slate-600 text-xl">✕</button>
   </div>
   <div className={`text-xs font-bold px-2 py-0.5 rounded-sm inline-block ${plan.badge}`}>{plan.name} Plan</div>
   <div className="bg-emerald-50 border border-emerald-200 rounded-sm p-4 space-y-2">
     <div className="text-sm font-black text-emerald-800">Your dedicated support channels</div>
     <div className="flex items-center gap-3 text-sm text-emerald-700"><span>📧</span><span>support@swiftstock.app</span></div>
     <div className="flex items-center gap-3 text-sm text-emerald-700"><span>💬</span><span>WhatsApp: +234 800 SWIFT 01</span></div>
     <div className="flex items-center gap-3 text-sm text-emerald-700"><span>⏱️</span><span>Response within {subscription.plan==="enterprise"?"1 hour":"4 hours"}</span></div>
   </div>
   {(()=>{
     const [subject,setSubject]=useState("");
     const [msg,setMsg]=useState("");
     const submit=()=>{
       if(!subject.trim()||!msg.trim()){showToast("Fill in subject and message");return;}
       const ticket={id:uid(),subject:subject.trim(),message:msg.trim(),status:"open",createdAt:Date.now(),plan:plan.name};
       setSupportTickets(p=>[ticket,...p]);
       setSubject("");setMsg("");
       showToast("✅ Ticket submitted — we'll respond shortly");
     };
     return (
       <div className="space-y-3">
         <div className="text-sm font-black text-slate-700">Submit a support ticket</div>
         <input value={subject} onChange={e=>setSubject(e.target.value)} placeholder="Subject" className="w-full bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/>
         <textarea value={msg} onChange={e=>setMsg(e.target.value)} placeholder="Describe your issue…" rows={4} className="w-full bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300 resize-none"/>
         <button onClick={submit} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-3 rounded-sm text-sm transition-colors">Submit Ticket</button>
       </div>
     );
   })()}
   {supportTickets.length>0&&(
     <div className="space-y-2">
       <div className="text-sm font-black text-slate-700">Your tickets</div>
       {supportTickets.slice(0,5).map(t=>(
         <div key={t.id} className="bg-slate-50 border border-slate-200 rounded-sm px-3 py-2.5 flex items-start justify-between gap-3">
           <div className="flex-1 min-w-0">
             <div className="text-sm font-semibold text-slate-800 truncate">{t.subject}</div>
             <div className="text-xs text-slate-400 mt-0.5">{timeAgo(t.createdAt)}</div>
           </div>
           <span className={`text-xs font-bold px-2 py-0.5 rounded-sm flex-shrink-0 ${t.status==="open"?"bg-amber-100 text-amber-700":"bg-emerald-100 text-emerald-700"}`}>{t.status}</span>
         </div>
       ))}
     </div>
   )}
 </div>
 );
 else if(modal.type==="multiBranch") content=(
 <div className="p-6 space-y-4">
   <div className="flex items-center justify-between mb-1">
     <div className="text-lg font-black text-slate-800">🏪 Multi-Branch</div>
     <button onClick={()=>setModal(null)} className="text-slate-400 hover:text-slate-600 text-xl">✕</button>
   </div>
   <div className={`text-xs font-bold px-2 py-0.5 rounded-sm inline-block ${plan.badge}`}>{plan.name} Plan · {branches.length}/{plan.limits.branches===999?"∞":plan.limits.branches} branches</div>
   {(()=>{
     const [bName,setBName]=useState("");
     const [bAddr,setBAddr]=useState("");
     const addBranch=()=>{
       if(!bName.trim()){showToast("Enter branch name");return;}
       if(branches.length>=plan.limits.branches){showToast("Branch limit reached for this plan");return;}
       setBranches(p=>[...p,{id:uid(),name:bName.trim(),address:bAddr.trim(),createdAt:Date.now(),active:true}]);
       setBName("");setBAddr("");
       showToast("✅ Branch added");
     };
     return (
       <div className="space-y-3">
         <div className="text-sm font-black text-slate-700">Add branch</div>
         <input value={bName} onChange={e=>setBName(e.target.value)} placeholder="Branch name (e.g. Ikeja Outlet)" className="w-full bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/>
         <input value={bAddr} onChange={e=>setBAddr(e.target.value)} placeholder="Address (optional)" className="w-full bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/>
         <button onClick={addBranch} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-3 rounded-sm text-sm transition-colors">+ Add Branch</button>
       </div>
     );
   })()}
   <div className="space-y-2">
     <div className="text-sm font-black text-slate-700">Your branches</div>
     <div className="bg-slate-50 border border-slate-200 rounded-sm px-3 py-2.5 flex items-center justify-between">
       <div>
         <div className="text-sm font-bold text-slate-800">{user?.bizName||"Main Store"} <span className="text-xs bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-sm font-bold ml-1">HQ</span></div>
         <div className="text-xs text-slate-400">{user?.address||"Primary location"}</div>
       </div>
       <span className="text-xs font-semibold text-emerald-600">Active</span>
     </div>
     {branches.length===0&&<div className="text-sm text-slate-400 text-center py-4">No extra branches yet</div>}
     {branches.map(b=>(
       <div key={b.id} className="bg-slate-50 border border-slate-200 rounded-sm px-3 py-2.5 flex items-center justify-between gap-3">
         <div className="flex-1 min-w-0">
           <div className="text-sm font-bold text-slate-800 truncate">{b.name}</div>
           {b.address&&<div className="text-xs text-slate-400">{b.address}</div>}
           <div className="text-xs text-slate-400">{timeAgo(b.createdAt)}</div>
         </div>
         <div className="flex items-center gap-2">
           <button onClick={()=>{setBranches(p=>p.map(x=>x.id===b.id?{...x,active:!x.active}:x));}} className={`text-xs font-bold px-2 py-1 rounded-sm ${b.active?"bg-emerald-100 text-emerald-700":"bg-slate-100 text-slate-500"}`}>{b.active?"Active":"Inactive"}</button>
           <button onClick={()=>{setBranches(p=>p.filter(x=>x.id!==b.id));showToast("Branch removed");}} className="w-7 h-7 rounded-sm bg-red-50 text-red-400 flex items-center justify-center text-xs hover:bg-red-100">✕</button>
         </div>
       </div>
     ))}
   </div>
 </div>
 );
 else if(modal.type==="apiAccess") content=(
 <div className="p-6 space-y-4">
   <div className="flex items-center justify-between mb-1">
     <div className="text-lg font-black text-slate-800">🔌 API Access</div>
     <button onClick={()=>setModal(null)} className="text-slate-400 hover:text-slate-600 text-xl">✕</button>
   </div>
   <div className={`text-xs font-bold px-2 py-0.5 rounded-sm inline-block ${plan.badge}`}>{plan.name} Plan</div>
   <div className="space-y-2">
     <div className="text-sm font-black text-slate-700">Your API Key</div>
     {apiKey?(
       <div className="space-y-2">
         <div className="bg-slate-100 rounded-sm px-3 py-2.5 flex items-center gap-2">
           <code className="flex-1 text-xs text-slate-700 font-mono truncate">{apiKey}</code>
           <button onClick={()=>{navigator.clipboard?.writeText(apiKey);showToast("Copied!");}} className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex-shrink-0">Copy</button>
         </div>
         <button onClick={()=>{const k="sk_live_"+uid()+uid();setApiKey(k);showToast("🔑 New key generated — update your integrations");}} className="text-xs font-semibold text-red-500 hover:text-red-600">Regenerate key (invalidates old key)</button>
       </div>
     ):(
       <button onClick={()=>{const k="sk_live_"+uid()+uid();setApiKey(k);showToast("🔑 API key generated!");}} className="w-full bg-slate-800 hover:bg-slate-900 text-white font-black py-3 rounded-sm text-sm transition-colors">Generate API Key</button>
     )}
   </div>
   <div className="space-y-2">
     <div className="text-sm font-black text-slate-700">Available endpoints</div>
     {[
       {method:"GET",path:"/api/v1/inventory",desc:"List all inventory items"},
       {method:"GET",path:"/api/v1/sales",desc:"Fetch sales history"},
       {method:"POST",path:"/api/v1/sales",desc:"Record a new sale"},
       {method:"GET",path:"/api/v1/customers",desc:"List customers"},
       {method:"GET",path:"/api/v1/reports/pnl",desc:"P&L summary"},
     ].map(ep=>(
       <div key={ep.path} className="bg-slate-50 border border-slate-200 rounded-sm px-3 py-2.5 flex items-center gap-3">
         <span className={`text-xs font-black px-2 py-0.5 rounded-sm flex-shrink-0 ${ep.method==="GET"?"bg-blue-100 text-blue-700":"bg-emerald-100 text-emerald-700"}`}>{ep.method}</span>
         <code className="text-xs text-slate-700 font-mono flex-1 truncate">{ep.path}</code>
         <span className="text-xs text-slate-400 hidden md:block">{ep.desc}</span>
       </div>
     ))}
   </div>
   <div className="bg-slate-50 border border-slate-200 rounded-sm px-3 py-2.5 text-xs text-slate-500 space-y-1">
     <div className="font-bold text-slate-700">Authentication</div>
     <code className="block text-xs font-mono">Authorization: Bearer YOUR_API_KEY</code>
     <div className="text-slate-400">Base URL: https://api.swiftstock.app</div>
   </div>
 </div>
 );
 else if(modal.type==="accountManager") content=(
 <div className="p-6 space-y-4">
   <div className="flex items-center justify-between mb-1">
     <div className="text-lg font-black text-slate-800">🤝 Account Manager</div>
     <button onClick={()=>setModal(null)} className="text-slate-400 hover:text-slate-600 text-xl">✕</button>
   </div>
   <div className={`text-xs font-bold px-2 py-0.5 rounded-sm inline-block ${plan.badge}`}>{plan.name} Plan</div>
   <div className="bg-white border border-slate-200 rounded-sm overflow-hidden">
     <div className="p-4 flex items-center gap-4 border-b border-slate-100">
       <div className="w-14 h-14 rounded-sm bg-violet-100 flex items-center justify-center text-3xl flex-shrink-0">👩🏾‍💼</div>
       <div>
         <div className="text-base font-black text-slate-800">Fatima Al-Hassan</div>
         <div className="text-xs text-slate-400">Senior Account Manager</div>
         <div className="text-xs font-semibold text-violet-600 mt-0.5">SwiftStock Enterprise</div>
       </div>
     </div>
     {[
       {icon:"📧",label:"Email",value:"fatima@swiftstock.app"},
       {icon:"📱",label:"Direct line",value:"+234 802 000 1001"},
       {icon:"💬",label:"WhatsApp",value:"+234 802 000 1001"},
       {icon:"⏰",label:"Working hours",value:"Mon–Fri, 8am–6pm WAT"},
       {icon:"⚡",label:"Response SLA",value:"Within 1 hour"},
     ].map(row=>(
       <div key={row.label} className="flex items-center gap-4 px-4 py-3 border-b border-slate-50 last:border-0">
         <span className="text-base w-6 text-center flex-shrink-0">{row.icon}</span>
         <div className="flex-1 min-w-0">
           <div className="text-xs text-slate-400">{row.label}</div>
           <div className="text-sm font-semibold text-slate-800">{row.value}</div>
         </div>
       </div>
     ))}
   </div>
   <div className="space-y-2">
     <div className="text-sm font-black text-slate-700">Send a message</div>
     {(()=>{
       const [amMsg,setAmMsg]=useState("");
       return (
         <div className="space-y-2">
           <textarea value={amMsg} onChange={e=>setAmMsg(e.target.value)} placeholder="Hi Fatima, I need help with…" rows={3} className="w-full bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-300 resize-none"/>
           <button onClick={()=>{if(!amMsg.trim()){showToast("Write a message first");return;} setAmMsg(""); showToast("✅ Message sent — Fatima will respond within 1 hour");}} className="w-full bg-violet-600 hover:bg-violet-700 text-white font-black py-3 rounded-sm text-sm transition-colors">Send Message</button>
         </div>
       );
     })()}
   </div>
   <div className="bg-violet-50 border border-violet-200 rounded-sm p-4">
     <div className="text-sm font-black text-violet-800 mb-1">Enterprise perks</div>
     {["Quarterly business reviews","Custom onboarding & training","Feature request priority","Dedicated escalation path"].map(p=>(
       <div key={p} className="flex items-center gap-2 text-xs text-violet-700 mt-1.5"><span className="text-violet-500">✓</span>{p}</div>
     ))}
   </div>
 </div>
 );
 else if(modal.type==="clearAll") content=(
 <div className="p-6">
 <div className="text-lg font-black text-red-600 mb-2">⚠️ Clear All Data</div>
 <div className="text-sm text-slate-500 mb-5">This permanently deletes everything.</div>
 <button onClick={()=>{ localStorage.clear();setUser(null);setInventory([]);setSales([]);setCustomers([]);setSuppliers([]);setStaff([]);setCart([]);setFuelCost(0);setSubscription({plan:"free",since:null,payHistory:[]});setModal(null);setScreen("splash");showToast("🗑️ Cleared"); }} className="w-full bg-red-500 text-white font-bold py-3.5 rounded-sm text-sm mb-2">🗑️ Clear Everything</button>
 <button onClick={()=>setModal(null)} className="w-full text-slate-400 text-sm font-semibold py-2">Cancel</button>
 </div>
 );

 return(
 <div className="fixed inset-0 bg-black/40 z-50 flex items-end md:items-center justify-center md:p-4" onClick={e=>e.target===e.currentTarget&&setModal(null)}>
 <div className="bg-white w-full md:max-w-lg max-h-[90vh] overflow-y-auto rounded-sm">
 <div className="w-10 h-1 bg-slate-200 rounded-sm mx-auto mt-3 md:hidden"/>
 {content}
 </div>
 </div>
 );
 };

 /* ═══════════════════════════════════════════════════════════
 AUTH SCREENS (shared between mobile & desktop)
 ═══════════════════════════════════════════════════════════ */
 function AuthShell({children}){
 return(
 <div className="min-h-screen from-slate-50 to-emerald-50 flex items-center justify-center p-4" style={{fontFamily:"'Manrope',sans-serif"}}>
 <div className="w-full max-w-md bg-white rounded-sm overflow-hidden">
 {children}
 </div>
 {toast&&<div className="fixed bottom-8 left-1/2 -translate-x-1/2 px-5 py-3 rounded-sm text-sm font-bold bg-slate-800 text-white z-50">{toast.msg}</div>}
 </div>
 );
 }

 if(screen==="splash") return(
 <div className="min-h-screen from-slate-50 via-white to-emerald-50 flex" style={{fontFamily:"'Manrope',sans-serif"}}>
 {/* Desktop: split layout */}
 <div className="hidden md:flex w-1/2 bg-emerald-500 flex-col items-center justify-center p-12 text-white">
 <div className="w-20 h-20 rounded-sm bg-white/20 flex items-center justify-center text-5xl mb-6 ">📦</div>
 <h1 className="text-4xl font-black tracking-tight mb-2">Swift<span className="opacity-70">Stock</span></h1>
 <p className="text-emerald-100 text-center text-lg leading-relaxed mb-8">Smart inventory management<br/>built for Nigerian SMEs</p>
 <div className="grid grid-cols-2 gap-4 w-full max-w-xs">
 {[["📦","Inventory tracking"],["🛒","Built-in POS"],["📊","P&L Reports"],["👥","Customer records"]].map(([i,l])=>(
 <div key={l} className="bg-white/15 rounded-sm p-3 flex items-center gap-2">
 <span className="text-xl">{i}</span><span className="text-sm font-semibold">{l}</span>
 </div>
 ))}
 </div>
 </div>

 {/* Right: actions */}
 <div className="flex-1 flex flex-col items-center justify-center p-8">
 <div className="md:hidden flex flex-col items-center gap-3 mb-10">
 <div className="w-16 h-16 rounded-sm bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-3xl ">📦</div>
 <h1 className="text-3xl font-black text-slate-800">Swift<span className="text-emerald-500">Stock</span></h1>
 <p className="text-slate-400 text-sm text-center">Smart inventory for Nigerian SMEs</p>
 </div>
 <div className="hidden md:block mb-8 text-center">
 <h2 className="text-2xl font-black text-slate-800">Get started</h2>
 <p className="text-slate-400 mt-1">Manage your inventory smarter</p>
 </div>
 <div className="w-full max-w-xs space-y-3">
 <button onClick={()=>setScreen("roleselect")} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-4 rounded-sm text-base transition-all active:scale-95">🔑 Login</button>
 <button onClick={()=>setScreen("signup")} className="w-full bg-white hover:bg-slate-50 text-emerald-600 font-black py-4 rounded-sm text-base border-2 border-emerald-500 transition-all active:scale-95">✨ Create Free Account</button>
 <button onClick={loadDemo} className="w-full text-slate-400 font-semibold text-sm py-2 hover:text-slate-600 transition-colors">Load demo data →</button>
 </div>
 </div>
 {toast&&<div className="fixed bottom-8 left-1/2 -translate-x-1/2 px-5 py-3 rounded-sm text-sm font-bold bg-slate-800 text-white z-50">{toast.msg}</div>}
 </div>
 );

 if(screen==="roleselect") return(
 <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 flex flex-col items-center justify-center p-6" style={{fontFamily:"'Manrope',sans-serif"}}>
   <div className="w-16 h-16 rounded-sm bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-3xl mb-4">📦</div>
   <h1 className="text-2xl font-black text-slate-800 mb-1">SwiftStock</h1>
   <p className="text-slate-400 text-sm mb-10">Who are you logging in as?</p>
   <div className="w-full max-w-sm space-y-4">
     <button onClick={()=>{ setActiveRole("manager"); setScreen("login"); }} className="w-full bg-white border-2 border-slate-200 hover:border-emerald-500 rounded-sm p-5 flex items-center gap-5 transition-all group text-left">
       <div className="w-14 h-14 rounded-sm bg-emerald-50 group-hover:bg-emerald-100 flex items-center justify-center text-3xl flex-shrink-0">👔</div>
       <div>
         <div className="text-base font-black text-slate-800">Manager / Owner</div>
         <div className="text-xs text-slate-400 mt-0.5">Full access — inventory, sales, reports, staff management & settings</div>
       </div>
     </button>
     <button onClick={()=>{ setActiveRole("cashier"); setScreen("login"); }} className="w-full bg-white border-2 border-slate-200 hover:border-blue-500 rounded-sm p-5 flex items-center gap-5 transition-all group text-left">
       <div className="w-14 h-14 rounded-sm bg-blue-50 group-hover:bg-blue-100 flex items-center justify-center text-3xl flex-shrink-0">🛒</div>
       <div>
         <div className="text-base font-black text-slate-800">Cashier / Sales Rep</div>
         <div className="text-xs text-slate-400 mt-0.5">POS access — process sales, view inventory. Restricted from settings & reports</div>
       </div>
     </button>
     <button onClick={()=>setScreen("splash")} className="w-full text-slate-400 text-sm font-semibold py-2 hover:text-slate-600 text-center">← Back</button>
   </div>
   {toast&&<div className="fixed bottom-8 left-1/2 -translate-x-1/2 px-5 py-3 rounded-sm text-sm font-bold bg-slate-800 text-white z-50">{toast.msg}</div>}
 </div>
 );

 if(screen==="login") return(
 <AuthShell>
 <div className="p-8">
 <button onClick={()=>setScreen("roleselect")} className="text-slate-400 text-sm font-semibold mb-6 flex items-center gap-1 hover:text-slate-600">← Back</button>
 <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-sm text-xs font-bold mb-4 ${activeRole==="manager"?"bg-emerald-50 text-emerald-700":"bg-blue-50 text-blue-700"}`}>
   {activeRole==="manager"?"👔 Manager / Owner":"🛒 Cashier / Sales Rep"}
 </div>
 <h2 className="text-2xl font-black text-slate-800 mb-1">Welcome back 👋</h2>
 <p className="text-slate-400 text-sm mb-6">Login to manage your inventory</p>
 <LoginForm onSuccess={startApp} showToast={showToast} onSignup={()=>setScreen("signup")}/>
 </div>
 </AuthShell>
 );

 if(screen==="signup") return(
 <AuthShell>
 <div className="p-8">
 <button onClick={()=>setScreen("splash")} className="text-slate-400 text-sm font-semibold mb-6 flex items-center gap-1 hover:text-slate-600">← Back</button>
 <h2 className="text-2xl font-black text-slate-800 mb-1">Create account ✨</h2>
 <p className="text-slate-400 text-sm mb-6">Set up your store in under a minute</p>
 <SignupForm onSuccess={(u)=>{ setUser(u); startApp(); }} showToast={showToast} onLogin={()=>setScreen("login")}/>
 </div>
 </AuthShell>
 );

 /* ═══════════════════════════════════════════════════════════
 MAIN APP — DESKTOP vs MOBILE layout switch
 ═══════════════════════════════════════════════════════════ */
 /* ── Full panel components for previously modal-only features ── */
 function SuppliersPanel() {
   const [showAdd,setShowAdd]=useState(false);
   const SUPP_CATS = ["Provisions","Drinks","Grains","Frozen foods","Toiletries","Electronics","Clothing","Stationery","Confectionery","Other"];
   const [form,setForm]=useState({name:"",contact:"",category:"Provisions",outstanding:""});
   const upd=(k,v)=>setForm(p=>({...p,[k]:v}));
   const addSupplier=()=>{
     if(!form.name.trim()){showToast("Enter supplier name");return;}
     if(!form.contact.trim()){showToast("Enter phone number");return;}
     setSuppliers(p=>[...p,{id:uid(),name:form.name.trim(),contact:form.contact.trim(),category:form.category,outstanding:Number(form.outstanding)||0,lastDelivery:null}]);
     setForm({name:"",contact:"",category:"Provisions",outstanding:""});setShowAdd(false);showToast("✅ Supplier added");
   };
   if(!features.supplierManagement) return(
     <div className="h-full flex flex-col items-center justify-center p-8 text-center">
       <div className="text-5xl mb-4">🚚</div>
       <div className="text-lg font-black text-slate-800 mb-2">Supplier Management</div>
       <div className="text-sm text-slate-400 mb-6">Track suppliers, outstanding balances, and delivery history. Available on Starter plan and above.</div>
       <button onClick={()=>setTab("plans")} className="bg-emerald-500 text-white font-black px-6 py-3 rounded-sm text-sm">Upgrade Plan →</button>
     </div>
   );
   return(
     <div className="h-full overflow-y-auto px-4 md:px-8 py-6">
       <div className="flex items-center justify-between mb-6">
         <div><h2 className="text-xl font-black text-slate-800">Suppliers</h2><p className="text-xs text-slate-400 mt-0.5">{suppliers.length} supplier{suppliers.length!==1?"s":""}</p></div>
         <button onClick={()=>setShowAdd(p=>!p)} className="bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm px-4 py-2.5 rounded-sm transition-colors">+ Add Supplier</button>
       </div>
       {showAdd&&(
         <div className="bg-white border border-slate-200 rounded-sm p-5 mb-5 space-y-3">
           <div className="text-sm font-black text-slate-800 mb-1">New Supplier</div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
             <input value={form.name} onChange={e=>upd("name",e.target.value)} placeholder="Supplier name *" className="bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/>
             <input value={form.contact} onChange={e=>upd("contact",e.target.value)} placeholder="Phone number *" className="bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/>
             <select value={form.category} onChange={e=>upd("category",e.target.value)} className="bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300">
               {SUPP_CATS.map(c=><option key={c}>{c}</option>)}
             </select>
             <input type="number" value={form.outstanding} onChange={e=>upd("outstanding",e.target.value)} placeholder="Amount you owe them (₦)" className="bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/>
           </div>
           <div className="flex gap-2">
             <button onClick={addSupplier} className="bg-emerald-500 text-white font-black text-sm px-5 py-2.5 rounded-sm">Save Supplier</button>
             <button onClick={()=>setShowAdd(false)} className="text-slate-400 text-sm font-semibold px-3 py-2.5">Cancel</button>
           </div>
         </div>
       )}
       {suppliers.length===0&&!showAdd&&(
         <div className="text-center py-16 text-slate-400"><div className="text-4xl mb-3">🚚</div><div className="text-sm">No suppliers yet. Add your first one.</div></div>
       )}
       <div className="space-y-3">
         {suppliers.map(s=>(
           <div key={s.id} className="bg-white border border-slate-200 rounded-sm px-5 py-4 flex items-start justify-between gap-4">
             <div className="flex items-center gap-4 flex-1 min-w-0">
               <div className="w-10 h-10 rounded-sm bg-emerald-100 flex items-center justify-center text-xl flex-shrink-0">🚚</div>
               <div className="flex-1 min-w-0">
                 <div className="text-sm font-black text-slate-800">{s.name}</div>
                 <div className="text-xs text-slate-400 mt-0.5">{s.contact}{s.category?" · "+s.category:""}</div>
                 <div className="text-xs text-slate-400">Last delivery: {s.lastDelivery?timeAgo(s.lastDelivery):"No deliveries recorded"}</div>
               </div>
             </div>
             <div className="flex flex-col items-end gap-2 flex-shrink-0">
               {s.outstanding>0&&<span className="text-xs font-black text-red-600 bg-red-50 px-2 py-1 rounded-sm">Owes {fmt(s.outstanding)}</span>}
               <div className="flex gap-1.5">
                 <button onClick={()=>{setSuppliers(p=>p.map(x=>x.id===s.id?{...x,lastDelivery:Date.now()}:x));showToast("Delivery recorded");}} className="text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-600 px-2.5 py-1 rounded-sm transition-colors">📦 Delivery</button>
                 <button onClick={()=>{setSuppliers(p=>p.filter(x=>x.id!==s.id));showToast("Supplier removed");}} className="text-xs font-bold bg-red-50 hover:bg-red-100 text-red-500 px-2.5 py-1 rounded-sm transition-colors">✕</button>
               </div>
             </div>
           </div>
         ))}
       </div>
     </div>
   );
 }

 function StaffPanel() {
   const ROLES = ["Cashier","Sales Rep","Inventory Manager","Store Manager","Accountant"];

   // Default permissions per role
   const ROLE_DEFAULTS = {
     "Cashier":            {pos:true, viewInventory:true, addStock:false, editPrices:false, viewReports:false, manageCustomers:false, manageSuppliers:false, manageStaff:false, viewSalesHistory:false, applyDiscounts:false, processRefunds:false, exportData:false},
     "Sales Rep":          {pos:true, viewInventory:true, addStock:false, editPrices:false, viewReports:false, manageCustomers:true,  manageSuppliers:false, manageStaff:false, viewSalesHistory:true,  applyDiscounts:true,  processRefunds:false, exportData:false},
     "Inventory Manager":  {pos:false,viewInventory:true, addStock:true,  editPrices:true,  viewReports:true,  manageCustomers:false, manageSuppliers:true,  manageStaff:false, viewSalesHistory:true,  applyDiscounts:false, processRefunds:false, exportData:true},
     "Store Manager":      {pos:true, viewInventory:true, addStock:true,  editPrices:true,  viewReports:true,  manageCustomers:true,  manageSuppliers:true,  manageStaff:false, viewSalesHistory:true,  applyDiscounts:true,  processRefunds:true,  exportData:true},
     "Accountant":         {pos:false,viewInventory:true, addStock:false, editPrices:false, viewReports:true,  manageCustomers:true,  manageSuppliers:false, manageStaff:false, viewSalesHistory:true,  applyDiscounts:false, processRefunds:false, exportData:true},
   };

   const PERMISSION_GROUPS = [
     {label:"POS & Sales",   perms:[
       {key:"pos",           label:"Process sales (POS)",       icon:"🛒"},
       {key:"applyDiscounts",label:"Apply discounts",           icon:"🏷️"},
       {key:"processRefunds",label:"Process refunds",           icon:"↩️"},
     ]},
     {label:"Inventory",     perms:[
       {key:"viewInventory", label:"View inventory",            icon:"👁️"},
       {key:"addStock",      label:"Add / restock products",    icon:"📦"},
       {key:"editPrices",    label:"Edit prices & cost",        icon:"✏️"},
     ]},
     {label:"Reports & Data",perms:[
       {key:"viewReports",   label:"View reports & P&L",        icon:"📊"},
       {key:"viewSalesHistory",label:"View sales history",      icon:"🧾"},
       {key:"exportData",    label:"Export data",               icon:"📤"},
     ]},
     {label:"Management",    perms:[
       {key:"manageCustomers",label:"Manage customers",         icon:"👥"},
       {key:"manageSuppliers",label:"Manage suppliers",         icon:"🚚"},
       {key:"manageStaff",   label:"Manage other staff",        icon:"🧑‍🤝‍🧑"},
     ]},
   ];

   const [staffTab, setStaffTab]   = useState("members");
   const [showAdd,  setShowAdd]    = useState(false);
   const [editingId,setEditingId]  = useState(null);  // which staff member we're editing permissions for
   const [form,     setForm]       = useState({name:"",role:"Cashier",phone:"",branch:"hq"});

   const buildPerms = (role) => ({...ROLE_DEFAULTS[role]||ROLE_DEFAULTS["Cashier"]});

   const addStaff = () => {
     if(!form.name.trim()){showToast("Enter staff name");return;}
     if(staff.length>=plan.limits.staff){showToast("Staff limit reached for this plan");return;}
     const branchName = form.branch==="hq"?(user?.bizName||"Main Store"):branches.find(b=>b.id===form.branch)?.name||"Main Store";
     const newMember = {id:uid(),name:form.name.trim(),role:form.role,phone:form.phone.trim(),branch:form.branch,branchName,active:true,addedAt:Date.now(),permissions:buildPerms(form.role)};
     setStaff(p=>[...p,newMember]);
     logActivity("Staff added", form.name+" — "+form.role);
     setForm({name:"",role:"Cashier",phone:"",branch:"hq"});
     setShowAdd(false);
     setEditingId(newMember.id); // immediately open permissions
     showToast("✅ "+form.name+" added — set permissions below");
   };

   const togglePerm = (staffId, permKey) => {
     setStaff(p=>p.map(s=>s.id===staffId?{...s,permissions:{...(s.permissions||{}), [permKey]:!(s.permissions||{})[permKey]}}:s));
   };

   const applyRoleDefaults = (staffId, role) => {
     setStaff(p=>p.map(s=>s.id===staffId?{...s,role,permissions:buildPerms(role)}:s));
     showToast("Permissions reset to "+role+" defaults");
   };

   const editingMember = staff.find(s=>s.id===editingId);

   if(!features.multipleStaff) return(
     <div className="h-full flex flex-col items-center justify-center p-8 text-center">
       <div className="text-5xl mb-4">🧑‍🤝‍🧑</div>
       <div className="text-lg font-black text-slate-800 mb-2">Multiple Staff Accounts</div>
       <div className="text-sm text-slate-400 mb-6">Add and manage staff members across your store. Available on Growth plan and above.</div>
       <button onClick={()=>setTab("plans")} className="bg-emerald-500 text-white font-black px-6 py-3 rounded-sm text-sm">Upgrade Plan →</button>
     </div>
   );

   // ── Permissions detail view ──
   if(editingMember) return(
     <div className="h-full flex flex-col">
       <div className="flex-shrink-0 px-4 md:px-8 py-4 bg-white border-b border-slate-100 flex items-center gap-3">
         <button onClick={()=>setEditingId(null)} className="w-9 h-9 rounded-sm bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-base">←</button>
         <div className="flex-1 min-w-0">
           <div className="text-base font-black text-slate-800">{editingMember.name}</div>
           <div className="text-xs text-slate-400">{editingMember.role}{editingMember.branchName?" · "+editingMember.branchName:""}</div>
         </div>
         <button onClick={()=>setStaff(p=>p.map(s=>s.id===editingMember.id?{...s,active:!s.active}:s))} className={`text-xs font-bold px-3 py-1.5 rounded-sm ${editingMember.active?"bg-emerald-100 text-emerald-700":"bg-slate-100 text-slate-500"}`}>{editingMember.active?"Active":"Inactive"}</button>
       </div>
       <div className="flex-1 overflow-y-auto px-4 md:px-8 py-5 space-y-5">

         {/* Role selector with reset-to-defaults */}
         <div className="bg-white border border-slate-200 rounded-sm p-4">
           <div className="text-xs font-black text-slate-400 uppercase tracking-wide mb-3">Role</div>
           <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
             {ROLES.map(r=>(
               <button key={r} onClick={()=>applyRoleDefaults(editingMember.id,r)}
                 className={`px-3 py-2.5 rounded-sm text-xs font-bold border-2 transition-all text-left ${editingMember.role===r?"border-emerald-500 bg-emerald-50 text-emerald-700":"border-slate-200 text-slate-600 hover:border-slate-300 bg-white"}`}>
                 <div>{r}</div>
                 {editingMember.role===r&&<div className="text-emerald-500 font-normal mt-0.5">Current role</div>}
               </button>
             ))}
           </div>
           <div className="text-xs text-slate-400 mt-2">Selecting a role resets permissions to its defaults. You can then customise below.</div>
         </div>

         {/* Permission groups */}
         {PERMISSION_GROUPS.map(group=>(
           <div key={group.label} className="bg-white border border-slate-200 rounded-sm overflow-hidden">
             <div className="px-4 py-3 border-b border-slate-100 text-xs font-black text-slate-500 uppercase tracking-wide">{group.label}</div>
             <div className="divide-y divide-slate-50">
               {group.perms.map(p=>{
                 const enabled = !!(editingMember.permissions||{})[p.key];
                 return(
                   <div key={p.key} className="flex items-center justify-between px-4 py-3.5">
                     <div className="flex items-center gap-3">
                       <span className="text-base w-6 text-center">{p.icon}</span>
                       <span className="text-sm font-semibold text-slate-700">{p.label}</span>
                     </div>
                     <button onClick={()=>togglePerm(editingMember.id,p.key)}
                       className={`relative w-11 h-6 rounded-full transition-all flex-shrink-0 ${enabled?"bg-emerald-500":"bg-slate-200"}`}>
                       <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${enabled?"left-5":"left-0.5"}`}/>
                     </button>
                   </div>
                 );
               })}
             </div>
           </div>
         ))}

         {/* Danger zone */}
         <div className="bg-red-50 border border-red-200 rounded-sm p-4 flex items-center justify-between">
           <div>
             <div className="text-sm font-bold text-red-700">Remove staff member</div>
             <div className="text-xs text-red-400 mt-0.5">This cannot be undone</div>
           </div>
           <button onClick={()=>{setStaff(p=>p.filter(x=>x.id!==editingMember.id));setEditingId(null);showToast("Staff member removed");}}
             className="bg-red-500 hover:bg-red-600 text-white text-xs font-black px-4 py-2 rounded-sm transition-colors">Remove</button>
         </div>
       </div>
     </div>
   );

   // ── Members list / Activity ──
   return(
     <div className="h-full overflow-y-auto px-4 md:px-8 py-6">
       <div className="flex items-center justify-between mb-4">
         <div><h2 className="text-xl font-black text-slate-800">Staff</h2><p className="text-xs text-slate-400 mt-0.5">{staff.length} / {plan.limits.staff===999?"∞":plan.limits.staff} slots used</p></div>
         {staffTab==="members"&&staff.length<plan.limits.staff&&<button onClick={()=>setShowAdd(p=>!p)} className="bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm px-4 py-2.5 rounded-sm transition-colors">+ Add Staff</button>}
       </div>
       <div className="flex gap-1.5 mb-5">
         {[["members","👥 Members"],["activity","📋 Activity Log"]].map(([k,l])=>(
           <button key={k} onClick={()=>setStaffTab(k)} className={`text-xs font-bold px-4 py-2 rounded-sm transition-all ${staffTab===k?"bg-slate-800 text-white":"bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{l}</button>
         ))}
       </div>

       {staffTab==="activity"&&(
         <div className="space-y-2">
           {activityLog.length===0&&<div className="text-center py-16 text-slate-400 text-sm">No activity recorded yet</div>}
           {activityLog.map(a=>(
             <div key={a.id} className="bg-white border border-slate-200 rounded-sm px-4 py-3 flex items-start gap-3">
               <div className={`w-8 h-8 rounded-sm flex items-center justify-center text-sm flex-shrink-0 ${a.role==="cashier"?"bg-blue-50 text-blue-600":"bg-emerald-50 text-emerald-600"}`}>{a.role==="cashier"?"🛒":"👔"}</div>
               <div className="flex-1 min-w-0">
                 <div className="text-sm font-semibold text-slate-800">{a.action}</div>
                 {a.detail&&<div className="text-xs text-slate-500 mt-0.5">{a.detail}</div>}
                 <div className="text-xs text-slate-400 mt-0.5 capitalize">{a.role} · {timeAgo(a.ts)}</div>
               </div>
             </div>
           ))}
         </div>
       )}

       {staffTab==="members"&&(
         <div className="space-y-3">
           {showAdd&&(
             <div className="bg-white border border-slate-200 rounded-sm p-5 space-y-3">
               <div className="text-sm font-black text-slate-800">New Staff Member</div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                 <input value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} placeholder="Full name *" className="bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/>
                 <input value={form.phone} onChange={e=>setForm(p=>({...p,phone:e.target.value}))} placeholder="Phone number" className="bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/>
                 <select value={form.role} onChange={e=>setForm(p=>({...p,role:e.target.value}))} className="bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300">
                   {ROLES.map(r=><option key={r}>{r}</option>)}
                 </select>
                 {features.multiBranch&&branches.length>0&&(
                   <select value={form.branch} onChange={e=>setForm(p=>({...p,branch:e.target.value}))} className="bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300">
                     <option value="hq">{user?.bizName||"Main Store"} (HQ)</option>
                     {branches.filter(b=>b.active).map(b=><option key={b.id} value={b.id}>{b.name}</option>)}
                   </select>
                 )}
               </div>
               <div className="bg-slate-50 border border-slate-200 rounded-sm p-3">
                 <div className="text-xs font-bold text-slate-500 mb-2">Default permissions for {form.role}:</div>
                 <div className="flex flex-wrap gap-1.5">
                   {Object.entries(buildPerms(form.role)).filter(([,v])=>v).map(([k])=>{
                     const allPerms = PERMISSION_GROUPS.flatMap(g=>g.perms);
                     const p = allPerms.find(x=>x.key===k);
                     return p?<span key={k} className="text-xs bg-emerald-100 text-emerald-700 font-semibold px-2 py-0.5 rounded-sm">{p.icon} {p.label}</span>:null;
                   })}
                 </div>
                 <div className="text-xs text-slate-400 mt-2">You can customise individual permissions after adding.</div>
               </div>
               <div className="flex gap-2">
                 <button onClick={addStaff} className="bg-emerald-500 text-white font-black text-sm px-5 py-2.5 rounded-sm">Add & Set Permissions →</button>
                 <button onClick={()=>setShowAdd(false)} className="text-slate-400 text-sm font-semibold px-3 py-2.5">Cancel</button>
               </div>
             </div>
           )}

           {staff.length===0&&!showAdd&&(
             <div className="text-center py-16 text-slate-400"><div className="text-4xl mb-3">🧑‍🤝‍🧑</div><div className="text-sm">No staff added yet. Add your first member above.</div></div>
           )}

           {staff.map(s=>{
             const perms = s.permissions||{};
             const activePerms = Object.entries(perms).filter(([,v])=>v).length;
             const totalPerms = Object.keys(ROLE_DEFAULTS["Cashier"]).length;
             return(
               <button key={s.id} onClick={()=>setEditingId(s.id)}
                 className="w-full bg-white border border-slate-200 hover:border-emerald-400 rounded-sm px-4 py-4 flex items-center gap-4 text-left transition-all">
                 <div className={`w-12 h-12 rounded-sm flex items-center justify-center text-2xl flex-shrink-0 ${s.active?"bg-blue-50":"bg-slate-100"}`}>🧑</div>
                 <div className="flex-1 min-w-0">
                   <div className="flex items-center gap-2">
                     <div className="text-sm font-black text-slate-800">{s.name}</div>
                     <span className={`text-xs font-bold px-2 py-0.5 rounded-sm ${s.active?"bg-emerald-100 text-emerald-700":"bg-slate-100 text-slate-400"}`}>{s.active?"Active":"Inactive"}</span>
                   </div>
                   <div className="text-xs text-slate-500 mt-0.5">{s.role}{s.branchName?" · "+s.branchName:""}</div>
                   <div className="flex items-center gap-2 mt-1.5">
                     <div className="flex-1 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                       <div className="bg-emerald-500 h-full rounded-full transition-all" style={{width:`${(activePerms/totalPerms)*100}%`}}/>
                     </div>
                     <span className="text-xs text-slate-400 flex-shrink-0">{activePerms}/{totalPerms} permissions</span>
                   </div>
                 </div>
                 <div className="text-slate-300 text-lg flex-shrink-0">›</div>
               </button>
             );
           })}
         </div>
       )}
     </div>
   );
 }
 function SupportPanel() {
   const [subject,setSubject]=useState("");
   const [msg,setMsg]=useState("");
   const submit=()=>{
     if(!subject.trim()||!msg.trim()){showToast("Fill in subject and message");return;}
     const ticket={id:uid(),subject:subject.trim(),message:msg.trim(),status:"open",createdAt:Date.now(),plan:plan.name};
     setSupportTickets(p=>[ticket,...p]);
     setSubject("");setMsg("");
     showToast("✅ Ticket submitted — we'll respond shortly");
   };
   if(!features.prioritySupport) return(
     <div className="h-full flex flex-col items-center justify-center p-8 text-center">
       <div className="text-5xl mb-4">🎧</div>
       <div className="text-lg font-black text-slate-800 mb-2">Priority Support</div>
       <div className="text-sm text-slate-400 mb-6">Get faster response times and a dedicated support line. Available on Pro plan and above.</div>
       <button onClick={()=>setTab("plans")} className="bg-emerald-500 text-white font-black px-6 py-3 rounded-sm text-sm">Upgrade to Pro →</button>
     </div>
   );
   return(
     <div className="h-full overflow-y-auto px-4 md:px-8 py-6 space-y-6 max-w-2xl">
       <div><h2 className="text-xl font-black text-slate-800">Priority Support</h2><p className="text-xs text-slate-400 mt-0.5">Priority response SLA</p></div>
       <div className="bg-emerald-50 border border-emerald-200 rounded-sm p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
         {[{icon:"📧",label:"Email",val:"support@swiftstock.app"},{icon:"💬",label:"WhatsApp",val:"+234 800 SWIFT 01"},{icon:"⏱️",label:"Response",val:subscription.plan==="pro"?"Within 1 hour":"Within 4 hours"}].map(c=>(
           <div key={c.label} className="flex items-center gap-3">
             <span className="text-xl">{c.icon}</span>
             <div><div className="text-xs text-emerald-600 font-bold">{c.label}</div><div className="text-sm font-semibold text-emerald-800">{c.val}</div></div>
           </div>
         ))}
       </div>
       <div className="bg-white border border-slate-200 rounded-sm p-5 space-y-4">
         <div className="text-sm font-black text-slate-800">Submit a Support Ticket</div>
         <input value={subject} onChange={e=>setSubject(e.target.value)} placeholder="Subject" className="w-full bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/>
         <textarea value={msg} onChange={e=>setMsg(e.target.value)} placeholder="Describe your issue in detail…" rows={5} className="w-full bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300 resize-none"/>
         <button onClick={submit} className="bg-emerald-500 hover:bg-emerald-600 text-white font-black py-3 px-6 rounded-sm text-sm transition-colors">Submit Ticket</button>
       </div>
       {supportTickets.length>0&&(
         <div className="bg-white border border-slate-200 rounded-sm overflow-hidden">
           <div className="px-5 py-4 border-b border-slate-100 text-sm font-black text-slate-800">Your Tickets ({supportTickets.length})</div>
           <div className="divide-y divide-slate-100">
             {supportTickets.map(t=>(
               <div key={t.id} className="px-5 py-4 flex items-start justify-between gap-4">
                 <div className="flex-1 min-w-0">
                   <div className="text-sm font-bold text-slate-800">{t.subject}</div>
                   <div className="text-xs text-slate-500 mt-1 line-clamp-2">{t.message}</div>
                   <div className="text-xs text-slate-400 mt-1">{timeAgo(t.createdAt)} · {t.plan} plan</div>
                 </div>
                 <div className="flex items-center gap-2 flex-shrink-0">
                   <span className={`text-xs font-bold px-2.5 py-1 rounded-sm ${t.status==="open"?"bg-amber-100 text-amber-700":"bg-emerald-100 text-emerald-700"}`}>{t.status}</span>
                   <button onClick={()=>setSupportTickets(p=>p.map(x=>x.id===t.id?{...x,status:x.status==="open"?"resolved":"open"}:x))} className="text-xs text-slate-400 hover:text-slate-600">toggle</button>
                 </div>
               </div>
             ))}
           </div>
         </div>
       )}
     </div>
   );
 }

 function BranchesPanel() {
   const [showAdd,setShowAdd]=useState(false);
   const [viewBranch,setViewBranch]=useState(null);
   const [form,setForm]=useState({name:"",address:""});
   const addBranch=()=>{
     if(!form.name.trim()){showToast("Enter branch name");return;}
     if(branches.length>=plan.limits.branches){showToast("Branch limit reached for this plan");return;}
     setBranches(p=>[...p,{id:uid(),name:form.name.trim(),address:form.address.trim(),createdAt:Date.now(),active:true}]);
     setForm({name:"",address:""});setShowAdd(false);showToast("✅ Branch added");
   };
   if(!features.multiBranch) return(
     <div className="h-full flex flex-col items-center justify-center p-8 text-center">
       <div className="text-5xl mb-4">🏪</div>
       <div className="text-lg font-black text-slate-800 mb-2">Multi-Branch Management</div>
       <div className="text-sm text-slate-400 mb-6">Manage multiple store locations from one dashboard. Pro plan only.</div>
       <button onClick={()=>setTab("plans")} className="bg-emerald-500 text-white font-black px-6 py-3 rounded-sm text-sm">Upgrade to Pro →</button>
     </div>
   );

   const allBranches=[{id:"hq",name:user?.bizName||"Main Store",address:user?.address||"Primary location",active:true,isHQ:true},...branches];

   if(viewBranch){
     const b=allBranches.find(x=>x.id===viewBranch);
     const branchSales=sales.filter(s=>s.branchId===viewBranch||(viewBranch==="hq"&&!s.branchId));
     const branchInv=inventory.filter(i=>i.branchId===viewBranch||(viewBranch==="hq"&&!i.branchId));
     const branchStaff=staff.filter(s=>s.branch===viewBranch||(viewBranch==="hq"&&(!s.branch||s.branch==="hq")));
     const branchRev=branchSales.reduce((a,s)=>a+s.totalAmount,0);
     const todaySalesB=branchSales.filter(s=>s.timestamp>=today0());
     const todayRevB=todaySalesB.reduce((a,s)=>a+s.totalAmount,0);
     return(
       <div className="h-full flex flex-col">
         <div className="flex-shrink-0 px-4 md:px-8 py-4 bg-white border-b border-slate-100 flex items-center gap-3">
           <button onClick={()=>setViewBranch(null)} className="w-9 h-9 rounded-sm bg-slate-100 flex items-center justify-center text-slate-600 font-bold">←</button>
           <div className="flex-1 font-black text-slate-800 text-base">{b?.name}</div>
           {b?.isHQ&&<span className="text-xs bg-emerald-500 text-white px-2 py-1 rounded-sm font-bold">HQ</span>}
         </div>
         <div className="flex-1 overflow-y-auto px-4 md:px-8 py-5 space-y-5">
           <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
             {[["💰","Today's Revenue",fmt(todayRevB)],["🧾","Total Sales",branchSales.length],["📦","Products",branchInv.length],["👥","Staff",branchStaff.length]].map(([i,l,v])=>(
               <div key={l} className="bg-white border border-slate-200 rounded-sm p-4 text-center">
                 <div className="text-2xl mb-1">{i}</div>
                 <div className="text-base font-black text-slate-800">{v}</div>
                 <div className="text-xs text-slate-400 mt-0.5">{l}</div>
               </div>
             ))}
           </div>
           <div className="bg-white border border-slate-200 rounded-sm overflow-hidden">
             <div className="px-5 py-4 border-b border-slate-100 text-sm font-black text-slate-800">Stock Summary</div>
             {branchInv.length===0?<div className="p-5 text-sm text-slate-400">No inventory assigned to this branch yet</div>:(
               <div className="divide-y divide-slate-50">
                 {branchInv.slice(0,8).map(i=>(
                   <div key={i.id} className="flex items-center justify-between px-5 py-3">
                     <div className="text-sm font-semibold text-slate-800">{i.name}</div>
                     <span className={`text-sm font-black ${i.quantity<=i.lowStockThreshold?"text-red-600":"text-slate-800"}`}>{i.quantity} {i.unit}s {i.quantity<=i.lowStockThreshold?"⚠️":""}</span>
                   </div>
                 ))}
               </div>
             )}
           </div>
           <div className="bg-white border border-slate-200 rounded-sm overflow-hidden">
             <div className="px-5 py-4 border-b border-slate-100 text-sm font-black text-slate-800">Recent Sales</div>
             {branchSales.length===0?<div className="p-5 text-sm text-slate-400">No sales recorded for this branch</div>:(
               <div className="divide-y divide-slate-50">
                 {branchSales.slice(-5).reverse().map(s=>(
                   <div key={s.id} className="flex items-center justify-between px-5 py-3">
                     <div>
                       <div className="text-sm font-semibold text-slate-800">{s.items.map(i=>i.name).join(", ").slice(0,40)}</div>
                       <div className="text-xs text-slate-400">{timeAgo(s.timestamp)}</div>
                     </div>
                     <span className="text-sm font-black text-emerald-700">{fmt(s.totalAmount)}</span>
                   </div>
                 ))}
               </div>
             )}
           </div>
           <div className="bg-white border border-slate-200 rounded-sm overflow-hidden">
             <div className="px-5 py-4 border-b border-slate-100 text-sm font-black text-slate-800">Staff at this Branch</div>
             {branchStaff.length===0?<div className="p-5 text-sm text-slate-400">No staff assigned</div>:(
               <div className="divide-y divide-slate-50">
                 {branchStaff.map(s=>(
                   <div key={s.id} className="flex items-center gap-3 px-5 py-3">
                     <div className="w-9 h-9 rounded-sm bg-blue-50 flex items-center justify-center text-lg">🧑</div>
                     <div><div className="text-sm font-bold text-slate-800">{s.name}</div><div className="text-xs text-slate-400">{s.role}</div></div>
                     <span className={`ml-auto text-xs font-bold px-2 py-1 rounded-sm ${s.active?"bg-emerald-100 text-emerald-700":"bg-slate-100 text-slate-400"}`}>{s.active?"Active":"Inactive"}</span>
                   </div>
                 ))}
               </div>
             )}
           </div>
         </div>
       </div>
     );
   }

   return(
     <div className="h-full overflow-y-auto px-4 md:px-8 py-6">
       <div className="flex items-center justify-between mb-6">
         <div><h2 className="text-xl font-black text-slate-800">Branches</h2><p className="text-xs text-slate-400 mt-0.5">{allBranches.length} location{allBranches.length!==1?"s":""} · {plan.limits.branches===999?"Unlimited":plan.limits.branches} allowed</p></div>
         {(branches.length<plan.limits.branches)&&<button onClick={()=>setShowAdd(p=>!p)} className="bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm px-4 py-2.5 rounded-sm transition-colors">+ Add Branch</button>}
       </div>
       {showAdd&&(
         <div className="bg-white border border-slate-200 rounded-sm p-5 mb-5 space-y-3">
           <div className="text-sm font-black text-slate-800 mb-1">New Branch</div>
           <input value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} placeholder="Branch name (e.g. Ikeja Outlet) *" className="w-full bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/>
           <input value={form.address} onChange={e=>setForm(p=>({...p,address:e.target.value}))} placeholder="Address (optional)" className="w-full bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/>
           <div className="flex gap-2">
             <button onClick={addBranch} className="bg-emerald-500 text-white font-black text-sm px-5 py-2.5 rounded-sm">Add Branch</button>
             <button onClick={()=>setShowAdd(false)} className="text-slate-400 text-sm font-semibold px-3 py-2.5">Cancel</button>
           </div>
         </div>
       )}
       <div className="space-y-3">
         {allBranches.map(b=>(
           <button key={b.id} onClick={()=>setViewBranch(b.id)} className="w-full bg-white border border-slate-200 hover:border-emerald-400 rounded-sm px-5 py-4 flex items-center gap-4 text-left transition-all">
             <div className={`w-12 h-12 rounded-sm flex items-center justify-center text-2xl flex-shrink-0 ${b.isHQ?"bg-emerald-100":"bg-slate-100"}`}>{b.isHQ?"🏠":"🏪"}</div>
             <div className="flex-1 min-w-0">
               <div className="flex items-center gap-2">
                 <div className="text-sm font-black text-slate-800">{b.name}</div>
                 {b.isHQ&&<span className="text-xs bg-emerald-500 text-white px-2 py-0.5 rounded-sm font-bold">HQ</span>}
               </div>
               <div className="text-xs text-slate-400 mt-0.5">{b.address}</div>
               <div className="text-xs text-slate-400">{staff.filter(s=>s.branch===b.id||(b.isHQ&&(!s.branch||s.branch==="hq"))).length} staff · {sales.filter(s=>s.branchId===b.id||(b.isHQ&&!s.branchId)).length} sales</div>
             </div>
             <div className="flex items-center gap-2">
               {!b.isHQ&&<button onClick={e=>{e.stopPropagation();setBranches(p=>p.map(x=>x.id===b.id?{...x,active:!x.active}:x));}} className={`text-xs font-bold px-2.5 py-1 rounded-sm ${b.active?"bg-emerald-100 text-emerald-700":"bg-slate-100 text-slate-400"}`}>{b.active?"Active":"Off"}</button>}
               {!b.isHQ&&<button onClick={e=>{e.stopPropagation();setBranches(p=>p.filter(x=>x.id!==b.id));showToast("Branch removed");}} className="w-8 h-8 rounded-sm bg-red-50 text-red-400 flex items-center justify-center text-sm hover:bg-red-100">✕</button>}
               <span className="text-slate-300 text-lg">›</span>
             </div>
           </button>
         ))}
       </div>
     </div>
   );
 }

 function ApiPanel() {
   if(!features.apiAccess) return(
     <div className="h-full flex flex-col items-center justify-center p-8 text-center">
       <div className="text-5xl mb-4">🔌</div>
       <div className="text-lg font-black text-slate-800 mb-2">API Access</div>
       <div className="text-sm text-slate-400 mb-6">Connect SwiftStock to your own tools and systems via REST API. Enterprise plan only.</div>
       <button onClick={()=>setTab("plans")} className="bg-emerald-500 text-white font-black px-6 py-3 rounded-sm text-sm">Upgrade to Enterprise →</button>
     </div>
   );
   const ENDPOINTS=[
     {method:"GET",path:"/api/v1/inventory",desc:"List all inventory items"},
     {method:"POST",path:"/api/v1/inventory",desc:"Add a new inventory item"},
     {method:"GET",path:"/api/v1/sales",desc:"Fetch sales history"},
     {method:"POST",path:"/api/v1/sales",desc:"Record a new sale"},
     {method:"GET",path:"/api/v1/customers",desc:"List all customers"},
     {method:"GET",path:"/api/v1/suppliers",desc:"List all suppliers"},
     {method:"GET",path:"/api/v1/reports/pnl",desc:"Get P&L summary"},
     {method:"GET",path:"/api/v1/staff",desc:"List staff members"},
   ];
   return(
     <div className="h-full overflow-y-auto px-4 md:px-8 py-6 space-y-6 max-w-3xl">
       <div><h2 className="text-xl font-black text-slate-800">API Access</h2><p className="text-xs text-slate-400 mt-0.5">Integrate SwiftStock with your own systems</p></div>
       <div className="bg-white border border-slate-200 rounded-sm p-5 space-y-4">
         <div className="text-sm font-black text-slate-800">Your API Key</div>
         {apiKey?(
           <div className="space-y-3">
             <div className="bg-slate-100 rounded-sm px-4 py-3 flex items-center gap-3">
               <code className="flex-1 text-sm text-slate-700 font-mono truncate">{apiKey}</code>
               <button onClick={()=>{navigator.clipboard?.writeText(apiKey);showToast("API key copied!");}} className="text-xs font-black text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-sm flex-shrink-0">Copy</button>
             </div>
             <div className="flex items-center gap-4">
               <div className="flex items-center gap-2 text-xs text-slate-400"><span className="w-2 h-2 rounded-sm bg-emerald-500 inline-block"/>Active</div>
               <button onClick={()=>{const k="sk_live_"+uid()+uid();setApiKey(k);showToast("🔑 New key generated");}} className="text-xs font-bold text-red-500 hover:text-red-600">⟳ Regenerate key</button>
             </div>
           </div>
         ):(
           <button onClick={()=>{const k="sk_live_"+uid()+uid();setApiKey(k);showToast("🔑 API key generated!");}} className="bg-slate-800 hover:bg-slate-900 text-white font-black py-3 px-6 rounded-sm text-sm transition-colors">Generate API Key</button>
         )}
       </div>
       <div className="bg-white border border-slate-200 rounded-sm overflow-hidden">
         <div className="px-5 py-4 border-b border-slate-100 text-sm font-black text-slate-800">Endpoints</div>
         <div className="divide-y divide-slate-100">
           {ENDPOINTS.map(ep=>(
             <div key={ep.path} className="flex items-center gap-4 px-5 py-3.5">
               <span className={`text-xs font-black px-2.5 py-1 rounded-sm flex-shrink-0 min-w-[44px] text-center ${ep.method==="GET"?"bg-blue-100 text-blue-700":"bg-emerald-100 text-emerald-700"}`}>{ep.method}</span>
               <code className="text-sm text-slate-700 font-mono flex-1">{ep.path}</code>
               <span className="text-xs text-slate-400 hidden md:block">{ep.desc}</span>
             </div>
           ))}
         </div>
       </div>
       <div className="bg-slate-50 border border-slate-200 rounded-sm p-5 space-y-2">
         <div className="text-sm font-black text-slate-800">Authentication</div>
         <code className="block text-sm font-mono text-slate-600 bg-white border border-slate-200 rounded-sm px-3 py-2">Authorization: Bearer YOUR_API_KEY</code>
         <div className="text-xs text-slate-400">Base URL: <code className="font-mono">https://api.swiftstock.app</code></div>
       </div>
     </div>
   );
 }

 function AccountManagerPanel() {
   const [amMsg,setAmMsg]=useState("");
   if(!features.accountManager) return(
     <div className="h-full flex flex-col items-center justify-center p-8 text-center">
       <div className="text-5xl mb-4">🤝</div>
       <div className="text-lg font-black text-slate-800 mb-2">Account Manager</div>
       <div className="text-sm text-slate-400 mb-6">Get a dedicated account manager for onboarding, reviews, and escalations. Enterprise plan only.</div>
       <button onClick={()=>setTab("plans")} className="bg-emerald-500 text-white font-black px-6 py-3 rounded-sm text-sm">Upgrade to Enterprise →</button>
     </div>
   );
   return(
     <div className="h-full overflow-y-auto px-4 md:px-8 py-6 space-y-6 max-w-2xl">
       <div><h2 className="text-xl font-black text-slate-800">Account Manager</h2><p className="text-xs text-slate-400 mt-0.5">Your dedicated Enterprise contact</p></div>
       <div className="bg-white border border-slate-200 rounded-sm overflow-hidden">
         <div className="p-5 flex items-center gap-5 border-b border-slate-100">
           <div className="w-16 h-16 rounded-sm bg-violet-100 flex items-center justify-center text-4xl flex-shrink-0">👩🏾‍💼</div>
           <div>
             <div className="text-lg font-black text-slate-800">Fatima Al-Hassan</div>
             <div className="text-sm text-slate-400">Senior Account Manager</div>
             <div className="text-xs font-bold text-violet-600 mt-1">SwiftStock Enterprise Team</div>
           </div>
         </div>
         {[{icon:"📧",label:"Email",value:"fatima@swiftstock.app"},{icon:"📱",label:"Direct line",value:"+234 802 000 1001"},{icon:"💬",label:"WhatsApp",value:"+234 802 000 1001"},{icon:"⏰",label:"Working hours",value:"Mon–Fri, 8am–6pm WAT"},{icon:"⚡",label:"Response SLA",value:"Within 1 hour"}].map(row=>(
           <div key={row.label} className="flex items-center gap-4 px-5 py-3.5 border-b border-slate-50 last:border-0">
             <span className="text-lg w-7 text-center flex-shrink-0">{row.icon}</span>
             <div className="flex-1"><div className="text-xs text-slate-400">{row.label}</div><div className="text-sm font-semibold text-slate-800">{row.value}</div></div>
           </div>
         ))}
       </div>
       <div className="bg-white border border-slate-200 rounded-sm p-5 space-y-3">
         <div className="text-sm font-black text-slate-800">Send a Message</div>
         <textarea value={amMsg} onChange={e=>setAmMsg(e.target.value)} placeholder="Hi Fatima, I need help with…" rows={4} className="w-full bg-slate-100 rounded-sm px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-300 resize-none"/>
         <button onClick={()=>{if(!amMsg.trim()){showToast("Write a message first");return;} setAmMsg(""); showToast("✅ Message sent — Fatima will respond within 1 hour");}} className="bg-violet-600 hover:bg-violet-700 text-white font-black py-3 px-6 rounded-sm text-sm transition-colors">Send Message</button>
       </div>
       <div className="bg-violet-50 border border-violet-200 rounded-sm p-5">
         <div className="text-sm font-black text-violet-800 mb-3">Enterprise perks</div>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
           {["Quarterly business reviews","Custom onboarding & training","Feature request priority","Dedicated escalation path","Monthly performance reports","Direct engineering access"].map(p=>(
             <div key={p} className="flex items-center gap-2 text-sm text-violet-700"><span className="text-violet-500 font-bold">✓</span>{p}</div>
           ))}
         </div>
       </div>
     </div>
   );
 }

 const ALL_TABS = ["home","stock","sell","customers","reports","suppliers","staff","support","branches","api","manager","plans","profile","settings"];

 const NAV_ITEMS = [
 {key:"home",     label:"Home",      icon:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M3 10.182L12 3l9 7.182V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9.818z"/><path d="M9 21V12h6v9"/></svg>},
 {key:"stock",    label:"Inventory", icon:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M12 3v10m0 0l-9-5m9 5l9-5"/></svg>},
 {key:"sell",     label:"POS",       icon:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 10h8M8 14h5"/><circle cx="16" cy="18" r="2" fill="currentColor" stroke="none"/></svg>},
 {key:"customers",label:"Customers", icon:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><circle cx="9" cy="7" r="4"/><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/><path d="M21 21v-2a4 4 0 0 0-3-3.85"/></svg>, gate:"customerRecords"},
 {key:"suppliers",label:"Suppliers", icon:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 5v3h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>, gate:"supplierManagement"},
 {key:"staff",    label:"Staff",     icon:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.85M16 3.13a4 4 0 0 1 0 7.75"/></svg>, gate:"multipleStaff"},
 {key:"reports",  label:"Reports",   icon:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 16V11M11 16V8M15 16v-4M19 8H5"/></svg>},
 {key:"support",  label:"Support",   icon:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>, gate:"prioritySupport"},
 {key:"branches", label:"Branches",  icon:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>, gate:"multiBranch"},
 {key:"api",      label:"API",       icon:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"/></svg>, gate:"apiAccess"},

 {key:"plans",    label:"Plans",     icon:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M12 3l1.8 5.4H20l-4.9 3.6 1.8 5.4L12 14l-4.9 3.4 1.8-5.4L4 8.4h6.2L12 3z"/></svg>},
 {key:"profile",  label:"Profile",   icon:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.582-7 8-7s8 3 8 7"/></svg>},
 {key:"settings", label:"Settings",  icon:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l-.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>},
 ];

 const CASHIER_BLOCKED = ["reports","suppliers","staff","support","branches","api","manager","plans","settings","profile"];
 const visibleNavItems = NAV_ITEMS.filter(n => {
   if(!n.gate && isCashier && CASHIER_BLOCKED.includes(n.key)) return false;
   if(n.gate && (!features[n.gate] || (isCashier && CASHIER_BLOCKED.includes(n.key)))) return false;
   if(!n.gate && !isCashier) return true;
   if(!n.gate && isCashier) return !CASHIER_BLOCKED.includes(n.key);
   return features[n.gate];
 });

 const currentPanel = ()=>{
 switch(tab){
 case "home":      return <HomePanel/>;
 case "stock":     return <StockPanel/>;
 case "sell":      return <SellPanel/>;
 case "customers": return <CustomersPanel/>;
 case "suppliers": return <SuppliersPanel/>;
 case "staff":     return <StaffPanel/>;
 case "reports":   return <ReportsPanel/>;
 case "support":   return <SupportPanel/>;
 case "branches":  return <BranchesPanel/>;
 case "api":       return <ApiPanel/>;

 case "plans":     return <PlansPanel/>;
 case "profile":   return <ProfilePanel/>;
 case "settings":  return <SettingsPanel/>;
 default:          return <HomePanel/>;
 }
 };

 /* ── DESKTOP WEBAPP ── */
 if(!isMobile) return(
 <div className="flex h-screen bg-slate-100 overflow-hidden" style={{fontFamily:"'Manrope',sans-serif"}}>
 {/* Sidebar */}
 <aside className="w-52 flex-shrink-0 bg-white border-r border-slate-200 flex flex-col">
 {/* Logo */}
 <div className="px-5 py-5 border-b border-slate-100">
 <div className="flex items-center gap-3">
 <div className="w-9 h-9 rounded-sm bg-emerald-500 flex items-center justify-center text-xl ">📦</div>
 <span className="text-lg font-black text-slate-800">Swift<span className="text-emerald-500">Stock</span></span>
 </div>
 </div>

 {/* User pill */}
 <div className="px-4 py-3 border-b border-slate-100">
 <div className="flex items-center gap-2.5 bg-slate-50 rounded-sm px-3 py-2.5">
 <div className="text-2xl">{user?.avatar||"👤"}</div>
 <div className="flex-1 min-w-0">
 <div className="text-xs font-bold text-slate-800 truncate">{user?.name||"User"}</div>
 <div className={`text-xs font-semibold ${plan.color}`}>{plan.name} Plan</div>
 </div>
 </div>
 </div>

 {/* Nav */}
 <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
 {visibleNavItems.map(n=>(
 <button key={n.key} onClick={()=>setTab(n.key)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm font-semibold transition-all text-left ${tab===n.key?"bg-emerald-50 text-emerald-700 font-bold":"text-slate-500 hover:bg-slate-50 hover:text-slate-800"}`}>
 <span className={tab===n.key?"text-emerald-600":"text-slate-400"}>{n.icon}</span>
 {n.label}
 {n.key==="sell"&&cart.length>0&&<span className="ml-auto bg-emerald-500 text-white text-xs font-black w-5 h-5 rounded-sm flex items-center justify-center">{cart.reduce((a,c)=>a+c.qty,0)}</span>}
 {n.key==="stock"&&lowItems.length>0&&<span className="ml-auto bg-red-500 text-white text-xs font-black w-5 h-5 rounded-sm flex items-center justify-center">{lowItems.length}</span>}
 </button>
 ))}
 </nav>

 {/* Bottom: plan upgrade nudge */}
 {subscription.plan!=="enterprise"&&(
 <div className="p-4 border-t border-slate-100">
 <button onClick={()=>setTab("plans")} className={`w-full bg-gradient-to-r ${plan.gradient} text-white text-xs font-bold py-2.5 px-3 rounded-sm flex items-center justify-between hover:opacity-90 transition-opacity`}>
 <span>⬆ Upgrade Plan</span>
 <span className="opacity-70">→</span>
 </button>
 </div>
 )}

 {/* Logout */}
 <div className="px-4 pb-4">
 <button onClick={doLogout} className="w-full text-slate-400 hover:text-red-500 text-xs font-semibold py-2 transition-colors">🚪 Logout</button>
 </div>
 </aside>

 {/* Main content */}
 <main className="flex-1 overflow-hidden bg-slate-50">
 {currentPanel()}
 </main>

 {/* Toast (desktop: top right) */}
 {toast&&<div className="fixed top-5 right-5 bg-slate-800 text-white text-sm font-bold px-5 py-3 rounded-sm z-50">{toast.msg}</div>}

 {/* Modal */}
 {renderModal()}
 </div>
 );

 /* ── MOBILE APP ── */
 const MOB_NAV = [
 {key:"home",    label:"Home",      icon:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M3 10.182L12 3l9 7.182V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9.818z"/><path d="M9 21V12h6v9"/></svg>},
 {key:"stock",   label:"Inventory", icon:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M12 3v10m0 0l-9-5m9 5l9-5"/></svg>},
 {key:"sell",    label:"POS",       icon:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 10h8M8 14h5"/><circle cx="16" cy="18" r="2" fill="currentColor" stroke="none"/></svg>},
 {key:"reports", label:"Reports",   icon:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 16V11M11 16V8M15 16v-4M19 8H5"/></svg>},
 ]

 const MORE_KEYS = ["customers","suppliers","staff","support","branches","api","plans","profile","settings"];
 const MORE_ITEMS = visibleNavItems.filter(n=>MORE_KEYS.includes(n.key));
 const moreTabKeys = MORE_ITEMS.map(m=>m.key);

 return(
 <div className="flex flex-col h-screen bg-slate-50 overflow-hidden" style={{fontFamily:"'Manrope',sans-serif"}}>
 {/* Mobile topbar */}
 <div className="flex-shrink-0 flex items-center gap-3 px-4 py-3 bg-white border-b border-slate-100">
 <div className="w-8 h-8 rounded-sm bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-base">📦</div>
 <div className="flex-1 min-w-0">
 <div className="text-xs text-slate-400 font-medium">{greetWord()}, {(user?.name||"Trader").split(" ")[0]}</div>
 <div className="text-sm font-black text-slate-800 truncate">{user?.bizName||"My Store"}</div>
 </div>
 <span className={`text-xs font-bold px-2 py-1 rounded-sm flex-shrink-0 ${plan.badge}`}>{plan.name}</span>
 </div>

 {/* Content */}
 <div className="flex-1 overflow-hidden">
 {currentPanel()}
 </div>

 {/* Mobile bottom nav — 4 main + More */}
 <nav className="flex-shrink-0 bg-white border-t border-slate-200 flex items-stretch justify-around">
 {MOB_NAV.map(n=>(
 <button key={n.key} onClick={()=>setTab(n.key)} className={`relative flex flex-col items-center justify-center gap-0.5 flex-1 py-2 transition-all ${tab===n.key?"text-emerald-600":"text-slate-400"}`}>
 {n.icon}
 <span className={`text-xs font-bold ${tab===n.key?"text-emerald-600":"text-slate-400"}`}>{n.label}</span>
 {n.key==="sell"&&cart.length>0&&<span className="absolute top-1 right-1 w-3.5 h-3.5 bg-red-500 text-white rounded-sm flex items-center justify-center font-black" style={{fontSize:"8px"}}>{cart.reduce((a,c)=>a+c.qty,0)}</span>}
 {n.key==="stock"&&lowItems.length>0&&<span className="absolute top-1 right-1 w-3.5 h-3.5 bg-red-500 text-white rounded-sm flex items-center justify-center font-black" style={{fontSize:"8px"}}>{lowItems.length}</span>}
 </button>
 ))}
 {/* More button */}
 <button onClick={()=>setMoreOpen(true)} className={`relative flex flex-col items-center justify-center gap-0.5 flex-1 py-2 transition-all ${moreTabKeys.includes(tab)?"text-emerald-600":"text-slate-400"}`}>
 <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none"/></svg>
 <span className={`text-xs font-bold ${moreTabKeys.includes(tab)?"text-emerald-600":"text-slate-400"}`}>More</span>
 {moreTabKeys.includes(tab)&&<span className="absolute top-1.5 right-2 w-1.5 h-1.5 bg-emerald-500 rounded-sm"/>}
 </button>
 </nav>

 {/* More sheet */}
 {moreOpen&&(
 <div className="fixed inset-0 bg-black/60 z-50 flex items-end" onClick={e=>e.target===e.currentTarget&&setMoreOpen(false)}>
 <div className="bg-white w-full rounded-t-xl overflow-hidden">
 <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
 <div className="text-sm font-black text-slate-800">More</div>
 <button onClick={()=>setMoreOpen(false)} className="text-slate-400 text-lg">✕</button>
 </div>
 <div className="p-4 grid grid-cols-3 gap-2.5">
 {MORE_ITEMS.map(m=>{
   const subtitles={customers:`${customers.filter(c=>(c.debtAmount||0)>0).length} owing`,suppliers:`${suppliers.length} suppliers`,staff:`${staff.length} members`,support:"Tickets",branches:`${branches.length+1} locations`,api:apiKey?"Key active":"Generate key",plans:plan.name,profile:user?.name?.split(" ")[0]||"Account",settings:"Preferences"};
   const isActive = tab===m.key;
   return (
 <button key={m.key} onClick={()=>{setTab(m.key);setMoreOpen(false);}} className={`flex flex-col items-center justify-center gap-1.5 py-4 px-2 rounded-sm text-center transition-all ${isActive?"bg-emerald-50 ring-2 ring-emerald-400":"bg-slate-50 hover:bg-slate-100"}`}>
 <div className={`w-10 h-10 rounded-sm flex items-center justify-center ${isActive?"bg-emerald-500":"bg-white border border-slate-200"}`}>
   <span className={isActive?"text-white":"text-slate-500"}>{m.icon}</span>
 </div>
 <div className={`text-xs font-bold leading-tight ${isActive?"text-emerald-700":"text-slate-700"}`}>{m.label}</div>
 {subtitles[m.key]&&<div className="text-xs text-slate-400 leading-none">{subtitles[m.key]}</div>}
 </button>
   );
 })}
 </div>
 <div className="px-3 pb-4">
 <button onClick={()=>{doLogout();setMoreOpen(false);}} className="w-full bg-red-50 border border-red-200 text-red-600 font-bold py-3 rounded-sm text-sm">🚪 Logout</button>
 </div>
 </div>
 </div>
 )}

 {/* Toast (mobile: above nav) */}
 {toast&&<div className="fixed bottom-20 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-sm font-bold px-5 py-3 rounded-sm z-50 whitespace-nowrap max-w-xs text-center">{toast.msg}</div>}

 {/* Modal */}
 {renderModal()}
 </div>
 );
}

/* ─────────────────────────────────────────────────────────────
 LOGIN FORM (extracted so auth shell can use it)
───────────────────────────────────────────────────────────── */
function LoginForm({onSuccess, showToast, onSignup}){
 const [id,setId]=useState(""); const [pwd,setPwd]=useState(""); const [show,setShow]=useState(false);
 const login=()=>{
 if(!id||!pwd){showToast("❌ Fill in all fields");return;}
 const u=load("ss_user",null);
 if(u&&(u.phone===id||u.email===id)){
 if(u.password===pwd){onSuccess();showToast(`✅ Welcome back ${u.name.split(" ")[0]}!`);}
 else showToast("❌ Incorrect password");
 } else showToast("❌ Account not found. Sign up first.");
 };
 return(
 <div className="space-y-4">
 <div><label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 block">Phone or Email</label><input value={id} onChange={e=>setId(e.target.value)} placeholder="+234 800 000 0000" className="w-full bg-slate-100 rounded-sm px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/></div>
 <div><label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 block">Password</label>
 <div className="relative"><input type={show?"text":"password"} value={pwd} onChange={e=>setPwd(e.target.value)} onKeyDown={e=>e.key==="Enter"&&login()} placeholder="Your password" className="w-full bg-slate-100 rounded-sm px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-300 pr-12"/><button onClick={()=>setShow(p=>!p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">{show?"🙈":"👁"}</button></div>
 </div>
 <button onClick={login} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-4 rounded-sm text-sm transition-colors">🔑 Login</button>
 <div className="text-center text-sm text-slate-400">No account? <button onClick={onSignup} className="text-emerald-600 font-bold">Sign up free</button></div>
 </div>
 );
}

/* ─────────────────────────────────────────────────────────────
 SIGNUP FORM
───────────────────────────────────────────────────────────── */
function SignupForm({onSuccess, showToast, onLogin}){
 const [step,setStep]=useState(1);
 const [data,setData]=useState({name:"",phone:"",email:"",bizName:"",bizType:"",address:"",state:"",avatar:"👩🏾‍💼",password:"",confirm:""});
 const upd=(k,v)=>setData(p=>({...p,[k]:v}));
 const AVATARS=["👩🏾‍💼","👨🏾‍💼","🧕🏾","👩🏽‍🍳","👨🏽‍🍳","🛍️","🏪","💼"];
 const pwStr=(p)=>{ let s=0;if(p.length>=6)s++;if(p.length>=10)s++;if(/[A-Z]/.test(p))s++;if(/[0-9]/.test(p))s++;if(/[^A-Za-z0-9]/.test(p))s++; return [["5%","#ef4444"],["25%","#ef4444"],["50%","#f59e0b"],["75%","#3b82f6"],["100%","#10b981"]][Math.max(0,s-1)]||["5%","#ef4444"]; };
 const [pw,pwc]=pwStr(data.password);

 const finish=()=>{
 if(!data.password||data.password.length<6){showToast("❌ Password must be 6+ chars");return;}
 if(data.password!==data.confirm){showToast("❌ Passwords don't match");return;}
 const u={...data};delete u.confirm;
 save("ss_user",u);
 onSuccess(u);
 };

 return(
 <div>
 <div className="flex gap-1.5 mb-6">{[1,2,3].map(n=><div key={n} className={`flex-1 h-1 rounded-sm transition-all ${n<=step?"bg-emerald-500":"bg-slate-200"}`}/>)}</div>
 {step===1&&(
 <div className="space-y-4">
 <div><label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 block">Your Name</label><input value={data.name} onChange={e=>upd("name",e.target.value)} placeholder="e.g. Amara Okafor" className="w-full bg-slate-100 rounded-sm px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/></div>
 <div><label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 block">Phone</label><input type="tel" value={data.phone} onChange={e=>upd("phone",e.target.value)} placeholder="+234 800 000 0000" className="w-full bg-slate-100 rounded-sm px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/></div>
 <div><label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 block">Email (optional)</label><input type="email" value={data.email} onChange={e=>upd("email",e.target.value)} placeholder="you@email.com" className="w-full bg-slate-100 rounded-sm px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/></div>
 <button onClick={()=>{if(!data.name||!data.phone){showToast("❌ Name and phone required");return;}setStep(2);}} className="w-full bg-emerald-500 text-white font-black py-4 rounded-sm text-sm">Continue →</button>
 <div className="text-center text-sm text-slate-400">Have an account? <button onClick={onLogin} className="text-emerald-600 font-bold">Login</button></div>
 </div>
 )}
 {step===2&&(
 <div className="space-y-4">
 <div><label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 block">Business Name</label><input value={data.bizName} onChange={e=>upd("bizName",e.target.value)} placeholder="e.g. Amara's Store" className="w-full bg-slate-100 rounded-sm px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/></div>
 <div><label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 block">Type</label><select value={data.bizType} onChange={e=>upd("bizType",e.target.value)} className="w-full bg-slate-100 rounded-sm px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-300"><option value="">Select type…</option>{["Provision Store","Supermarket","Pharmacy","Electronics","Fashion","Food/Restaurant","Cosmetics","Hardware","Other"].map(t=><option key={t} value={t.toLowerCase()}>{t}</option>)}</select></div>
 <div><label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 block">State</label><select value={data.state} onChange={e=>upd("state",e.target.value)} className="w-full bg-slate-100 rounded-sm px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-300"><option value="">Select state…</option>{["Abia","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa","Benue","Borno","Cross River","Delta","Ebonyi","Edo","Ekiti","Enugu","FCT Abuja","Gombe","Imo","Jigawa","Kaduna","Kano","Katsina","Kebbi","Kogi","Kwara","Lagos","Nasarawa","Niger","Ogun","Ondo","Osun","Oyo","Plateau","Rivers","Sokoto","Taraba","Yobe","Zamfara"].map(s=><option key={s}>{s}</option>)}</select></div>
 <div className="flex gap-2"><button onClick={()=>setStep(1)} className="flex-1 bg-slate-100 text-slate-700 font-bold py-3.5 rounded-sm text-sm">← Back</button><button onClick={()=>{if(!data.bizName||!data.bizType){showToast("❌ Business name and type required");return;}setStep(3);}} className="flex-2 bg-emerald-500 text-white font-black py-3.5 rounded-sm text-sm flex-[2]">Continue →</button></div>
 </div>
 )}
 {step===3&&(
 <div className="space-y-4">
 <div><label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 block">Password</label><input type="password" value={data.password} onChange={e=>upd("password",e.target.value)} placeholder="Min. 6 characters" className="w-full bg-slate-100 rounded-sm px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/><div className="h-1 bg-slate-200 rounded-sm mt-2"><div style={{width:pw,background:pwc}} className="h-full rounded-sm transition-all"/></div></div>
 <div><label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5 block">Confirm Password</label><input type="password" value={data.confirm} onChange={e=>upd("confirm",e.target.value)} placeholder="Repeat password" className="w-full bg-slate-100 rounded-sm px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-300"/></div>
 <div><label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2 block">Choose Avatar</label><div className="grid grid-cols-4 gap-2">{AVATARS.map(a=><button key={a} onClick={()=>upd("avatar",a)} className={`h-14 rounded-sm text-2xl flex items-center justify-center border-2 transition-all ${data.avatar===a?"border-emerald-500 bg-emerald-50 scale-105":"border-slate-200 bg-slate-50"}`}>{a}</button>)}</div></div>
 <div className="flex gap-2"><button onClick={()=>setStep(2)} className="flex-1 bg-slate-100 text-slate-700 font-bold py-3.5 rounded-sm text-sm">← Back</button><button onClick={finish} className="flex-[2] bg-emerald-500 text-white font-black py-3.5 rounded-sm text-sm">🚀 Create Account</button></div>
 <div className="text-xs text-slate-400 text-center">By signing up you agree to our Terms. Data stored locally.</div>
 </div>
 )}
 </div>
 );
}

// Load Manrope font
if (typeof document !== "undefined" && !document.getElementById("manrope-font")) {
 const link = document.createElement("link");
 link.id = "manrope-font";
 link.rel = "stylesheet";
 link.href = "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800;900&display=swap";
 document.head.appendChild(link);
 document.body.style.fontFamily = "'Manrope', sans-serif";
}

