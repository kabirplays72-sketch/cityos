import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, Zap, ShieldAlert, FileText, Upload, Trash, 
  TrendingDown, AlertTriangle, ArrowRight, Globe, Navigation
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend 
} from 'recharts';
import AISmartComplaintGenerator from './AISmartComplaintGenerator';
import SadiqNagarEco3D from './SadiqNagarEco3D';
import AirRouteAI from './AirRouteAI';

// Authentic mapping of Indian states and existing power distribution companies (utilities)
export const INDIAN_UTILITIES: Record<string, string[]> = {
  "Delhi": [
    "BSES Rajdhani Power Limited (BRPL)",
    "BSES Yamuna Power Limited (BYPL)",
    "Tata Power Delhi Distribution Ltd (TPDDL)",
    "New Delhi Municipal Council (NDMC)"
  ],
  "Maharashtra": [
    "Maharashtra State Electricity Distribution Co. (MSEDCL / Mahadiscom)",
    "Adani Electricity Mumbai Limited",
    "Tata Power Company (Mumbai)",
    "BEST Undertaking (Mumbai)",
    "Torrent Power (Bhiwandi/Shil/Mumbra)"
  ],
  "Karnataka": [
    "Bangalore Electricity Supply Company (BESCOM)",
    "Hubli Electricity Supply Company (HESCOM)",
    "Mangalore Electricity Supply Company (MESCOM)",
    "Gulbarga Electricity Supply Company (GESCOM)",
    "Chamundeshwari Electricity Supply Corporation (CESC)"
  ],
  "Telangana": [
    "Southern Power Distribution Company of Telangana (TSSPDCL)",
    "Northern Power Distribution Company of Telangana (TSNPDCL)"
  ],
  "Tamil Nadu": [
    "Tamil Nadu Generation and Distribution Corporation (TANGEDCO)"
  ],
  "Uttar Pradesh": [
    "Uttar Pradesh Power Corporation Limited (UPPCL)",
    "Noida Power Company Limited (NPCL)",
    "Kanpur Electricity Supply Company (KESCO)",
    "Torrent Power (Agra)"
  ],
  "West Bengal": [
    "Calcutta Electric Supply Corporation (CESC)",
    "West Bengal State Electricity Distribution Co. (WBSEDCL)"
  ],
  "Gujarat": [
    "Torrent Power (Ahmedabad/Gandhinagar/Surat)",
    "Dakshin Gujarat Vij Company Ltd (DGVCL)",
    "Madhya Gujarat Vij Company Ltd (MGVCL)",
    "Paschim Gujarat Vij Company Ltd (PGVCL)",
    "Uttar Gujarat Vij Company Ltd (UGVCL)"
  ],
  "Rajasthan": [
    "Jaipur Vidyut Vitran Nigam Ltd (JVVNL)",
    "Jodhpur Vidyut Vitran Nigam Ltd (JDVVNL)",
    "Ajmer Vidyut Vitran Nigam Ltd (AVVNL)"
  ],
  "Haryana": [
    "Dakshin Haryana Bijli Vitran Nigam (DHBVN)",
    "Uttar Haryana Bijli Vitran Nigam (UHBVN)"
  ]
};

interface ApplianceConsumption {
  appliance: string;
  percentage: number;
  estimatedUnits: number;
}

interface EnergyHistoryItem {
  month: string;
  actual: number;
  expected: number;
}

interface BillAnalysisResult {
  providerName: string;
  consumerNumber: string;
  billingMonth: string;
  currentUnits: number;
  billAmount: number;
  appliancesConsumption: ApplianceConsumption[];
  energyHistory: EnergyHistoryItem[];
  tips: string[];
  deepAnalysis: string;
  energySavingPotential: string;
}

export default function CitizenDashboard() {
  // Navigation tabs (separating Bill Analyser and Complaint parts)
  const [activeDashboardTab, setActiveDashboardTab] = useState<'bill-analyser' | 'civic-hub' | 'smart-generator' | 'sadiq-3d' | 'air-route'>('bill-analyser');
  const [civicSubTab, setCivicSubTab] = useState<'quick-logger' | 'ai-generator'>('quick-logger');

  // --- Section A: AI Electricity Bill Analyser States ---
  const [billState, setBillState] = useState<string>("Delhi");
  const [billProvider, setBillProvider] = useState<string>("");
  const [uploadedBase64, setUploadedBase64] = useState<string | null>(null);
  const [uploadedMimeType, setUploadedMimeType] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<BillAnalysisResult | null>(null);
  const [loadingStep, setLoadingStep] = useState<string>("");

  const billFileInputRef = useRef<HTMLInputElement | null>(null);

  // Set default provider when state changes
  useEffect(() => {
    const providers = INDIAN_UTILITIES[billState];
    if (providers && providers.length > 0) {
      setBillProvider(providers[0]);
    }
  }, [billState]);

  // --- Section B: Civic Complaint Hub States ---
  const [civicCategory, setCivicCategory] = useState<string>('Illegal Waste Dump / Garbage Spills');
  const [civicGpsFetched, setCivicGpsFetched] = useState<boolean>(false);
  const [civicAddress, setCivicAddress] = useState<string>('Click button to fetch GPS position...');
  const [civicLatitude, setCivicLatitude] = useState<number | null>(null);
  const [civicLongitude, setCivicLongitude] = useState<number | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [civicPhoto, setCivicPhoto] = useState<string | null>(null);
  const [civicToast, setCivicToast] = useState<string | null>(null);

  const civicFileInputRef = useRef<HTMLInputElement | null>(null);

  // Grievance Registry
  const [tickets, setTickets] = useState([
    {
      id: 'TICKET-101',
      category: 'STREETLIGHT FAILURE',
      status: 'IN PROGRESS',
      severity: 'MEDIUM',
      description: 'Streetlight completely dark for 3 successive nights. Security concern reported.',
      date: '2026-07-06 14:30',
      dept: 'MUNICIPAL CORPORATION OFFICE',
      eta: '24 HOURS',
      photo: null as string | null,
      coordinates: { lat: 12.9716, lng: 77.6046 } as { lat: number; lng: number } | null,
      timestamp: '2026-07-06T14:30:00Z'
    }
  ]);

  // --- Handlers for AI Bill Analyser ---
  const handleBillFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processBillFile(files[0]);
    }
  };

  const processBillFile = (file: File) => {
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type.toLowerCase()) && !file.name.endsWith('.pdf')) {
      alert("❌ Unsupported format. Please upload a PDF or an Image (JPG, PNG, WEBP) of your electricity bill.");
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      alert("❌ File size is too large. Please upload a bill file smaller than 15MB.");
      return;
    }

    setUploadedFileName(file.name);
    setUploadedMimeType(file.type || 'application/pdf');

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      setUploadedBase64(base64String);
      setAnalysisError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleRunBillAnalysis = async () => {
    if (!uploadedBase64) {
      alert("Please upload a PDF or Image of your electricity bill.");
      return;
    }

    setIsAnalyzing(true);
    setAnalysisError(null);
    setLoadingStep("Ingesting electricity bill file...");

    const steps = [
      "Ingesting electricity bill file...",
      "Executing intelligent server-side OCR scans...",
      "Analyzing pricing slabs, fixed costs, and PPAC charges...",
      "Determining peak appliance-level thermal footprint...",
      "Generating expected consumption saving trajectories..."
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      if (currentStep < steps.length) {
        setLoadingStep(steps[currentStep]);
      }
    }, 800);

    try {
      const response = await fetch("/api/analyze-bill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileBase64: uploadedBase64,
          mimeType: uploadedMimeType,
          state: billState,
          provider: billProvider,
          isDemo: false
        })
      });

      clearInterval(interval);

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to analyze bill document.");
      }

      const result: BillAnalysisResult = await response.json();
      setAnalysisResult(result);

    } catch (err: any) {
      console.error(err);
      setAnalysisError(err.message || "An unexpected error occurred during AI analysis. Ensure the file contains a legible domestic utility bill or use the Demo mode.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // --- Handlers for Civic Complaint Hub ---
  const handlePresetClick = (type: 'pothole' | 'water' | 'trash') => {
    if (type === 'pothole') {
      setCivicCategory('Roads & Potholes');
      setCivicAddress('GPS Coordinates: 12.971600° N, 77.594600° E — Residency Road, Ward 152, Shantala Nagar, Bengaluru');
      setCivicLatitude(12.971600);
      setCivicLongitude(77.594600);
      setCivicPhoto('pothole_preset');
    } else if (type === 'water') {
      setCivicCategory('Water Leakage');
      setCivicAddress('GPS Coordinates: 19.017800° N, 72.847800° E — Dadar Circle, Mumbai, Maharashtra');
      setCivicLatitude(19.017800);
      setCivicLongitude(72.847800);
      setCivicPhoto('water_preset');
    } else {
      setCivicCategory('Illegal Waste Dump / Garbage Spills');
      setCivicAddress('GPS Coordinates: 17.361600° N, 78.474700° E — Charminar Road, Pathar Gatti, Hyderabad');
      setCivicLatitude(17.361600);
      setCivicLongitude(78.474700);
      setCivicPhoto('trash_preset');
    }
    setCivicGpsFetched(true);
    triggerCivicToast('Simulated preset photo loaded successfully!');
  };

  const handleFetchCurrentGPS = () => {
    setIsLocating(true);
    setCivicAddress("🛰️ Satellites matching lock... Fetching accurate GPS coordinates");
    triggerCivicToast("🛰️ Location lock requested. Checking GPS receiver...");

    const fetchAddressAndSet = async (lat: number, lng: number, isIp: boolean = false) => {
      setCivicLatitude(lat);
      setCivicLongitude(lng);
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`, {
          headers: { 'Accept-Language': 'en' }
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.display_name) {
            setCivicAddress(`GPS Coordinates: ${lat}° N, ${lng}° E — ${data.display_name}`);
            setCivicGpsFetched(true);
            setIsLocating(false);
            triggerCivicToast(isIp ? "📍 IP-based location and address synchronized!" : "🛰️ High-accuracy GPS & address synchronized!");
            return;
          }
        }
      } catch (err) {
        console.error("Reverse geocoding address lookup error:", err);
      }
      setCivicAddress(`GPS Coordinates: ${lat}° N, ${lng}° E — Geolocated Area`);
      setCivicGpsFetched(true);
      setIsLocating(false);
      triggerCivicToast(isIp ? "📍 IP-based location successfully synchronized!" : "🛰️ High-accuracy GPS coordinates successfully synchronized!");
    };

    const fetchIPFallback = async () => {
      triggerCivicToast("🌐 Connecting to network IP geolocation cell...");
      try {
        const res = await fetch('https://ipapi.co/json/');
        if (res.ok) {
          const data = await res.json();
          if (data && data.latitude && data.longitude) {
            const lat = parseFloat(data.latitude.toFixed(6));
            const lng = parseFloat(data.longitude.toFixed(6));
            const address = [data.city, data.region, data.country_name].filter(Boolean).join(", ") || "IP Geolocated Area";
            setCivicLatitude(lat);
            setCivicLongitude(lng);
            setCivicAddress(`GPS Coordinates: ${lat}° N, ${lng}° E — ${address}`);
            setCivicGpsFetched(true);
            setIsLocating(false);
            triggerCivicToast("🌐 Network IP-based location successfully synchronized!");
            return;
          }
        }
      } catch (ipErr) {
        console.error("IP Geolocation fallback failed:", ipErr);
      }
      setIsLocating(false);
      setCivicGpsFetched(false);
      setCivicAddress("Error: Unable to determine location automatically. Enter manually.");
      triggerCivicToast("❌ Unable to determine location automatically. Please enter your location manually.");
    };

    if (!navigator.geolocation) {
      fetchIPFallback();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = parseFloat(position.coords.latitude.toFixed(6));
        const lng = parseFloat(position.coords.longitude.toFixed(6));
        fetchAddressAndSet(lat, lng);
      },
      (highAccError) => {
        console.warn("High accuracy geolocation failed. Retrying with lower accuracy...", highAccError);
        triggerCivicToast("🛰️ Satellite lock timeout. Retrying with cell-tower accuracy...");
        
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const lat = parseFloat(position.coords.latitude.toFixed(6));
            const lng = parseFloat(position.coords.longitude.toFixed(6));
            fetchAddressAndSet(lat, lng);
          },
          (lowAccError) => {
            console.error("Low accuracy geolocation also failed. Falling back to IP Geolocation...", lowAccError);
            fetchIPFallback();
          },
          {
            enableHighAccuracy: false,
            timeout: 10000,
            maximumAge: 30000
          }
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 0
      }
    );
  };

  const validateAndLoadCivicFile = (file: File) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const maxSizeBytes = 10 * 1024 * 1024; // 10 MB

    const fileType = file.type.toLowerCase();
    const fileName = file.name.toLowerCase();
    const isAllowedExt = fileName.endsWith('.jpg') || fileName.endsWith('.jpeg') || fileName.endsWith('.png') || fileName.endsWith('.webp');
    const isAllowedMime = allowedTypes.includes(fileType);

    if (!isAllowedMime && !isAllowedExt) {
      triggerCivicToast("❌ Invalid file type. Only JPG, JPEG, PNG, and WEBP are supported.");
      return;
    }

    if (file.size > maxSizeBytes) {
      triggerCivicToast("❌ File size exceeds 10MB limit.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setCivicPhoto(reader.result as string);
      triggerCivicToast("Custom incident photo loaded successfully!");
    };
    reader.readAsDataURL(file);
  };

  const handleCivicPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      validateAndLoadCivicFile(files[0]);
    }
  };

  const handleCivicContainerClick = () => {
    if (civicFileInputRef.current) {
      civicFileInputRef.current.value = '';
      civicFileInputRef.current.click();
    }
  };

  const triggerCivicToast = (msg: string) => {
    setCivicToast(msg);
    setTimeout(() => setCivicToast(null), 3000);
  };

  const handleSubmitCivicComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!civicGpsFetched) {
      triggerCivicToast('Error: Please click [GET MY GPS] before submitting!');
      return;
    }

    const newTicketId = `TICKET-${Math.floor(102 + Math.random() * 800)}`;
    const isCustom = civicPhoto && !civicPhoto.endsWith('_preset') && !['pothole_preset', 'water_preset', 'trash_preset'].includes(civicPhoto);
    const customDesc = isCustom
      ? `Custom user-uploaded photo incident report at location: ${civicAddress}. High-precision GPS coordinates verified.`
      : `Preset-assisted incident report at location: ${civicAddress}. Automated CV analysis dispatch initialized.`;

    const newTicket = {
      id: newTicketId,
      category: civicCategory.toUpperCase(),
      status: 'IN PROGRESS' as const,
      severity: 'HIGH' as const,
      description: customDesc,
      date: new Date().toISOString().replace('T', ' ').slice(0, 16),
      dept: 'MUNICIPAL CO-OP COMMAND DISPATCH',
      eta: '4 HOURS',
      photo: civicPhoto,
      coordinates: civicLatitude && civicLongitude ? { lat: civicLatitude, lng: civicLongitude } : null,
      timestamp: new Date().toISOString()
    };

    setTickets([newTicket, ...tickets]);
    triggerCivicToast(`Complaint ${newTicketId} logged and dispatched to regional engineer!`);
  };

  // Bridging Civic complaints list with AI Smart Generator tab
  const [prefilledCivicIssue, setPrefilledCivicIssue] = useState<{
    category: string;
    description: string;
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    address: string;
  } | null>(null);

  const handleDetailedDispatchTrigger = (ticket: typeof tickets[0]) => {
    setPrefilledCivicIssue({
      category: ticket.category,
      description: ticket.description,
      priority: ticket.severity as 'HIGH' | 'MEDIUM' | 'LOW',
      address: ticket.coordinates ? `Lat: ${ticket.coordinates.lat}, Lng: ${ticket.coordinates.lng}` : 'Coordinates Verified'
    });
    setActiveDashboardTab('civic-hub');
    setCivicSubTab('ai-generator');
    triggerCivicToast("⚡ Ticket context successfully bridged to AI Smart Generator!");
  };

  // Find top consuming appliance for highlights
  const topAppliance = analysisResult?.appliancesConsumption?.reduce((prev, current) => 
    (prev.percentage > current.percentage) ? prev : current
  );

  return (
    <div className="space-y-6" id="dashboard-container">
      
      {/* Dynamic Navigation Tabs to completely separate the Bill part and Complaint part */}
      <div className="flex flex-wrap border-b-4 border-black font-sans text-xs font-black uppercase tracking-wider bg-[#EDE7F6] p-1 gap-1 select-none" id="tabs-navigation">
        <button
          onClick={() => setActiveDashboardTab('bill-analyser')}
          className={`px-4 py-3 flex items-center gap-1.5 transition cursor-pointer ${
            activeDashboardTab === 'bill-analyser'
              ? 'bg-[#1A237E] text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
              : 'hover:bg-slate-200 text-slate-700'
          }`}
          id="tab-bill-analyser"
        >
          <FileText className="w-4 h-4 text-orange-400" />
          AI Electricity Bill Analyser
        </button>

        <button
          onClick={() => setActiveDashboardTab('civic-hub')}
          className={`px-4 py-3 flex items-center gap-1.5 transition cursor-pointer ${
            activeDashboardTab === 'civic-hub'
              ? 'bg-[#1A237E] text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
              : 'hover:bg-slate-200 text-slate-700'
          }`}
          id="tab-civic-hub"
        >
          <ShieldAlert className="w-4 h-4 text-orange-400" />
          Civic Grievance & AI Generator Hub
        </button>

        <button
          onClick={() => setActiveDashboardTab('air-route')}
          className={`px-4 py-3 flex items-center gap-1.5 transition cursor-pointer ${
            activeDashboardTab === 'air-route'
              ? 'bg-[#1A237E] text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
              : 'hover:bg-slate-200 text-slate-700'
          }`}
          id="tab-air-route"
        >
          <Navigation className="w-4 h-4 text-cyan-500 animate-pulse" />
          AirRoute AI Path Planner
        </button>

        <button
          onClick={() => setActiveDashboardTab('sadiq-3d')}
          className={`px-4 py-3 flex items-center gap-1.5 transition cursor-pointer ${
            activeDashboardTab === 'sadiq-3d'
              ? 'bg-[#1A237E] text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
              : 'hover:bg-slate-200 text-slate-700'
          }`}
          id="tab-sadiq-3d"
        >
          <Globe className="w-4 h-4 text-green-500 animate-spin-slow" />
          Eco 3D Map & CarbonQuest League
        </button>
      </div>

      {/* RENDER ACTIVE TAB */}
      {activeDashboardTab === 'bill-analyser' ? (
        
        /* TAB 1: AI ELECTRICITY BILL ANALYSER */
        <div className="space-y-6 animate-fadeIn" id="bill-analyser-view">
          
          {/* Header Description banner */}
          <div className="bg-slate-100 border-4 border-black p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="space-y-1">
              <h2 className="text-lg font-black uppercase text-black font-sans flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                AI Electricity Bill Analyser
              </h2>
              <p className="text-xs text-slate-600 max-w-4xl font-semibold leading-relaxed">
                Upload any Indian household electricity bill PDF or image. Our AI deeply parses energy billing variables, calculates cost drivers, highlights appliance-level draw-down spikes, and projects standard vs. saving-assisted consumption.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* INPUT PANEL: Left (takes 4 cols) */}
            <div className="lg:col-span-4 bg-white border-4 border-black p-5 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4">
              
              <div className="border-b-2 border-black pb-2">
                <h3 className="text-xs font-black uppercase tracking-wider text-black font-mono">
                  State & Utility Provider Setup
                </h3>
              </div>

              <div className="space-y-3 font-mono text-xs font-bold">
                
                {/* State Dropdown */}
                <div>
                  <label className="text-[9px] font-black text-slate-500 uppercase block mb-1">State Zone</label>
                  <select
                    value={billState}
                    onChange={(e) => setBillState(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border-2 border-black text-xs font-black text-black outline-none focus:bg-white"
                  >
                    {Object.keys(INDIAN_UTILITIES).map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                {/* Provider Dropdown (filtered based on State) */}
                <div>
                  <label className="text-[9px] font-black text-slate-500 uppercase block mb-1">Utility Distribution Co.</label>
                  <select
                    value={billProvider}
                    onChange={(e) => setBillProvider(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border-2 border-black text-xs font-black text-black outline-none focus:bg-white truncate"
                  >
                    {INDIAN_UTILITIES[billState]?.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                {/* PDF/Image Bill Uploader */}
                <div>
                  <label className="text-[9px] font-black text-slate-500 uppercase block mb-1">Upload Bill Document</label>
                  
                  <input
                    type="file"
                    ref={billFileInputRef}
                    accept="application/pdf, image/*"
                    className="hidden"
                    onChange={handleBillFileChange}
                  />

                  <div 
                    onClick={() => billFileInputRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const files = e.dataTransfer.files;
                      if (files && files.length > 0) {
                        processBillFile(files[0]);
                      }
                    }}
                    className="border-2 border-dashed border-black bg-slate-50 p-6 text-center text-xs text-slate-400 relative rounded-none select-none hover:bg-slate-100/50 transition cursor-pointer flex flex-col items-center justify-center gap-2"
                  >
                    <Upload className="w-6 h-6 text-slate-500" />
                    {uploadedFileName ? (
                      <div className="space-y-1">
                        <p className="text-[10px] font-black uppercase text-green-700 truncate max-w-[200px]">✓ {uploadedFileName}</p>
                        <p className="text-[8px] text-slate-500">MIME: {uploadedMimeType}</p>
                      </div>
                    ) : (
                      <div className="space-y-0.5">
                        <p className="text-[10px] font-black uppercase text-black">Drag & Drop Electricity Bill</p>
                        <p className="text-[8px] text-slate-400">PDF, JPG, PNG or WEBP (Max 15MB)</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Clear uploaded button */}
                {uploadedFileName && (
                  <button
                    onClick={() => {
                      setUploadedFileName(null);
                      setUploadedBase64(null);
                      setUploadedMimeType(null);
                    }}
                    className="w-full py-1 bg-red-100 hover:bg-red-200 border border-red-400 text-red-800 text-[9px] font-black uppercase flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Trash className="w-3.5 h-3.5" />
                    Clear Attached File
                  </button>
                )}

                {/* Analyze Button */}
                <button
                  onClick={handleRunBillAnalysis}
                  disabled={isAnalyzing}
                  className="w-full py-3 bg-[#1A237E] hover:bg-indigo-950 text-white text-xs font-black uppercase tracking-wider border-2 border-black transition shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] cursor-pointer select-none flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  {isAnalyzing ? 'Scanning Electricity Bill...' : 'Analyze Bill with GenAI'}
                </button>

              </div>
            </div>

            {/* RESULTS PANEL: Right (takes 8 cols) */}
            <div className="lg:col-span-8 space-y-6">

              {isAnalyzing ? (
                /* LOADING STATE */
                <div className="bg-white border-4 border-black p-10 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4 text-center">
                  <div className="w-12 h-12 border-4 border-[#1A237E] border-t-yellow-400 rounded-full animate-spin mx-auto" />
                  <h3 className="text-sm font-black uppercase font-sans text-black mt-2">
                    {loadingStep}
                  </h3>
                  <div className="w-48 bg-slate-100 h-1.5 border border-black rounded-none mx-auto overflow-hidden">
                    <div className="bg-yellow-400 h-full animate-pulse w-full" />
                  </div>
                  <p className="text-[10px] text-slate-400 font-mono font-bold uppercase">
                    AI models are reading layout structures & extracting tariff matrices...
                  </p>
                </div>

              ) : analysisError ? (
                /* ERROR STATE */
                <div className="bg-white border-4 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-3">
                  <div className="flex items-center gap-2 border-b-2 border-black pb-2">
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                    <h3 className="text-xs font-black uppercase font-mono text-black">
                      AI Ingestion Pipeline Obstruction
                    </h3>
                  </div>
                  <p className="text-xs font-bold font-mono text-red-600 leading-relaxed">
                    {analysisError}
                  </p>
                </div>

              ) : analysisResult ? (
                /* LOADED ANALYSIS REPORT */
                <div className="space-y-6">
                  
                  {/* Top Stats Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    
                    {/* Bill Cost */}
                    <div className="bg-white border-4 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                      <span className="text-[8px] font-mono font-black text-slate-500 uppercase block">AI AUDITED TOTAL</span>
                      <p className="text-2xl font-black text-green-700">₹{analysisResult.billAmount}</p>
                      <span className="text-[8px] font-mono bg-green-50 text-green-700 border border-green-300 font-black uppercase px-1 px-1.5 py-0.5 rounded block mt-1 w-max">
                        Audit Certified
                      </span>
                    </div>

                    {/* Energy Consumed */}
                    <div className="bg-white border-4 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                      <span className="text-[8px] font-mono font-black text-slate-500 uppercase block">ENERGY CONSUMPTION</span>
                      <p className="text-2xl font-black text-orange-600">{analysisResult.currentUnits} <span className="text-xs font-black uppercase text-slate-600">kWh</span></p>
                      <span className="text-[8px] font-mono bg-orange-50 text-orange-600 border border-orange-300 font-black uppercase px-1 px-1.5 py-0.5 rounded block mt-1 w-max">
                        Domestic Tariff Zone
                      </span>
                    </div>

                    {/* Saving Potential */}
                    <div className="bg-[#FFFDE7] border-4 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                      <span className="text-[8px] font-mono font-black text-slate-500 uppercase block">SAVINGS POTENTIAL</span>
                      <p className="text-2xl font-black text-[#1A237E] flex items-center gap-1">
                        <TrendingDown className="w-5 h-5 text-emerald-600" />
                        {analysisResult.energySavingPotential.split(' ')[0]}
                      </p>
                      <span className="text-[8px] font-mono bg-[#FFF59D] text-slate-800 border border-yellow-400 font-black uppercase px-1.5 py-0.5 rounded block mt-1 w-max">
                        Action Required
                      </span>
                    </div>

                  </div>

                  {/* Summary & Metadata Box */}
                  <div className="bg-white border-4 border-black p-5 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4">
                    
                    <div className="flex flex-wrap justify-between items-center border-b border-black/10 pb-2 gap-2">
                      <h4 className="text-xs font-black text-black uppercase font-mono tracking-tight">
                        🧾 Bill Document Metadata
                      </h4>
                      <div className="flex gap-4 font-mono text-[9px] font-bold text-slate-500">
                        <span>PROVIDER: <strong className="text-black">{analysisResult.providerName}</strong></span>
                        <span>ACCOUNT: <strong className="text-black">{analysisResult.consumerNumber}</strong></span>
                        <span>PERIOD: <strong className="text-black">{analysisResult.billingMonth}</strong></span>
                      </div>
                    </div>

                    <div className="p-3 bg-slate-50 border border-slate-300 text-[11px] font-mono font-bold leading-relaxed text-slate-800 text-justify">
                      <strong>AI DEEP DIAGNOSIS & TARIFF ANALYSIS:</strong> {analysisResult.deepAnalysis}
                    </div>

                  </div>

                  {/* ENERGY CONSUMPTION CHART (ACTUAL VS EXPECTED) */}
                  <div className="bg-white border-4 border-black p-5 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-3">
                    
                    <div className="border-b-2 border-black pb-2 flex justify-between items-center">
                      <h3 className="text-xs font-black uppercase tracking-wider text-black font-mono flex items-center gap-1.5">
                        <TrendingDown className="w-4 h-4 text-[#1A237E]" />
                        Monthly Energy Trajectory comparison (Actual vs Expected)
                      </h3>
                      <span className="text-[8px] font-mono font-black bg-emerald-100 text-emerald-800 border border-emerald-400 px-1.5 py-0.5 uppercase">
                        Measures Applied Output
                      </span>
                    </div>

                    <p className="text-[10px] text-slate-500 font-semibold leading-relaxed font-sans">
                      This graph demonstrates your actual power consumption (kWh) over the last 6 months compared directly to an expected trajectory once suggested energy conservation and BLDC/inverter modifications are applied.
                    </p>

                    <div className="h-64 w-full pt-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={analysisResult.energyHistory}
                          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#EF5350" stopOpacity={0.2}/>
                              <stop offset="95%" stopColor="#EF5350" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="colorExpected" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#4CAF50" stopOpacity={0.2}/>
                              <stop offset="95%" stopColor="#4CAF50" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                          <XAxis 
                            dataKey="month" 
                            stroke="#000" 
                            tick={{ fontSize: 9, fontFamily: 'monospace', fontWeight: 'bold' }} 
                          />
                          <YAxis 
                            stroke="#000" 
                            tick={{ fontSize: 9, fontFamily: 'monospace', fontWeight: 'bold' }}
                          />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#fff', border: '2px solid #000', fontFamily: 'monospace', fontSize: 10, fontWeight: 'bold' }} 
                          />
                          <Legend 
                            wrapperStyle={{ fontSize: 10, fontFamily: 'monospace', fontWeight: 'bold', paddingTop: 10 }}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="actual" 
                            name="Actual Consumption (kWh)" 
                            stroke="#E53935" 
                            strokeWidth={3}
                            fillOpacity={1} 
                            fill="url(#colorActual)" 
                          />
                          <Area 
                            type="monotone" 
                            dataKey="expected" 
                            name="Optimized AI Target (kWh)" 
                            stroke="#4CAF50" 
                            strokeWidth={3}
                            fillOpacity={1} 
                            fill="url(#colorExpected)" 
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>

                  </div>

                  {/* APPLIANCES AND BREAKDOWN SECTION */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Appliance Breakdown (Which consumes the most) */}
                    <div className="bg-white border-4 border-black p-5 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4">
                      
                      <div className="border-b-2 border-black pb-2">
                        <h3 className="text-xs font-black uppercase tracking-wider text-black font-mono">
                          ⚡ Appliance Load Diagnostics
                        </h3>
                      </div>

                      <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">
                        Estimated distribution of monthly electricity units based on typical residential consumer profiles in your state zone:
                      </p>

                      <div className="space-y-3 font-mono text-[9px] font-bold">
                        {analysisResult.appliancesConsumption.map((item, idx) => (
                          <div key={idx} className="space-y-1">
                            <div className="flex justify-between text-[10px]">
                              <span className="text-black uppercase">{item.appliance}</span>
                              <span className="text-[#1A237E]">{item.percentage}% ({item.estimatedUnits} kWh)</span>
                            </div>
                            <div className="w-full bg-slate-100 h-2 border border-black rounded-none overflow-hidden">
                              <div 
                                className={`h-full ${idx === 0 ? 'bg-red-500' : idx < 3 ? 'bg-yellow-500' : 'bg-green-500'}`} 
                                style={{ width: `${item.percentage}%` }} 
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Top Cost Driver Alert Badge */}
                      {topAppliance && (
                        <div className="p-3 bg-red-50 border-2 border-red-300 text-[10px] font-bold font-mono text-red-900 space-y-1">
                          <div className="flex items-center gap-1.5">
                            <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
                            <span className="uppercase font-black text-red-700">PRIMARY COST DRIVER</span>
                          </div>
                          <p>
                            <strong>{topAppliance.appliance}</strong> consumes <strong>{topAppliance.percentage}%</strong> of your bill. Raising its temperature, using smart timers, or upgrading to energy efficient units yields the highest potential for bill cuts.
                          </p>
                        </div>
                      )}

                    </div>

                    {/* Actionable Energy Saving Tips */}
                    <div className="bg-white border-4 border-black p-5 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4">
                      
                      <div className="border-b-2 border-black pb-2">
                        <h3 className="text-xs font-black uppercase tracking-wider text-black font-mono">
                          💡 AI-Recommended Conservation Tips
                        </h3>
                      </div>

                      <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">
                        Implement these smart measures immediately to bring down your consumption, protect your appliances, and sliding back into lower tariff slabs:
                      </p>

                      <div className="space-y-2.5">
                        {analysisResult.tips.map((tip, idx) => (
                          <div key={idx} className="flex gap-2.5 items-start">
                            <span className="bg-amber-100 border border-yellow-500 text-yellow-800 text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                              {idx + 1}
                            </span>
                            <p className="text-[11px] font-bold font-mono text-slate-700 leading-relaxed text-justify">
                              {tip}
                            </p>
                          </div>
                        ))}
                      </div>

                    </div>

                  </div>

                </div>
              ) : (
                /* INITIAL EMPTY ILLUSTRATION */
                <div className="bg-white border-4 border-black p-10 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] text-center space-y-4">
                  <span className="text-5xl block animate-bounce-slow">⚡</span>
                  <h3 className="text-sm font-black uppercase font-mono text-black">
                    Awaiting Bill Document Ingestion
                  </h3>
                  <p className="text-xs text-slate-500 font-semibold max-w-md mx-auto leading-relaxed">
                    Choose your Indian region, select your electrical utility provider, and drop in a copy of your utility bill to generate a deep-analysis saving assessment graph.
                  </p>
                </div>
              )}

            </div>

          </div>

        </div>

      ) : activeDashboardTab === 'civic-hub' ? (
        
        /* COMBINED CIVIC COMPLAINT & AI GENERATOR SECTION */
        <div className="space-y-6 animate-fadeIn" id="civic-hub-view">
          
          <div className="bg-slate-100 border-4 border-black p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] space-y-1">
            <h2 className="text-lg font-black uppercase text-black font-sans flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-red-500" />
              Civic Complaint & AI Generator Hub
            </h2>
            <p className="text-xs text-slate-600 max-w-4xl font-semibold leading-relaxed">
              Track physical public structural hazards, log quick grievances, or leverage advanced AI algorithms to generate formal legal complaint dossiers and SLA dispatches.
            </p>
          </div>

          {/* Sub-tab Navigation Switcher */}
          <div className="flex border-b-4 border-black font-sans text-xs font-black uppercase bg-slate-200 p-1 gap-2 select-none">
            <button
              onClick={() => setCivicSubTab('quick-logger')}
              className={`px-4 py-2.5 transition cursor-pointer font-bold border-2 border-black ${
                civicSubTab === 'quick-logger'
                  ? 'bg-black text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                  : 'hover:bg-slate-300 text-slate-700 bg-white'
              }`}
            >
              📋 Quick Grievance & Live Registry
            </button>
            <button
              onClick={() => setCivicSubTab('ai-generator')}
              className={`px-4 py-2.5 transition cursor-pointer font-bold border-2 border-black ${
                civicSubTab === 'ai-generator'
                  ? 'bg-black text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                  : 'hover:bg-slate-300 text-slate-700 bg-white'
              }`}
            >
              🤖 AI Smart Complaint Generator & SLA Dossier
            </button>
          </div>

          {civicSubTab === 'quick-logger' ? (
            /* Original Sub-tab A: Reporting Hazards & Live Registry */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left Column: Report Civic Form */}
              <div className="lg:col-span-6 bg-white border-4 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4">
                <div className="border-b-2 border-black pb-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-black font-mono flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-red-500" />
                    Report New Local Hazard
                  </h3>
                </div>

                <form onSubmit={handleSubmitCivicComplaint} className="space-y-4 text-xs font-bold font-mono">
                  
                  <div>
                    <label className="text-[9px] font-black text-slate-500 uppercase block mb-1">Hazard Category</label>
                    <select
                      value={civicCategory}
                      onChange={(e) => setCivicCategory(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border-2 border-black focus:bg-white outline-none"
                    >
                      <option value="Illegal Waste Dump / Garbage Spills">Illegal Waste Dump / Garbage Spills</option>
                      <option value="Roads & Potholes">Roads & Potholes</option>
                      <option value="Water Leakage">Water Leakage</option>
                      <option value="Broken Streetlight">Broken Streetlight</option>
                    </select>
                  </div>

                  {/* Demo presets */}
                  <div className="space-y-1">
                    <span className="text-[9px] font-black text-slate-400 uppercase block">Simulate Preset Incident (Quick Test)</span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handlePresetClick('pothole')}
                        className="px-2.5 py-1 bg-white border border-black hover:bg-slate-50 text-[10px] uppercase shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] cursor-pointer select-none flex items-center gap-1 font-mono"
                      >
                        📸 Pothole
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePresetClick('water')}
                        className="px-2.5 py-1 bg-white border border-black hover:bg-slate-50 text-[10px] uppercase shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] cursor-pointer select-none flex items-center gap-1 font-mono"
                      >
                        📸 Water Leak
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePresetClick('trash')}
                        className="px-2.5 py-1 bg-white border border-black hover:bg-slate-50 text-[10px] uppercase shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] cursor-pointer select-none flex items-center gap-1 font-mono"
                      >
                        📸 Garbage Pile
                      </button>
                    </div>
                  </div>

                  {/* Hidden File Upload */}
                  <input
                    type="file"
                    ref={civicFileInputRef}
                    accept="image/jpeg, image/jpg, image/png, image/webp"
                    className="hidden"
                    onChange={handleCivicPhotoUpload}
                  />

                  {/* File Drop Slots */}
                  <div 
                    onClick={handleCivicContainerClick}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const files = e.dataTransfer.files;
                      if (files && files.length > 0) {
                        validateAndLoadCivicFile(files[0]);
                      }
                    }}
                    className="border-2 border-dashed border-black bg-slate-50 p-6 text-center text-xs text-slate-400 relative rounded-none select-none hover:bg-slate-100/50 transition cursor-pointer"
                  >
                    {civicPhoto ? (
                      <div className="space-y-2 flex flex-col items-center justify-center">
                        <span className="text-green-700 font-bold block text-[10px]">✓Snap Ingested Successfully</span>
                        {civicPhoto.startsWith('data:image/') ? (
                          <div className="border border-black p-0.5 bg-white">
                            <img src={civicPhoto} className="max-h-24 max-w-full object-contain" alt="Snap preview" />
                          </div>
                        ) : (
                          <p className="text-[10px] text-slate-500 font-bold uppercase">
                            Preset: {civicPhoto === 'pothole_preset' ? 'Road pothole simulation' : civicPhoto === 'water_preset' ? 'Water overflow simulation' : 'Municipal garbage waste'}
                          </p>
                        )}
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setCivicPhoto(null);
                            }}
                            className="px-2 py-0.5 bg-red-600 text-white text-[9px] font-black uppercase border border-black hover:bg-red-700 transition shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                          >
                            Remove
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCivicContainerClick();
                            }}
                            className="px-2 py-0.5 bg-green-600 text-white text-[9px] font-black uppercase border border-black hover:bg-green-700 transition shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                          >
                            Replace
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-1.5">
                        <span className="text-xl">📤</span>
                        <p className="text-[10px] font-black uppercase text-black">Upload Hazard Photo or Drag Here</p>
                        <p className="text-[8px] text-slate-400">JPG, JPEG, PNG, or WEBP (Max 10MB)</p>
                      </div>
                    )}
                  </div>

                  {/* GPS Verification Box */}
                  <div className="border-2 border-black bg-slate-50 p-3 space-y-2">
                    <div className="flex justify-between items-center border-b border-slate-200 pb-1.5">
                      <span className="text-[9px] uppercase font-bold text-slate-500 font-mono">Automatic GPS Pinpointing</span>
                      <button
                        type="button"
                        disabled={isLocating}
                        onClick={handleFetchCurrentGPS}
                        className={`px-2.5 py-1 bg-white hover:bg-slate-100 border border-black text-[9px] uppercase font-black cursor-pointer shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:scale-95 select-none ${isLocating ? 'opacity-70' : ''}`}
                      >
                        {isLocating ? '📍 Pinpointing...' : '📍 Get My GPS'}
                      </button>
                    </div>
                    <div className="text-[10px] text-slate-700 leading-relaxed font-mono font-bold">
                      {civicAddress}
                    </div>
                  </div>

                  {/* Submit button */}
                  <button
                    type="submit"
                    className="w-full py-3 bg-[#1A237E] hover:bg-indigo-950 text-white text-xs font-black uppercase tracking-wider border-2 border-black transition shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] cursor-pointer select-none flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4 text-yellow-400 animate-spin" />
                    File Service Complaint Ticket
                  </button>

                  {civicToast && (
                    <div className="p-2.5 bg-yellow-400 text-black text-[10px] font-black text-center border border-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] animate-bounce">
                      {civicToast}
                    </div>
                  )}

                </form>
              </div>

              {/* Right Column: Live Grievance Registry */}
              <div className="lg:col-span-6 bg-white border-4 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4">
                
                <div className="border-b-2 border-black pb-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-black font-mono">
                    Live Grievance Registry & Dispatch
                  </h3>
                </div>

                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                  {tickets.map((t) => (
                    <div key={t.id} className="border-2 border-black p-3 bg-slate-50 hover:bg-white transition space-y-3 relative shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                      
                      <div className="flex items-start justify-between flex-wrap gap-2 border-b border-black/10 pb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-black text-black bg-yellow-300 border border-black px-1.5 py-0.5 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                            {t.id}
                          </span>
                          <span className="text-[9px] font-mono bg-white border border-black px-1.5 py-0.5 font-bold uppercase text-slate-700">
                            {t.category}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] bg-sky-100 border border-sky-400 px-1.5 py-0.5 font-mono font-black text-sky-800 animate-pulse">
                            {t.status}
                          </span>
                          <span className="text-[9px] font-black uppercase font-mono text-red-600 pl-1">
                            Severity: {t.severity}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs font-bold text-slate-800 leading-relaxed font-sans">{t.description}</p>

                      <div className="pt-2 border-t border-black/10 flex flex-wrap items-center justify-between gap-2 font-mono text-[9px] text-slate-500 font-bold select-none">
                        <span>{t.date}</span>
                        <button
                          onClick={() => handleDetailedDispatchTrigger(t)}
                          className="px-2 py-1 bg-white hover:bg-slate-100 border border-black text-black text-[9px] font-black uppercase flex items-center gap-1 cursor-pointer shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                        >
                          <Sparkles className="w-3 h-3 text-orange-500" />
                          AI Detailed Dispatch
                          <ArrowRight className="w-2.5 h-2.5 text-black" />
                        </button>
                      </div>

                      {/* Ticket Details Panel block inside the card */}
                      <div className="border border-black bg-white p-2 text-[9px] font-mono leading-relaxed space-y-2">
                        <div className="flex justify-between border-b border-slate-100 pb-1">
                          <span className="text-slate-400">TICKET DETAILS: {t.id}</span>
                          <span className="text-[#FF5722] font-black font-sans">ETA: {t.eta}</span>
                        </div>
                        <p className="text-slate-500">DEPARTMENT: {t.dept}</p>
                        {t.photo && (
                          <div className="my-2 flex justify-center bg-slate-50 border border-black p-1">
                            {t.photo.startsWith('data:image/') ? (
                              <img src={t.photo} className="max-h-24 max-w-full object-contain border border-black" alt="Attached proof" />
                            ) : (
                              <span className="text-[9px] text-slate-500 font-bold uppercase p-1">
                                Attached preset: {t.photo === 'pothole_preset' ? 'Pothole proof' : t.photo === 'water_preset' ? 'Drainage leak proof' : 'Trash spill proof'}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                    </div>
                  ))}
                </div>

              </div>

            </div>
          ) : (
            /* Original Sub-tab B: AI Smart Complaint Generator Component */
            <div id="smart-generator-view" className="animate-fadeIn">
              <AISmartComplaintGenerator 
                initialCategory={prefilledCivicIssue?.category}
                initialDescription={prefilledCivicIssue?.description}
                initialPriority={prefilledCivicIssue?.priority}
                initialAddress={prefilledCivicIssue?.address}
              />
            </div>
          )}

        </div>

      ) : activeDashboardTab === 'air-route' ? (
        
        /* TAB 3: AIRROUTE AI PATH PLANNER */
        <div id="air-route-view" className="animate-fadeIn">
          <AirRouteAI />
        </div>

      ) : (
        
        /* TAB 4: SADIQ NAGAR ECO-3D DIGITAL TWIN & CARBONQUEST */
        <div id="sadiq-3d-view" className="animate-fadeIn">
          <SadiqNagarEco3D />
        </div>
      )}

    </div>
  );
}
