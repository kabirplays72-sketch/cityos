import React, { useState, useEffect, useRef } from 'react';
import { 
  Trees, 
  Plus, 
  MapPin, 
  Compass, 
  ChevronUp, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight, 
  ZoomIn, 
  ZoomOut, 
  FileSpreadsheet, 
  Globe, 
  School, 
  Home,
  UploadCloud,
  CheckCircle2,
  Sparkles,
  Camera,
  Activity,
  Flame,
  Award,
  X,
  ShieldAlert
} from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface EcoIssue {
  id: string;
  title: string;
  category: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  status: 'Open' | 'Investigating' | 'In Progress' | 'Resolved';
  timeReported: string;
  summary: string;
  repairTime: string;
  image?: string;
  lat: number;
  lng: number;
}

interface EnvTask {
  id: string;
  name: string;
  points: number;
  description: string;
  color: string;
  pointsCriteria: string;
}

const ENVIRONMENTAL_TASKS: EnvTask[] = [
  { 
    id: 'tree_planting', 
    name: 'Tree planting', 
    points: 10, 
    description: 'Green cover expansion & native arboriculture', 
    color: '#10B981',
    pointsCriteria: 'Plant min 10 trees'
  },
  { 
    id: 'waste_segregation', 
    name: 'Waste segregation', 
    points: 8, 
    description: 'Separated organic/recyclable garbage streams', 
    color: '#3B82F6',
    pointsCriteria: 'AI Segregation Analysis reads 100% accurate'
  },
  { 
    id: 'water_conservation', 
    name: 'Water conservation', 
    points: 9, 
    description: 'Rainwater harvesting and wastewater treatment', 
    color: '#06B6D4',
    pointsCriteria: 'Water saved is ≥ 40-50% non-potable or 50-100 L per person/day'
  },
  { 
    id: 'cleanliness_drives', 
    name: 'Cleanliness drives', 
    points: 6, 
    description: 'Active resident-driven trash clearance drives', 
    color: '#8B5CF6',
    pointsCriteria: 'Clean 1km stretch with min 5 active residents & clear public litter'
  },
  { 
    id: 'renewable_energy', 
    name: 'Use of renewable energy', 
    points: 12, 
    description: 'Rooftop solar panels and LED smart grid lighting', 
    color: '#F59E0B',
    pointsCriteria: 'Install rooftop solar yielding min 10 kW active feeding'
  },
  { 
    id: 'plastic_reduction', 
    name: 'Reduction of plastic use', 
    points: 7, 
    description: 'Zero single-use plastic grocery initiatives', 
    color: '#EC4899',
    pointsCriteria: 'Zero single-use plastics across shops with 100% merchant compliance'
  },
];

interface StreetData {
  name: string;
  tasks: string[]; 
  coordinates: { x: number; z: number; length: number; rotation: number }; 
  type: 'residential' | 'commercial' | 'school-zone' | 'park-lane';
  residentNotes?: string;
  volunteerCount?: number;
  greenRating?: number; 
  taskCompletions?: Record<string, number>;
  taskGovtCertified?: Record<string, boolean>;
  aiReview?: string;
  aiRecommends?: string[];
  aiAuditDate?: string;
  hasRooftopSolar?: boolean;
  wasteSegregationAccuracy?: number;
  waterSavedPercentage?: number;
}

const INITIAL_STREETS: StreetData[] = [
  { 
    name: 'Sector 3 Central Avenue', 
    tasks: ['waste_segregation'], 
    coordinates: { x: 0, z: -10, length: 50, rotation: 0 },
    type: 'residential',
    residentNotes: 'Active resident participation. Successfully installed solar lights last week.',
    volunteerCount: 42,
    greenRating: 5,
    taskCompletions: {
      tree_planting: 9, 
      waste_segregation: 10, 
      renewable_energy: 12, 
      water_conservation: 4,
      cleanliness_drives: 2,
      plastic_reduction: 1
    },
    taskGovtCertified: {
      tree_planting: true,
      waste_segregation: true,
      renewable_energy: false,
      water_conservation: false,
      cleanliness_drives: true,
      plastic_reduction: false
    }
  },
  { 
    name: 'Sector 4 Crescent', 
    tasks: ['water_conservation'], 
    coordinates: { x: 15, z: 15, length: 45, rotation: Math.PI / 4 },
    type: 'park-lane',
    residentNotes: 'Parks are kept neat. Installed smart segregation bins near block gates.',
    volunteerCount: 28,
    greenRating: 4,
    taskCompletions: {
      tree_planting: 2,
      waste_segregation: 5,
      water_conservation: 10, 
      cleanliness_drives: 0,
      renewable_energy: 0,
      plastic_reduction: 9 
    },
    taskGovtCertified: {
      tree_planting: false,
      waste_segregation: true,
      water_conservation: true,
      cleanliness_drives: false,
      renewable_energy: false,
      plastic_reduction: false
    }
  },
  { 
    name: 'Josip Broz Tito Marg (Sadiq Nagar Bound)', 
    tasks: ['tree_planting'], 
    coordinates: { x: -30, z: 0, length: 80, rotation: Math.PI / 2 },
    type: 'commercial',
    residentNotes: 'Major arterial route. Frequent tree plantation drives help curb vehicular emissions.',
    volunteerCount: 65,
    greenRating: 4,
    taskCompletions: {
      tree_planting: 10, 
      waste_segregation: 2,
      water_conservation: 3,
      cleanliness_drives: 8,
      renewable_energy: 0,
      plastic_reduction: 0
    },
    taskGovtCertified: {
      tree_planting: true,
      waste_segregation: false,
      water_conservation: false,
      cleanliness_drives: true,
      renewable_energy: false,
      plastic_reduction: false
    }
  },
  { 
    name: 'Sector 1 Main Street', 
    tasks: ['cleanliness_drives'], 
    coordinates: { x: -10, z: -25, length: 40, rotation: Math.PI / 6 },
    type: 'school-zone',
    residentNotes: 'KV School Sadiq Nagar corridor. Students actively support weekend cleanup drives.',
    volunteerCount: 50,
    greenRating: 3,
    taskCompletions: {
      tree_planting: 4,
      waste_segregation: 1,
      water_conservation: 0,
      cleanliness_drives: 10, 
      renewable_energy: 0,
      plastic_reduction: 0
    },
    taskGovtCertified: {
      tree_planting: false,
      waste_segregation: false,
      water_conservation: false,
      cleanliness_drives: true,
      renewable_energy: false,
      plastic_reduction: false
    }
  },
  { 
    name: 'CGHS Dispensary Road', 
    tasks: [],
    coordinates: { x: -15, z: 20, length: 35, rotation: -Math.PI / 3 },
    type: 'residential',
    residentNotes: 'Good progress in banning plastic bags. Need to focus on wastewater recycle systems.',
    volunteerCount: 15,
    greenRating: 3,
    taskCompletions: {
      tree_planting: 0,
      waste_segregation: 0,
      water_conservation: 0,
      cleanliness_drives: 1,
      renewable_energy: 0,
      plastic_reduction: 2
    },
    taskGovtCertified: {
      tree_planting: false,
      waste_segregation: false,
      water_conservation: false,
      cleanliness_drives: false,
      renewable_energy: false,
      plastic_reduction: true
    }
  },
  { 
    name: 'Barat Ghar Lane', 
    tasks: [],
    coordinates: { x: 25, z: -5, length: 30, rotation: -Math.PI / 6 },
    type: 'residential',
    residentNotes: 'Initiating composting pits soon. Volunteers are needed to spread awareness.',
    volunteerCount: 12,
    greenRating: 2,
    taskCompletions: {
      tree_planting: 0,
      waste_segregation: 0,
      water_conservation: 0,
      cleanliness_drives: 0,
      renewable_energy: 0,
      plastic_reduction: 0
    },
    taskGovtCertified: {
      tree_planting: false,
      waste_segregation: false,
      water_conservation: false,
      cleanliness_drives: false,
      renewable_energy: false,
      plastic_reduction: false
    }
  }
];

export interface EsriPlace {
  name: string;
  category: string;
  lat: number;
  lng: number;
  description: string;
  ecoScore: string;
  metric: string;
}

export const SADIQ_NAGAR_PLACES: EsriPlace[] = [
  {
    name: "Kendriya Vidyalaya, Sadiq Nagar",
    category: "School / Educational Zone",
    lat: 28.5615,
    lng: 77.2215,
    description: "Major premier central government secondary school. Coordinates active student-driven eco cleanliness drives.",
    ecoScore: "A+",
    metric: "1,200+ Students participating in Green Drives"
  },
  {
    name: "Sadiq Nagar Central Park",
    category: "Green Cover Area",
    lat: 28.5600,
    lng: 77.2230,
    description: "Spacious central lawn with tall trees and public recreation infrastructure. Upgraded with rainwater harvesting wells.",
    ecoScore: "A",
    metric: "95% Native Tree Cover"
  },
  {
    name: "Sector 3 Govt Housing Colony",
    category: "Residential Sector",
    lat: 28.5595,
    lng: 77.2210,
    description: "Government flats community housing. 100% active waste segregation compliant with solar roof assemblies.",
    ecoScore: "B+",
    metric: "420 kW Solar Grid Feeders"
  },
  {
    name: "Sector 4 Welfare Club & Park",
    category: "Community & Recreation",
    lat: 28.5620,
    lng: 77.2240,
    description: "Active resident-led green space. Holds weekly composting workshops and single-use plastic ban audits.",
    ecoScore: "A",
    metric: "Zero Single-use Plastics Merchant Compliance"
  },
  {
    name: "Sadiq Nagar Community Centre & Market",
    category: "Commercial Hub",
    lat: 28.5610,
    lng: 77.2235,
    description: "Hub for merchants, groceries and local services. Certified for plastic-free commerce and strict bio-composters.",
    ecoScore: "B",
    metric: "88% Waste Sorting Accuracy"
  },
  {
    name: "Josip Broz Tito Marg Crossing",
    category: "Arterial Highway Junction",
    lat: 28.5585,
    lng: 77.2205,
    description: "Primary thoroughfare bound. Monitors particulate emissions (AQI) with real-time green border buffer plantation.",
    ecoScore: "C+",
    metric: "Buffer Zone: 220+ Tall Ashoka Trees Planted"
  }
];

const SAMPLE_EVIDENCE_PICS = [
  {
    id: "tree_planting",
    name: "🌱 Tree Planting Drive",
    description: "Resident planting a Neem sapling in Sector 3",
    sampleType: "tree_planting",
    imageUrl: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=350&q=80"
  },
  {
    id: "cleanliness_drives",
    name: "🧹 Community Cleanup",
    description: "Residents clearing public paths and waste litter",
    sampleType: "cleanliness_drives",
    imageUrl: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=350&q=80"
  },
  {
    id: "renewable_energy",
    name: "☀️ Rooftop Solar Setup",
    description: "Rooftop solar installation at KV school compound",
    sampleType: "renewable_energy",
    imageUrl: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=350&q=80"
  }
];

// Coordinate segments defining street paths in Sadiq Nagar
const STREET_PATHS_GPS: Record<string, [number, number][]> = {
  'Sector 3 Central Avenue': [[28.5595, 77.2210], [28.5602, 77.2218], [28.5608, 77.2223]],
  'Sector 4 Crescent': [[28.5620, 77.2240], [28.5615, 77.2230], [28.5610, 77.2222]],
  'Josip Broz Tito Marg (Sadiq Nagar Bound)': [[28.5580, 77.2200], [28.5600, 77.2210], [28.5625, 77.2220]],
  'Sector 1 Main Street': [[28.5610, 77.2210], [28.5615, 77.2215], [28.5618, 77.2225]],
  'CGHS Dispensary Road': [[28.5600, 77.2220], [28.5605, 77.2230], [28.5610, 77.2240]],
  'Barat Ghar Lane': [[28.5610, 77.2230], [28.5605, 77.2233], [28.5600, 77.2235]]
};

export default function SadiqNagarEco3D() {
  // Street and Task State
  const [streets, setStreets] = useState<StreetData[]>(INITIAL_STREETS);
  
  // Custom Street Creator State
  const [newStreetName, setNewStreetName] = useState('');
  const [newStreetType, setNewStreetType] = useState<'residential' | 'commercial' | 'school-zone' | 'park-lane'>('residential');
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  
  // HUD and Navigation States
  const [viewMode, setViewMode] = useState<'drone' | 'walk'>('drone');
  const [selectedStreet, setSelectedStreet] = useState<StreetData | null>(INITIAL_STREETS[0]);
  const [autoOrbit, setAutoOrbit] = useState<boolean>(false);

  // 2035 Futuristic Command Center States
  const [issues, setIssues] = useState<EcoIssue[]>([
    {
      id: "m1",
      title: "Sewer Joint Breakdown & Leakage",
      category: "Water Sanitation",
      severity: "Critical",
      status: "Open",
      timeReported: "10 mins ago",
      summary: "Main trunk joint rupture discharging graywater on Sector 1 road surface. Soil saturation index critical.",
      repairTime: "1.5 hours",
      image: "https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?auto=format&fit=crop&w=350&q=80",
      lat: 28.5615,
      lng: 77.2210
    },
    {
      id: "m2",
      title: "Electrical Grid Transformer Sparking",
      category: "Electrical Grid",
      severity: "High",
      status: "Investigating",
      timeReported: "42 mins ago",
      summary: "Infrared imaging identifies high resistance on transformer busbar phase B. Extreme risk of regional blackouts.",
      repairTime: "3.5 hours",
      image: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=350&q=80",
      lat: 28.5595,
      lng: 77.2215
    },
    {
      id: "m3",
      title: "Solar Inverter Hotspot Breakdown",
      category: "Renewable Energy",
      severity: "Medium",
      status: "In Progress",
      timeReported: "2 hours ago",
      summary: "Central micro-inverter at KV Sadiq Nagar blocking solar block #4. System output degraded by 22%.",
      repairTime: "6.0 hours",
      image: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=350&q=80",
      lat: 28.5612,
      lng: 77.2218
    },
    {
      id: "m4",
      title: "Illegal Industrial Dumping site",
      category: "Waste Management",
      severity: "Low",
      status: "Open",
      timeReported: "5 hours ago",
      summary: "Asphalt and polymer debris discarded at the boundary of Central Park Gate 3. Bio-receptive level of soil degraded.",
      repairTime: "12 hours",
      image: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=350&q=80",
      lat: 28.5602,
      lng: 77.2232
    }
  ]);
  const [selectedIssue, setSelectedIssue] = useState<EcoIssue | null>(null);
  const [heatmapEnabled, setHeatmapEnabled] = useState<boolean>(false);
  const [trafficEnabled, setTrafficEnabled] = useState<boolean>(false);
  const [weatherEnabled, setWeatherEnabled] = useState<boolean>(false);

  // Interactive Street Reporter form fields (for selected street)
  const [reportNotes, setReportNotes] = useState(INITIAL_STREETS[0].residentNotes || '');
  const [reportVolunteers, setReportVolunteers] = useState(INITIAL_STREETS[0].volunteerCount || 25);
  const [reportRating, setReportRating] = useState(INITIAL_STREETS[0].greenRating || 4);

  // Photo Evidence Upload states
  const [evidencePreview, setEvidencePreview] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanStatus, setScanStatus] = useState<string>('');
  const [verificationResult, setVerificationResult] = useState<{
    verified: boolean;
    taskType: string;
    confidenceScore: number;
    detectedElements: string[];
    description: string;
    points: number;
  } | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Leaflet Map Refs
  const esriMapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const polylinesRef = useRef<L.Polyline[]>([]);
  const overlaysRef = useRef<L.Layer[]>([]);
  const [selectedEsriPlace, setSelectedEsriPlace] = useState<EsriPlace | null>(SADIQ_NAGAR_PLACES[0]);
  const [esriBasemap, setEsriBasemap] = useState<'imagery' | 'topo' | 'streets'>('imagery');

  // Clear toast after timeout
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Synchronize reporter form fields when selectedStreet changes
  useEffect(() => {
    if (selectedStreet) {
      setReportNotes(selectedStreet.residentNotes || '');
      setReportVolunteers(selectedStreet.volunteerCount || 25);
      setReportRating(selectedStreet.greenRating || 4);
    }
  }, [selectedStreet]);

  // Handle Photo Evidence Upload
  const handlePhotoUpload = async (base64Data: string, fileType: string, sampleName?: string) => {
    if (!selectedStreet) {
      setToast({ message: "Please select a Sadiq Nagar street to credit the verified points!", type: "error" });
      return;
    }

    setEvidencePreview(base64Data);
    setIsScanning(true);
    setVerificationResult(null);

    // Dynamic scanning status transitions
    const statuses = [
      "ESTABLISHING SECURE SATELLITE HANDSHAKE...",
      "SCANNING PHOTOMETRIC ARTIFACTS FOR METADATA...",
      "EXTRACTING SADIQ NAGAR BOUNDING BOX GEOMETRIES...",
      "CALLING GEMINI 3.5 FLASH AUDITOR ENGINE...",
      "VERIFYING GENUINE ENVIRONMENTAL EVIDENCE OBJECTS...",
      "MATCHING AGAINST CIVIC SCORING BENCHMARKS..."
    ];

    let currentIdx = 0;
    setScanStatus(statuses[0]);

    const statusInterval = setInterval(() => {
      currentIdx++;
      if (currentIdx < statuses.length) {
        setScanStatus(statuses[currentIdx]);
      }
    }, 800);

    try {
      const response = await fetch("/api/analyze-eco-task", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileBase64: base64Data.includes("base64,") ? base64Data.split("base64,")[1] : base64Data,
          mimeType: fileType,
          streetName: selectedStreet.name,
          sampleType: sampleName
        })
      });

      const data = await response.json();
      clearInterval(statusInterval);
      setIsScanning(false);

      if (data.verified) {
        setVerificationResult(data);

        // Automatically award points to the selected street!
        const updatedStreets = streets.map(s => {
          if (s.name === selectedStreet.name) {
            const completions = { ...(s.taskCompletions || {}) };
            const count = (completions[data.taskType] || 0) + 1;
            completions[data.taskType] = count;

            const certifications = { ...(s.taskGovtCertified || {}) };
            certifications[data.taskType] = true;

            let tasks = [...s.tasks];
            if (count >= 10) {
              if (!tasks.includes(data.taskType)) {
                tasks.push(data.taskType);
              }
            }

            const appendNote = `\n[AI Task Completion - Run #${count}]: ${data.description} (+${data.points} pts verified by AI)`;
            const newNotes = s.residentNotes 
              ? s.residentNotes + appendNote 
              : `[AI Task Completion - Run #${count}]: ${data.description} (+${data.points} pts verified by AI)`;

            return {
              ...s,
              taskCompletions: completions,
              taskGovtCertified: certifications,
              tasks,
              residentNotes: newNotes,
              volunteerCount: (s.volunteerCount || 0) + 3
            };
          }
          return s;
        });

        setStreets(updatedStreets);
        const newSelected = updatedStreets.find(s => s.name === selectedStreet.name);
        if (newSelected) {
          setSelectedStreet(newSelected);
        }

        const taskName = data.taskType.replace('_', ' ');
        const totalCount = newSelected?.taskCompletions?.[data.taskType] || 1;
        setToast({ 
          message: `AI PHOTO VERIFIED! ${taskName} (Completed ${totalCount}/10 times). ${totalCount >= 10 ? 'Points Unlocked!' : 'Need 10 completions to award points.'}`, 
          type: "success" 
        });
      } else {
        setVerificationResult({
          verified: false,
          taskType: "unknown",
          confidenceScore: data.confidenceScore || 0,
          detectedElements: data.detectedElements || [],
          description: data.description || "The uploaded photo did not match any Sadiq Nagar sustainability parameters.",
          points: 0
        });
        setToast({ 
          message: "Verification failed. Photo does not contain valid environmental evidence.", 
          type: "error" 
        });
      }

    } catch (err) {
      clearInterval(statusInterval);
      setIsScanning(false);
      setToast({ message: "Network error during AI task verification. Please try again.", type: "error" });
    }
  };

  // Map Navigation Functions
  const panMap = (direction: 'up' | 'down' | 'left' | 'right') => {
    if (!mapInstanceRef.current) return;
    setAutoOrbit(false);
    const map = mapInstanceRef.current;
    const center = map.getCenter();
    const offset = 0.0012; 
    if (direction === 'up') map.setView([center.lat + offset, center.lng], map.getScaleZoom(1));
    else if (direction === 'down') map.setView([center.lat - offset, center.lng], map.getScaleZoom(1));
    else if (direction === 'left') map.setView([center.lat, center.lng - offset], map.getScaleZoom(1));
    else if (direction === 'right') map.setView([center.lat, center.lng + offset], map.getScaleZoom(1));
  };

  const zoomMap = (zoomType: 'in' | 'out') => {
    if (!mapInstanceRef.current) return;
    setAutoOrbit(false);
    if (zoomType === 'in') mapInstanceRef.current.zoomIn();
    else if (zoomType === 'out') mapInstanceRef.current.zoomOut();
  };

  // Auto Scan Orbit mode: slowly pans from one landmark to another every 5 seconds
  useEffect(() => {
    if (!autoOrbit || !mapInstanceRef.current) return;
    
    let currentIndex = 0;
    const interval = setInterval(() => {
      if (!mapInstanceRef.current) return;
      const place = SADIQ_NAGAR_PLACES[currentIndex];
      mapInstanceRef.current.setView([place.lat, place.lng], 17);
      setSelectedEsriPlace(place);
      
      // Open its popup automatically
      mapInstanceRef.current.eachLayer((layer: any) => {
        if (layer instanceof L.Marker) {
          const latLng = layer.getLatLng();
          if (Math.abs(latLng.lat - place.lat) < 0.0001 && Math.abs(latLng.lng - place.lng) < 0.0001) {
            layer.openPopup();
          }
        }
      });
      
      currentIndex = (currentIndex + 1) % SADIQ_NAGAR_PLACES.length;
    }, 6000);
    
    return () => clearInterval(interval);
  }, [autoOrbit]);

  // Handle Drone high vs Walk street level views
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    if (viewMode === 'drone') {
      mapInstanceRef.current.setView([28.5606, 77.2223], 16);
      setToast({ message: "MCD High-Aerial Drone Mode synchronized. Overview grid rendering.", type: "info" });
    } else {
      if (selectedStreet && STREET_PATHS_GPS[selectedStreet.name]) {
        const path = STREET_PATHS_GPS[selectedStreet.name];
        mapInstanceRef.current.setView(path[0], 19);
        setToast({ message: `Strolling down ${selectedStreet.name} at street level audit view.`, type: "success" });
      } else {
        mapInstanceRef.current.setView([28.5615, 77.2215], 19);
      }
    }
  }, [viewMode, selectedStreet]);

  // Main Leaflet Map Initialization and Layer updates
  useEffect(() => {
    if (!esriMapRef.current) return;

    // Clean up any existing map instance
    if (mapInstanceRef.current) {
      try {
        mapInstanceRef.current.remove();
      } catch (e) {
        console.error("Error removing old map instance:", e);
      }
      mapInstanceRef.current = null;
    }

    let tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
    let attribution = 'Tiles &copy; Esri &mdash; Source: Esri & partners';

    if (esriBasemap === 'topo') {
      tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}';
      attribution = 'Tiles &copy; Esri &mdash; Topographic Database';
    } else if (esriBasemap === 'streets') {
      tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}';
      attribution = 'Tiles &copy; Esri &mdash; Street Grid Network';
    }

    // Initialize Leaflet Map centered in Sadiq Nagar
    const map = L.map(esriMapRef.current, {
      center: [28.5606, 77.2223],
      zoom: 16,
      zoomControl: false, 
      scrollWheelZoom: true
    });

    mapInstanceRef.current = map;

    L.tileLayer(tileUrl, {
      attribution: attribution,
      maxZoom: 19
    }).addTo(map);

    // Custom SVGs for High-Fidelity Thematic Markers
    const getMarkerIcon = (category: string) => {
      let color = '#3B82F6'; // Default Blue
      let iconSvg = '';

      if (category.includes('School')) {
        color = '#EF4444'; // Red
        iconSvg = `
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" width="26" height="26" stroke="#000000" stroke-width="1.5">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
            <path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5"/>
          </svg>
        `;
      } else if (category.includes('Green') || category.includes('Park')) {
        color = '#10B981'; // Emerald
        iconSvg = `
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" width="26" height="26" stroke="#000000" stroke-width="1.5">
            <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/>
            <path d="M12 6v12M8 10l4-4 4 4M9 14l3-3 3 3"/>
          </svg>
        `;
      } else if (category.includes('Residential')) {
        color = '#3B82F6'; // Blue
        iconSvg = `
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" width="26" height="26" stroke="#000000" stroke-width="1.5">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            <polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
        `;
      } else {
        color = '#F59E0B'; // Amber
        iconSvg = `
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" width="26" height="26" stroke="#000000" stroke-width="1.5">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="16" x2="12" y2="12"/>
            <line x1="12" y1="8" x2="12.01" y2="8"/>
          </svg>
        `;
      }

      return L.divIcon({
        html: `
          <div class="relative flex items-center justify-center">
            <div class="absolute w-8 h-8 rounded-full bg-black/40 border border-${color}/40 animate-ping"></div>
            ${iconSvg}
          </div>
        `,
        className: 'custom-leaflet-marker',
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -16]
      });
    };

    // Populate the places as open popups by default
    SADIQ_NAGAR_PLACES.forEach(place => {
      const markerIcon = getMarkerIcon(place.category);
      const marker = L.marker([place.lat, place.lng], { icon: markerIcon }).addTo(map);
      markersRef.current.push(marker);

      const popupContent = `
        <div class="p-2.5 font-mono text-[9px] text-white bg-slate-950 border border-slate-800 max-w-[210px] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <div class="border-b border-emerald-500/30 pb-1 mb-1 flex justify-between items-center">
            <span class="text-[8px] font-black text-emerald-400 uppercase tracking-tight">${place.category}</span>
            <span class="px-1 bg-emerald-500 text-black text-[7.5px] font-black uppercase">${place.ecoScore}</span>
          </div>
          <h4 class="font-black uppercase text-[10px] text-white leading-tight mb-1 truncate">${place.name}</h4>
          <p class="text-[8.5px] text-slate-400 leading-normal mb-1.5 line-clamp-3">${place.description}</p>
          <div class="bg-slate-900 p-1.5 border border-slate-800">
            <span class="text-[7px] text-slate-500 uppercase block font-bold leading-none">MCD Metric:</span>
            <span class="text-[8px] text-yellow-400 font-bold leading-normal">${place.metric}</span>
          </div>
        </div>
      `;

      marker.bindPopup(popupContent, {
        autoClose: false,
        closeOnClick: false,
        className: 'esri-custom-popup',
        closeButton: true
      });

      // Automatically open the popup on initialization
      marker.openPopup();

      marker.on('click', () => {
        setAutoOrbit(false);
        setSelectedEsriPlace(place);
        map.setView([place.lat, place.lng], 18);
        marker.openPopup();
      });
    });

    // Draw Sadiq Nagar Streets Polylines
    streets.forEach(street => {
      const gpsPoints = STREET_PATHS_GPS[street.name];
      if (gpsPoints) {
        // Color code polyline based on traffic or eco-stars
        let color = '#10B981'; // green (excellent)
        if (trafficEnabled) {
          color = street.name.includes('Sector 3') ? '#10B981' : street.name.includes('Marg') ? '#EF4444' : '#F59E0B';
        } else {
          const rating = street.greenRating || 3;
          color = rating >= 5 ? '#10B981' : rating >= 4 ? '#3B82F6' : rating >= 3 ? '#F59E0B' : '#EF4444';
        }

        const polyline = L.polyline(gpsPoints, {
          color: color,
          weight: 6,
          opacity: 0.85,
          dashArray: trafficEnabled ? '8, 8' : undefined
        }).addTo(map);

        polylinesRef.current.push(polyline);

        polyline.bindTooltip(`<span class="font-mono text-[9px] font-bold uppercase">${street.name} (Score: ${getStreetScore(street)} pts)</span>`, {
          sticky: true
        });

        polyline.on('click', () => {
          setSelectedStreet(street);
        });
      }
    });

    // Thermal Heatmap Overlay: translucent circular rings around active issues
    if (heatmapEnabled) {
      issues.filter(i => i.status !== 'Resolved').forEach(issue => {
        const circleColor = issue.severity === 'Critical' ? '#EF4444' : issue.severity === 'High' ? '#F59E0B' : '#8B5CF6';
        const circle = L.circle([issue.lat, issue.lng], {
          color: circleColor,
          fillColor: circleColor,
          fillOpacity: 0.25,
          radius: 120,
          weight: 2,
          className: 'animate-pulse'
        }).addTo(map);
        overlaysRef.current.push(circle);
      });
    }

    // Active Municipal Issues Pinpointers (Critical pulsing alarms)
    issues.filter(i => i.status !== 'Resolved').forEach(issue => {
      const issueColor = issue.severity === 'Critical' ? '#EF4444' : issue.severity === 'High' ? '#F59E0B' : '#8B5CF6';
      const issueIcon = L.divIcon({
        html: `
          <div class="relative flex items-center justify-center">
            <span class="absolute w-8 h-8 rounded-full bg-${issueColor}/30 border border-${issueColor} animate-ping"></span>
            <span class="w-3.5 h-3.5 rounded-full border-2 border-white bg-red-600 shadow-md"></span>
          </div>
        `,
        className: 'custom-issue-marker',
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      const marker = L.marker([issue.lat, issue.lng], { icon: issueIcon }).addTo(map);
      overlaysRef.current.push(marker);

      const issuePopupContent = `
        <div class="p-2 font-mono text-[8.5px] text-white bg-red-950/95 border border-red-500 rounded-none max-w-[170px]">
          <div class="border-b border-red-500/30 pb-0.5 mb-1 flex justify-between items-center">
            <span class="font-black text-red-400">⚠️ ${issue.severity} ALERT</span>
            <span class="text-[7.5px] text-slate-300">${issue.timeReported}</span>
          </div>
          <h5 class="font-black text-white leading-tight mb-1 uppercase">${issue.title}</h5>
          <p class="text-red-200 leading-tight mb-1.5">${issue.category}</p>
          <button class="px-2 py-0.5 bg-red-600 text-black text-[8px] font-black uppercase rounded-none hover:bg-white transition cursor-pointer" onclick="window.dispatchEvent(new CustomEvent('inspect-issue', {detail: '${issue.id}'}))">
            Inspect Telemetry
          </button>
        </div>
      `;
      marker.bindPopup(issuePopupContent, { closeButton: false });
    });

    // Listen to custom inspect telemetry events triggered from popups
    const handleInspectIssue = (e: Event) => {
      const issueId = (e as CustomEvent).detail;
      const found = issues.find(i => i.id === issueId);
      if (found) {
        setSelectedIssue(found);
      }
    };
    window.addEventListener('inspect-issue', handleInspectIssue);

    setTimeout(() => {
      map.invalidateSize();
    }, 250);

    return () => {
      window.removeEventListener('inspect-issue', handleInspectIssue);
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove();
        } catch (e) {
          console.error("Error during map unmount cleanup:", e);
        }
        mapInstanceRef.current = null;
      }
    };
  }, [esriBasemap, streets, heatmapEnabled, trafficEnabled]);

  // Points calculation utilities
  const calculatePoints = (street: StreetData) => {
    return ENVIRONMENTAL_TASKS.filter(task => {
      const completions = street.taskCompletions?.[task.id] ?? 0;
      const certified = street.taskGovtCertified?.[task.id] ?? false;
      return completions >= 10 && certified;
    }).map(t => t.points);
  };

  const getStreetScore = (street: StreetData) => {
    return calculatePoints(street).reduce((sum, val) => sum + val, 0);
  };

  const sortedStreets = [...streets].sort((a, b) => getStreetScore(b) - getStreetScore(a));

  const getStreetRank = (streetName: string) => {
    const idx = sortedStreets.findIndex(s => s.name === streetName);
    return idx !== -1 ? idx + 1 : 1;
  };

  const handleUpdateCompletions = (streetName: string, taskId: string, delta: number) => {
    const updatedStreets = streets.map(s => {
      if (s.name === streetName) {
        const completions = { ...(s.taskCompletions || {}) };
        const currentCount = completions[taskId] ?? 0;
        const newCount = Math.max(0, currentCount + delta);
        completions[taskId] = newCount;

        const certifications = { ...(s.taskGovtCertified || {}) };
        const isCertified = certifications[taskId] ?? false;

        let tasks = [...s.tasks];
        if (newCount >= 10 && isCertified) {
          if (!tasks.includes(taskId)) {
            tasks.push(taskId);
          }
        } else {
          tasks = tasks.filter(id => id !== taskId);
        }

        return {
          ...s,
          taskCompletions: completions,
          tasks
        };
      }
      return s;
    });

    setStreets(updatedStreets);
    const newSelected = updatedStreets.find(s => s.name === selectedStreet?.name);
    if (newSelected) {
      setSelectedStreet(newSelected);
    }
  };

  const handleToggleGovtCertified = (streetName: string, taskId: string) => {
    const updatedStreets = streets.map(s => {
      if (s.name === streetName) {
        const certifications = { ...(s.taskGovtCertified || {}) };
        const isCertified = !certifications[taskId];
        certifications[taskId] = isCertified;

        const completions = { ...(s.taskCompletions || {}) };
        const count = completions[taskId] ?? 0;

        let tasks = [...s.tasks];
        if (count >= 10 && isCertified) {
          if (!tasks.includes(taskId)) {
            tasks.push(taskId);
          }
        } else {
          tasks = tasks.filter(id => id !== taskId);
        }

        return {
          ...s,
          taskGovtCertified: certifications,
          tasks
        };
      }
      return s;
    });

    setStreets(updatedStreets);
    const newSelected = updatedStreets.find(s => s.name === selectedStreet?.name);
    if (newSelected) {
      setSelectedStreet(newSelected);
    }
  };

  // Register new Sadiq Nagar street block
  const handleCreateStreet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStreetName.trim()) return;

    if (streets.some(s => s.name.toLowerCase() === newStreetName.trim().toLowerCase())) {
      alert("This street is already registered in the Sadiq Nagar database!");
      return;
    }

    const initialCompletions: Record<string, number> = {};
    const initialCertifications: Record<string, boolean> = {};
    ENVIRONMENTAL_TASKS.forEach(t => {
      const isPreselected = selectedTasks.includes(t.id);
      initialCompletions[t.id] = isPreselected ? 10 : 0;
      initialCertifications[t.id] = isPreselected;
    });

    const randomOffset = (streets.length * 8) % 35 - 15;
    const randomAngle = (streets.length * Math.PI / 4) % (Math.PI);
    const newStreet: StreetData = {
      name: newStreetName.trim(),
      tasks: selectedTasks,
      coordinates: {
        x: randomOffset,
        z: randomOffset - 5,
        length: 30 + Math.floor(Math.random() * 20),
        rotation: randomAngle
      },
      type: newStreetType,
      residentNotes: 'Newly registered Sadiq Nagar block. Eco-drive started.',
      volunteerCount: 5,
      greenRating: 3,
      taskCompletions: initialCompletions,
      taskGovtCertified: initialCertifications
    };

    // Add coordinate path for Leaflet polylines
    const lastCoordinates = Object.values(STREET_PATHS_GPS);
    const randomPathSeed = lastCoordinates[streets.length % lastCoordinates.length];
    const newGpsPath = randomPathSeed.map(([lat, lng]) => [lat + 0.0003, lng - 0.0002] as [number, number]);
    STREET_PATHS_GPS[newStreet.name] = newGpsPath;

    setStreets([...streets, newStreet]);
    setSelectedStreet(newStreet);
    setNewStreetName('');
    setSelectedTasks([]);
    
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView(newGpsPath[0], 17);
    }
  };

  // Update Interactive Street parameters
  const handleUpdateReporterData = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStreet) return;

    const updatedStreets = streets.map(s => {
      if (s.name === selectedStreet.name) {
        return {
          ...s,
          residentNotes: reportNotes,
          volunteerCount: Number(reportVolunteers),
          greenRating: reportRating
        };
      }
      return s;
    });

    setStreets(updatedStreets);
    const updatedSelected = updatedStreets.find(s => s.name === selectedStreet.name);
    if (updatedSelected) {
      setSelectedStreet(updatedSelected);
    }
    setToast({ message: `Ground parameters applied to ${selectedStreet.name} successfully.`, type: 'success' });
  };

  return (
    <div className="space-y-6" id="sadiqnagar-3d-section">
      
      {/* Title Header */}
      <div className="bg-[#0B0F19] text-white border-4 border-black p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-green-500 text-black font-black text-xs uppercase rounded-none">LIVE MODEL</span>
            <h2 className="text-lg font-black uppercase text-white font-sans flex items-center gap-2 tracking-tight">
              <Globe className="w-5 h-5 text-green-400 animate-spin-slow" />
              Sadiq Nagar Real-time GIS Digital Twin Map Explorer
            </h2>
          </div>
          <p className="text-xs text-slate-400 max-w-4xl font-semibold leading-relaxed">
            An interactive, high-fidelity 3D photorealistic satellite map explorer of <strong className="text-yellow-400">Sadiq Nagar, Delhi</strong>. Tracks public school compounds, municipal parks, and residential Flat sectors with live overlays and pre-opened interactive pinpointer overlays.
          </p>
        </div>
        
        {/* Navigation Mode Button */}
        <div className="flex gap-2 select-none">
          <button
            onClick={() => setViewMode('drone')}
            className={`px-3 py-2 text-xs font-black uppercase border-2 border-black flex items-center gap-1.5 transition cursor-pointer ${
              viewMode === 'drone' 
                ? 'bg-yellow-400 text-black shadow-[2px_2px_0px_0px_rgba(255,255,255,0.15)]' 
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            🚁 Drone High-View
          </button>
          <button
            onClick={() => setViewMode('walk')}
            className={`px-3 py-2 text-xs font-black uppercase border-2 border-black flex items-center gap-1.5 transition cursor-pointer ${
              viewMode === 'walk' 
                ? 'bg-green-500 text-black shadow-[2px_2px_0px_0px_rgba(255,255,255,0.15)]' 
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            🚶 Walk Street-View
          </button>
        </div>
      </div>

      {/* Main Map & Interactive Layout Row */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

        {/* Map Explorer: Main Leaflet Viewport */}
        <div className="lg:col-span-4 relative border-4 border-black h-[580px] bg-[#070A10] overflow-hidden">
          
          {/* Leaflet map instantiation container */}
          <div ref={esriMapRef} className="w-full h-full z-10" />

          {/* HUD OVERLAY: Top Dashboard Stats Banner */}
          <div className="absolute top-3 left-3 right-3 grid grid-cols-2 lg:grid-cols-4 gap-2 z-20 pointer-events-none">
            <div className="backdrop-blur-md bg-slate-950/90 border border-slate-800 p-2 text-white font-mono flex flex-col justify-between pointer-events-auto shadow-md">
              <span className="text-[8px] text-cyan-400 font-black uppercase tracking-wider flex items-center gap-1">
                <Activity className="w-2.5 h-2.5 animate-pulse" />
                Total Registered Issues
              </span>
              <span className="text-base font-black tracking-tight">{issues.length}</span>
            </div>
            <div className="backdrop-blur-md bg-slate-950/90 border border-slate-800 p-2 text-white font-mono flex flex-col justify-between pointer-events-auto shadow-md">
              <span className="text-[8px] text-fuchsia-400 font-black uppercase tracking-wider flex items-center gap-1">
                <Flame className="w-2.5 h-2.5 animate-bounce" />
                Active Issues
              </span>
              <span className="text-base font-black tracking-tight text-fuchsia-400">
                {issues.filter(i => i.status !== 'Resolved').length}
              </span>
            </div>
            <div className="backdrop-blur-md bg-slate-950/90 border border-slate-800 p-2 text-white font-mono flex flex-col justify-between pointer-events-auto shadow-md">
              <span className="text-[8px] text-green-400 font-black uppercase tracking-wider flex items-center gap-1">
                <Award className="w-2.5 h-2.5" />
                Resolved Issues
              </span>
              <span className="text-base font-black tracking-tight text-green-400">
                {issues.filter(i => i.status === 'Resolved').length}
              </span>
            </div>
            <div className="backdrop-blur-md bg-slate-950/90 border border-slate-800 p-2 text-white font-mono flex flex-col justify-between pointer-events-auto shadow-md">
              <span className="text-[8px] text-red-500 font-black uppercase tracking-wider flex items-center gap-1">
                <ShieldAlert className="w-2.5 h-2.5 animate-pulse" />
                Critical Alerts
              </span>
              <span className="text-base font-black tracking-tight text-red-500">
                {issues.filter(i => i.severity === 'Critical' && i.status !== 'Resolved').length}
              </span>
            </div>
          </div>

          {/* HUD OVERLAY: Basemap Selection Controller */}
          <div className="absolute top-18 right-3 bg-slate-950/95 border border-slate-800 p-2 font-mono flex flex-col gap-1 z-20 shadow-xl max-w-[120px]">
            <span className="text-[7.5px] text-slate-500 block uppercase font-black border-b border-slate-800 pb-0.5">BASEMAP TILES</span>
            <button
              onClick={() => {
                setEsriBasemap('imagery');
                setToast({ message: "ESRI World Imagery Satellite Basemap loaded.", type: "info" });
              }}
              className={`px-2 py-0.5 text-[8px] font-black uppercase border text-left flex justify-between ${
                esriBasemap === 'imagery' ? 'bg-emerald-500 text-black border-emerald-400' : 'bg-slate-900 text-slate-400 border-transparent hover:text-white'
              }`}
            >
              🛰️ Imagery
            </button>
            <button
              onClick={() => {
                setEsriBasemap('topo');
                setToast({ message: "ESRI World Topographic Basemap loaded.", type: "info" });
              }}
              className={`px-2 py-0.5 text-[8px] font-black uppercase border text-left flex justify-between ${
                esriBasemap === 'topo' ? 'bg-emerald-500 text-black border-emerald-400' : 'bg-slate-900 text-slate-400 border-transparent hover:text-white'
              }`}
            >
              🗺️ Topo
            </button>
            <button
              onClick={() => {
                setEsriBasemap('streets');
                setToast({ message: "ESRI World Street Grid Basemap loaded.", type: "info" });
              }}
              className={`px-2 py-0.5 text-[8px] font-black uppercase border text-left flex justify-between ${
                esriBasemap === 'streets' ? 'bg-emerald-500 text-black border-emerald-400' : 'bg-slate-900 text-slate-400 border-transparent hover:text-white'
              }`}
            >
              🛣️ Streets
            </button>
          </div>

          {/* HUD OVERLAY: Live Selected Street Telemetry Info Panel (Left-side floating) */}
          {selectedStreet && (
            <div className="absolute top-18 left-3 bg-slate-950/95 border border-slate-800 p-3 shadow-2xl max-w-[210px] font-mono z-20 rounded-none select-none">
              <div className="flex items-center gap-1.5 border-b border-slate-800 pb-1.5 mb-1.5">
                <span className="text-[8px] text-yellow-400 uppercase font-black tracking-wider">Spatial HUD Analyzer</span>
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping" />
              </div>
              <div className="space-y-1.5 text-[9px]">
                <p className="text-white font-black text-[10px] leading-tight uppercase tracking-tight">
                  {selectedStreet.name}
                </p>
                <div className="flex justify-between items-center text-slate-300">
                  <span>Zone: <strong className="text-yellow-500 uppercase">{selectedStreet.type}</strong></span>
                  <span>Rating: <strong className="text-green-400">{'★'.repeat(selectedStreet.greenRating || 3)}</strong></span>
                </div>
                
                {selectedStreet.residentNotes && (
                  <div className="p-1 bg-slate-900 border border-slate-800 text-[8px] text-slate-300 leading-normal max-h-[60px] overflow-y-auto">
                    <span className="text-slate-500 font-bold block uppercase text-[7px]">Notes:</span>
                    {selectedStreet.residentNotes}
                  </div>
                )}

                <div className="flex justify-between text-slate-300">
                  <span>Volunteers:</span>
                  <span className="text-cyan-400 font-bold">{selectedStreet.volunteerCount || 0} active</span>
                </div>

                <div className="pt-1 border-t border-slate-900 flex justify-between items-center text-[9px] font-bold">
                  <span className="text-slate-500">MCD TOTAL:</span>
                  <span className="bg-emerald-600 text-black px-1 font-mono font-bold">
                    {getStreetScore(selectedStreet)} PTS
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* HUD OVERLAY: Drone/Manual Map Panning Controller */}
          <div className="absolute bottom-3 left-3 bg-slate-950/95 border border-slate-800 p-2.5 font-mono flex flex-col gap-1.5 shadow-2xl z-20 w-36 rounded-none select-none">
            <span className="text-[8px] text-slate-500 font-black uppercase border-b border-slate-800 pb-1">MAP TELEMETRY</span>
            
            {/* Auto-Orbit toggle */}
            <button
              onClick={() => setAutoOrbit(!autoOrbit)}
              className={`w-full py-0.5 text-[7.5px] font-black uppercase border border-slate-800 text-center transition cursor-pointer ${
                autoOrbit ? 'bg-green-950 text-green-400 border-green-600' : 'bg-slate-900 text-slate-500'
              }`}
            >
              {autoOrbit ? '🟢 Auto-Orbit On' : '⚪ Auto-Orbit Off'}
            </button>

            <div className="grid grid-cols-3 gap-1 py-1">
              <div />
              <button 
                onClick={() => panMap('up')}
                className="p-1 bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 text-[9px] font-bold cursor-pointer"
              >
                <ChevronUp className="w-3.5 h-3.5 mx-auto" />
              </button>
              <div />
              <button 
                onClick={() => panMap('left')}
                className="p-1 bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 text-[9px] font-bold cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5 mx-auto" />
              </button>
              <div className="p-0.5 bg-slate-950 text-center text-[8px] flex items-center justify-center text-yellow-400 font-bold">
                PAN
              </div>
              <button 
                onClick={() => panMap('right')}
                className="p-1 bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 text-[9px] font-bold cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5 mx-auto" />
              </button>
              <div />
              <button 
                onClick={() => panMap('down')}
                className="p-1 bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 text-[9px] font-bold cursor-pointer"
              >
                <ChevronDown className="w-3.5 h-3.5 mx-auto" />
              </button>
              <div />
            </div>
            
            <div className="flex gap-1 pt-1 border-t border-slate-800 justify-between">
              <button 
                onClick={() => zoomMap('in')} 
                className="flex-1 py-0.5 bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 flex items-center justify-center text-[8px] font-black cursor-pointer"
              >
                <ZoomIn className="w-2.5 h-2.5 mr-0.5" /> IN
              </button>
              <button 
                onClick={() => zoomMap('out')} 
                className="flex-1 py-0.5 bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 flex items-center justify-center text-[8px] font-black cursor-pointer"
              >
                <ZoomOut className="w-2.5 h-2.5 mr-0.5" /> OUT
              </button>
            </div>
          </div>

          {/* HUD OVERLAY: Interactive Toggle Filters */}
          <div className="absolute bottom-3 left-40 bg-slate-950/95 border border-slate-800 p-2 font-mono flex flex-col gap-1.5 shadow-2xl z-20 w-36 rounded-none select-none">
            <span className="text-[8px] text-slate-500 font-black uppercase border-b border-slate-800 pb-0.5">MAP FILTERS</span>
            <button
              onClick={() => {
                setHeatmapEnabled(!heatmapEnabled);
                setToast({ message: heatmapEnabled ? "Thermal Heatmap scanner deactivated." : "Thermal Heatmap scanner activated. Infrared signatures loaded.", type: "info" });
              }}
              className={`py-0.5 px-1.5 text-[8px] font-bold uppercase text-left flex items-center justify-between transition cursor-pointer ${
                heatmapEnabled ? 'bg-red-950/60 text-red-400 border border-red-800' : 'bg-slate-900 text-slate-400 border border-transparent'
              }`}
            >
              <span>🔥 Thermal</span>
              <span>{heatmapEnabled ? 'ON' : 'OFF'}</span>
            </button>
            <button
              onClick={() => {
                setTrafficEnabled(!trafficEnabled);
                setToast({ message: trafficEnabled ? "Traffic tracker deactivated." : "Real-time municipal traffic trackers activated.", type: "info" });
              }}
              className={`py-0.5 px-1.5 text-[8px] font-bold uppercase text-left flex items-center justify-between transition cursor-pointer ${
                trafficEnabled ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800' : 'bg-slate-900 text-slate-400 border border-transparent'
              }`}
            >
              <span>🚗 Traffic</span>
              <span>{trafficEnabled ? 'ON' : 'OFF'}</span>
            </button>
            <button
              onClick={() => {
                setWeatherEnabled(!weatherEnabled);
                setToast({ message: weatherEnabled ? "Monsoon rain simulation offline." : "Monsoon rain weather overlay online.", type: "info" });
              }}
              className={`py-0.5 px-1.5 text-[8px] font-bold uppercase text-left flex items-center justify-between transition cursor-pointer ${
                weatherEnabled ? 'bg-cyan-950/60 text-cyan-400 border border-cyan-800' : 'bg-slate-900 text-slate-400 border border-transparent'
              }`}
            >
              <span>🌧️ Monsoon</span>
              <span>{weatherEnabled ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          {/* HUD OVERLAY: Dynamic Monsoon Rain simulation overlay */}
          {weatherEnabled && (
            <div className="absolute inset-0 z-10 pointer-events-none bg-blue-950/25 animate-pulse overflow-hidden">
              <div className="rain-effect opacity-65 absolute inset-0 bg-repeat bg-center" style={{ backgroundImage: "url('data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"20\" height=\"80\" viewBox=\"0 0 20 80\"><line x1=\"10\" y1=\"10\" x2=\"10\" y2=\"70\" stroke=\"%2300e5ff\" stroke-width=\"1\" stroke-linecap=\"round\"/></svg>')" }} />
              <div className="absolute bottom-2 right-2 bg-slate-950/90 border border-slate-800 px-2 py-0.5 text-[8px] font-mono text-cyan-400">
                MONSOON FEED ACTIVE
              </div>
            </div>
          )}

          {/* HUD OVERLAY: Selected Issue telemetry card */}
          {selectedIssue && (
            <div className="absolute inset-y-0 left-0 w-72 bg-slate-950/95 border-r border-slate-800 p-4 font-mono text-white z-40 flex flex-col justify-between overflow-y-auto animate-fade-in shadow-2xl">
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-slate-800 pb-1.5">
                  <span className="text-[9px] text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-1">
                    <Activity className="w-3 h-3 animate-pulse" /> Grid Incident File
                  </span>
                  <button onClick={() => setSelectedIssue(null)} className="p-1 text-slate-400 hover:text-white">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <h4 className="text-[11px] font-black text-white uppercase leading-snug">{selectedIssue.title}</h4>
                    <span className={`px-1.5 py-0.5 text-[7px] font-bold uppercase border shrink-0 ${
                      selectedIssue.severity === 'Critical' ? 'bg-red-950 border-red-600 text-red-400' : 'bg-orange-950 border-orange-600 text-orange-400'
                    }`}>
                      {selectedIssue.severity}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1 text-[8px] text-slate-400">
                    <span>Category: <strong className="text-slate-200">{selectedIssue.category}</strong></span>
                    <span>Reported: <strong className="text-slate-200">{selectedIssue.timeReported}</strong></span>
                    <span>Status: <strong className="text-yellow-400">{selectedIssue.status}</strong></span>
                    <span>Repair: <strong className="text-cyan-400">{selectedIssue.repairTime}</strong></span>
                  </div>
                </div>

                {selectedIssue.image && (
                  <div className="border border-slate-800 aspect-video bg-slate-950 overflow-hidden relative">
                    <img src={selectedIssue.image} alt="Incident reporter evidence" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                )}

                <div className="bg-slate-900 border border-slate-800 p-2 text-[9px] leading-relaxed text-slate-300">
                  <span className="text-slate-500 font-bold uppercase text-[7px] block mb-1">MCD TELEMETRY LOG:</span>
                  {selectedIssue.summary}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 space-y-2">
                <button
                  onClick={() => {
                    const updated = issues.map(iss => iss.id === selectedIssue.id ? { ...iss, status: 'Resolved' as const } : iss);
                    setIssues(updated);
                    setSelectedIssue(null);
                    setToast({
                      message: `ISSUE MITIGATED! "${selectedIssue.title}" has been closed.`,
                      type: "success"
                    });

                    if (selectedStreet) {
                      setStreets(streets.map(s => {
                        if (s.name === selectedStreet.name) {
                          return {
                            ...s,
                            volunteerCount: (s.volunteerCount || 0) + 5,
                            residentNotes: `${s.residentNotes || ''}\n[Mitigation]: Mitigated critical issue: "${selectedIssue.title}".`
                          };
                        }
                        return s;
                      }));
                    }
                  }}
                  className="w-full py-1.5 bg-green-500 hover:bg-green-600 text-black font-black uppercase text-[10px] transition cursor-pointer"
                >
                  Resolve & Close Ticket
                </button>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Control Widgets Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">

        {/* GREEN AUDIT CONTROLLER */}
        <div className="bg-[#0B0F19] border-4 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-6 text-white col-span-1">
          <div className="border-b-2 border-slate-800 pb-3 flex items-center justify-between">
            <span className="text-xs uppercase font-black text-cyan-400 font-mono tracking-tight flex items-center gap-1.5">
              <Sparkles className="w-5 h-5 text-cyan-400 animate-pulse" />
              Green Audit Controller
            </span>
            <span className="text-[9px] font-black text-yellow-400 bg-yellow-950/80 px-2 py-0.5 border border-yellow-700 uppercase font-mono">
              Civic Command HUD
            </span>
          </div>
          
          <form onSubmit={handleUpdateReporterData} className="space-y-4 font-mono text-xs font-bold text-white">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-300 uppercase block tracking-wider font-black">Select Street to Analyze & Audit</label>
              <select
                value={selectedStreet?.name || ''}
                onChange={(e) => {
                  const found = streets.find(s => s.name === e.target.value);
                  if (found) {
                    setSelectedStreet(found);
                  }
                }}
                className="w-full p-2.5 bg-slate-900 border-2 border-slate-700 text-xs text-white font-black outline-none focus:border-cyan-400"
              >
                {streets.map(s => (
                  <option key={s.name} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-300 uppercase block tracking-wider font-black">Resident / Eco-Drive Notes</label>
              <textarea
                value={reportNotes}
                onChange={(e) => setReportNotes(e.target.value)}
                placeholder="Log active environmental metrics or community reports here..."
                className="w-full p-2.5 bg-slate-900 border-2 border-slate-700 text-xs text-white font-bold outline-none h-20 focus:border-cyan-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[9px] text-slate-400 uppercase block tracking-wider font-bold">Volunteers Count</label>
                <input
                  type="number"
                  min="0"
                  value={reportVolunteers}
                  onChange={(e) => setReportVolunteers(Number(e.target.value))}
                  className="w-full p-2 bg-slate-900 border border-slate-700 text-xs text-white font-black outline-none"
                />
              </div>
              <div>
                <label className="text-[9px] text-slate-400 uppercase block tracking-wider font-bold">Manually Overwrite Rating</label>
                <select
                  value={reportRating}
                  onChange={(e) => setReportRating(Number(e.target.value))}
                  className="w-full p-2 bg-slate-900 border border-slate-700 text-xs text-white font-black outline-none"
                >
                  {[1, 2, 3, 4, 5].map(v => (
                    <option key={v} value={v}>{v} Stars</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 p-3 bg-slate-900/60 border border-slate-800">
              <span className="text-[9px] text-yellow-400 uppercase font-black tracking-widest block border-b border-slate-800 pb-1">
                Live Parameter Manipulation (MCD Ground Telemetry)
              </span>
              
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-slate-300 font-bold">Rooftop Solar Plant:</span>
                <button
                  type="button"
                  onClick={() => {
                    if (!selectedStreet) return;
                    const val = !selectedStreet.hasRooftopSolar;
                    const updated = streets.map(s => s.name === selectedStreet.name ? { 
                      ...s, 
                      hasRooftopSolar: val,
                      taskCompletions: { ...s.taskCompletions, renewable_energy: val ? 10 : 0 }
                    } : s);
                    setStreets(updated);
                    const fresh = updated.find(s => s.name === selectedStreet.name);
                    if (fresh) setSelectedStreet(fresh);
                    setToast({
                      message: val ? "Solar panels registered (10x runs). Ground verified!" : "Solar infrastructure removed.",
                      type: "info"
                    });
                  }}
                  className={`px-3 py-1 text-[9px] font-black uppercase border-2 ${
                    selectedStreet?.hasRooftopSolar 
                      ? 'bg-green-600 text-black border-black font-black' 
                      : 'bg-slate-800 text-slate-400 border-slate-700 font-bold'
                  }`}
                >
                  {selectedStreet?.hasRooftopSolar ? 'Installed (10x Done)' : 'Install Now'}
                </button>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-slate-300">
                  <span className="font-bold">Waste Segregation Accuracy:</span>
                  <span className="text-cyan-400 font-bold">{selectedStreet?.wasteSegregationAccuracy || 0}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={selectedStreet?.wasteSegregationAccuracy || 0}
                  onChange={(e) => {
                    if (!selectedStreet) return;
                    const val = parseInt(e.target.value);
                    const updated = streets.map(s => s.name === selectedStreet.name ? { 
                      ...s, 
                      wasteSegregationAccuracy: val,
                      taskCompletions: { ...s.taskCompletions, waste_segregation: val >= 100 ? 10 : Math.floor(val/10) }
                    } : s);
                    setStreets(updated);
                    const fresh = updated.find(s => s.name === selectedStreet.name);
                    if (fresh) setSelectedStreet(fresh);
                  }}
                  className="w-full accent-cyan-400 cursor-pointer bg-slate-800 h-1"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-slate-300">
                  <span className="font-bold">Water Saved (Household):</span>
                  <span className="text-cyan-400 font-bold">{selectedStreet?.waterSavedPercentage || 0}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={selectedStreet?.waterSavedPercentage || 0}
                  onChange={(e) => {
                    if (!selectedStreet) return;
                    const val = parseInt(e.target.value);
                    const updated = streets.map(s => s.name === selectedStreet.name ? { 
                      ...s, 
                      waterSavedPercentage: val,
                      taskCompletions: { ...s.taskCompletions, water_conservation: val >= 40 ? 10 : Math.floor(val/4) }
                    } : s);
                    setStreets(updated);
                    const fresh = updated.find(s => s.name === selectedStreet.name);
                    if (fresh) setSelectedStreet(fresh);
                  }}
                  className="w-full accent-cyan-400 cursor-pointer bg-slate-800 h-1"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-black uppercase border-2 border-slate-600 transition shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-yellow-400" />
              Apply Parameters
            </button>
          </form>

          <div className="border-2 border-cyan-500 p-4 bg-slate-950/80 space-y-3 pt-3 text-white">
            <div className="flex justify-between items-center border-b border-cyan-900 pb-1.5">
              <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest font-mono flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-cyan-400 animate-bounce" />
                🏢 Sadiq Nagar Landmarks ({SADIQ_NAGAR_PLACES.length})
              </span>
              <span className="text-[9px] font-black bg-cyan-900 text-cyan-200 px-1.5 py-0.5 uppercase border border-cyan-800 font-mono">
                Active Registry
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 font-mono">
              {SADIQ_NAGAR_PLACES.map((place) => {
                const isSelected = selectedEsriPlace?.name === place.name;
                return (
                  <button
                    type="button"
                    key={place.name}
                    onClick={() => {
                      setAutoOrbit(false);
                      setSelectedEsriPlace(place);
                      if (mapInstanceRef.current) {
                        mapInstanceRef.current.setView([place.lat, place.lng], 18);
                        mapInstanceRef.current.eachLayer((layer: any) => {
                          if (layer instanceof L.Marker) {
                            const latLng = layer.getLatLng();
                            if (Math.abs(latLng.lat - place.lat) < 0.0001 && Math.abs(latLng.lng - place.lng) < 0.0001) {
                              layer.openPopup();
                            }
                          }
                        });
                      }
                      setToast({ message: `Fly-to centered on: ${place.name}`, type: "success" });
                    }}
                    className={`text-left p-2 border text-[9px] transition cursor-pointer flex flex-col gap-1 ${
                      isSelected
                        ? 'bg-emerald-950/40 border-emerald-500 text-white shadow-[2px_2px_0px_0px_rgba(16,185,129,0.5)]'
                        : 'bg-slate-900/90 border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-1">
                      <span className="font-bold uppercase tracking-tight leading-tight truncate max-w-[120px]">
                        {place.name.replace(", Sadiq Nagar", "")}
                      </span>
                      <span className="px-1 bg-emerald-500/20 text-emerald-400 text-[7px] border border-emerald-500/30 font-black shrink-0">
                        {place.ecoScore}
                      </span>
                    </div>
                    <span className="text-[7.5px] text-slate-400 font-mono uppercase tracking-wider block truncate">
                      {place.category}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedEsriPlace && (
              <div className="bg-slate-900 p-2.5 border border-slate-800 text-[9px] font-mono leading-relaxed space-y-1">
                <div className="flex justify-between text-yellow-400 font-black border-b border-slate-800 pb-1 mb-1">
                  <span className="uppercase text-[8px] truncate max-w-[200px]">{selectedEsriPlace.name}</span>
                  <span className="text-[8px] shrink-0">{selectedEsriPlace.ecoScore} Rating</span>
                </div>
                <p className="text-slate-300 text-[8.5px] leading-snug">{selectedEsriPlace.description}</p>
                <div className="flex justify-between items-center text-emerald-400 font-bold pt-1 border-t border-slate-800/50">
                  <span className="text-[7px] text-slate-500">MUNICIPAL METRIC:</span>
                  <span className="text-[8px]">{selectedEsriPlace.metric}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* AI PHOTO VERIFIER */}
        <div className="border-4 border-[#10B981] p-6 bg-[#091D16] shadow-[8px_8px_0px_0px_rgba(16,185,129,0.15)] space-y-5 text-white col-span-1">
          <div className="border-b-2 border-emerald-900 pb-3 flex items-center justify-between">
            <span className="text-xs uppercase font-black text-emerald-400 font-mono flex items-center gap-1.5">
              <Camera className="w-5 h-5 text-emerald-400 animate-pulse" />
              AI Photo Verifier
            </span>
            <span className="text-[9px] font-black text-emerald-400 bg-emerald-950/80 px-2 py-0.5 border border-emerald-800 uppercase font-mono">
              Proof Analyzer
            </span>
          </div>

          <p className="text-xs text-slate-300 font-mono leading-relaxed">
            Upload images proving tree planting or waste cleanup. AI analyzes the photo with 100% precision, registers active runs, and increments milestones!
          </p>

          <div className="space-y-2">
            <label className="relative border-2 border-dashed border-emerald-500 bg-slate-900/60 hover:bg-slate-900 p-6 flex flex-col items-center justify-center gap-2 cursor-pointer transition min-h-[120px] text-center border-black">
              <input 
                type="file" 
                accept="image/*" 
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    if (typeof reader.result === 'string') {
                      handlePhotoUpload(reader.result, file.type);
                    }
                  };
                  reader.readAsDataURL(file);
                }}
                className="hidden" 
                disabled={isScanning}
              />
              <UploadCloud className="w-8 h-8 text-emerald-400 animate-bounce" />
              <span className="text-xs font-black text-white uppercase">Browse & Select Image Proof</span>
            </label>
          </div>

          {evidencePreview && (
            <div className="border-2 border-emerald-500 bg-black relative overflow-hidden aspect-video shadow-lg">
              <img 
                src={evidencePreview} 
                alt="Evidence frame" 
                className="w-full h-full object-cover opacity-80" 
                referrerPolicy="no-referrer"
              />
              {isScanning && (
                <>
                  <div className="absolute inset-x-0 h-1 bg-green-400 shadow-[0_0_15px_#4ade80] animate-scan top-0" />
                  <div className="absolute inset-0 bg-green-500/10 pointer-events-none flex flex-col justify-end p-2.5 font-mono text-[8px] text-green-400">
                    <span className="truncate uppercase font-bold text-yellow-300">Phase: {scanStatus}</span>
                  </div>
                </>
              )}
              {!isScanning && verificationResult?.verified && (
                <div className="absolute top-2 right-2 bg-green-500 text-black font-black text-[9px] px-2 py-1 shadow-md uppercase tracking-wider flex items-center gap-1 border border-black animate-scale-in">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                </div>
              )}
            </div>
          )}

          {verificationResult && !isScanning && (
            <div className={`p-3 border-2 font-mono text-xs leading-normal space-y-1.5 ${
              verificationResult.verified ? 'bg-green-950/80 text-green-200 border-green-600' : 'bg-red-950/80 text-red-200 border-red-600'
            }`}>
              <div className="flex justify-between items-center border-b border-white/10 pb-1">
                <span className="font-black uppercase flex items-center gap-1.5 text-[10px]">
                  {verificationResult.verified ? `Approved (+${verificationResult.points} pts)` : 'Unverified File'}
                </span>
                <span className="text-[9px] bg-black/40 px-1.5 py-0.5">
                  Confidence: {verificationResult.confidenceScore}%
                </span>
              </div>
              <p className="text-[10px] leading-relaxed">{verificationResult.description}</p>
            </div>
          )}

          <div className="space-y-2 pt-3 border-t border-emerald-900">
            <span className="text-[9px] text-slate-400 uppercase block font-mono font-black tracking-wide">
              Test instantly with local evidence samples:
            </span>
            <div className="grid grid-cols-3 gap-2">
              {SAMPLE_EVIDENCE_PICS.map(pic => (
                <button
                  key={pic.id}
                  onClick={() => handlePhotoUpload(pic.imageUrl, "image/jpeg", pic.sampleType)}
                  className="p-1.5 border border-emerald-800 bg-slate-900/60 hover:bg-slate-900 text-left cursor-pointer flex flex-col justify-between h-[60px] select-none hover:border-emerald-400 transition shadow-md active:translate-x-0.5"
                >
                  <span className="text-[8.5px] font-black leading-tight text-white block truncate">{pic.name}</span>
                  <span className="text-[7.5px] text-slate-400 block truncate">{pic.description}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* CarbonQuest Neighborhood League & Impact Tracker */}
      {selectedStreet && (
        <div className="border-4 border-black bg-[#fafaf6] p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-5">
          <div className="flex justify-between items-center border-b-2 border-black pb-2">
            <span className="text-xs uppercase font-black text-emerald-950 font-mono tracking-tight flex items-center gap-1.5">
              🏆 CarbonQuest: Sadiq Nagar League & Impact Tracker
            </span>
            <span className="text-xs font-black text-indigo-700 uppercase font-mono">
              LEAGUE POSITION: #{getStreetRank(selectedStreet.name)} OF {streets.length}
            </span>
          </div>

          {/* Multiplayer Competitive League Board */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
            <div className="border-2 border-black p-3 bg-white space-y-2 col-span-1">
              <h4 className="font-black text-black uppercase tracking-wide border-b border-black/10 pb-1 flex items-center gap-1">
                ⭐ Neighborhood Standings
              </h4>
              <div className="space-y-1">
                {sortedStreets.map((street, index) => {
                  const isCurrent = street.name === selectedStreet.name;
                  const totalScore = getStreetScore(street);
                  return (
                    <div 
                      key={street.name} 
                      onClick={() => setSelectedStreet(street)}
                      className={`p-1.5 border border-black/10 flex justify-between items-center cursor-pointer ${
                        isCurrent ? 'bg-amber-100 border-black font-black' : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <span className="truncate max-w-[120px]">#{index + 1} &bull; {street.name.replace("Sadiq Nagar ", "")}</span>
                      <span className="text-emerald-700 font-bold shrink-0">{totalScore} pts</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border-2 border-black p-3 bg-emerald-50/50 space-y-2 col-span-2">
              <h4 className="font-black text-emerald-950 uppercase tracking-wide border-b border-black/10 pb-1 flex items-center justify-between">
                <span>⚡ Active Neighborhood Impact: {selectedStreet.name}</span>
                <span className="text-[10px] bg-black text-white px-1.5 py-0.5 font-bold uppercase shrink-0">
                  {getStreetScore(selectedStreet)} cumulative pts
                </span>
              </h4>
              <div className="grid grid-cols-2 gap-2 text-[11px] leading-relaxed">
                <div className="bg-white p-2 border border-black/10">
                  <div className="text-slate-500 uppercase font-bold text-[8.5px]">Carbon Reduced:</div>
                  <div className="text-lg font-black text-emerald-700">
                    {(getStreetScore(selectedStreet) * 0.082).toFixed(2)} metric tons
                  </div>
                </div>
                <div className="bg-white p-2 border border-black/10">
                  <div className="text-slate-500 uppercase font-bold text-[8.5px]">Verified Eco-Volunteers:</div>
                  <div className="text-lg font-black text-indigo-700">
                    {selectedStreet.volunteerCount || 12} Citizens
                  </div>
                </div>
              </div>
              <p className="text-[9px] text-slate-500 font-semibold leading-relaxed">
                Points are certified dynamically by AI Photo uploads or municipal official verification. Participate in regional eco-tasks below to lift your neighborhood in the Delhi league!
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 font-mono">
            {ENVIRONMENTAL_TASKS.map(task => {
              const completions = selectedStreet.taskCompletions?.[task.id] || 0;
              const isCertified = selectedStreet.taskGovtCertified?.[task.id] || false;
              const hasPoints = completions >= 10 && isCertified;

              return (
                <div 
                  key={task.id}
                  className={`border-2 border-black p-3 space-y-2 transition ${
                    hasPoints 
                      ? 'bg-emerald-50 border-emerald-500 shadow-md' 
                      : completions >= 10 
                        ? 'bg-amber-50 border-amber-500'
                        : 'bg-white border-slate-300'
                  }`}
                >
                  <div className="flex justify-between items-start gap-1">
                    <span className="flex items-center gap-1.5 font-black text-[11px] text-black">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/40" style={{ backgroundColor: task.color }} />
                      <span>{task.name}</span>
                    </span>
                    <span className="text-[9px] bg-black text-white px-1 py-0.5 font-black uppercase">
                      +{task.points} PTS
                    </span>
                  </div>

                  <div className="text-[8.5px] text-slate-600 bg-slate-100 p-1 border border-black/10">
                    {task.pointsCriteria}
                  </div>

                  <div className="flex justify-between items-center pt-1.5 border-t border-dashed border-slate-200">
                    <div className="flex items-center gap-1">
                      <span className="text-[8px] font-bold text-slate-500">RUNS:</span>
                      <div className="flex items-center border border-black bg-white overflow-hidden text-[9px]">
                        <button
                          type="button"
                          onClick={() => handleUpdateCompletions(selectedStreet.name, task.id, -1)}
                          className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-black border-r border-black font-black"
                        >
                          -
                        </button>
                        <span className="px-1.5 py-0.5 font-black text-black min-w-[25px] text-center">
                          {completions}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateCompletions(selectedStreet.name, task.id, 1)}
                          className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-black border-l border-black font-black"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <label 
                      className={`flex items-center gap-1 px-1.5 py-0.5 border border-black cursor-pointer select-none text-[8.5px] font-black uppercase transition ${
                        isCertified ? 'bg-green-600 text-white' : 'bg-amber-100 text-amber-950 border-amber-500'
                      }`}
                    >
                      <input 
                        type="checkbox"
                        checked={isCertified}
                        onChange={() => handleToggleGovtCertified(selectedStreet.name, task.id)}
                        className="w-3 h-3 rounded-none focus:ring-0 text-green-600"
                      />
                      <span>Tested</span>
                    </label>
                  </div>

                  <div className="text-[8px] font-black text-right">
                    {hasPoints ? (
                      <span className="text-green-700">🟢 LEAGUE CREDITED (+{task.points} Pts)</span>
                    ) : completions >= 10 ? (
                      <span className="text-amber-700 animate-pulse">⚠️ Awaiting Certification</span>
                    ) : (
                      <span className="text-slate-400">🔒 Needs {10 - completions} runs</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Register New Sadiq Nagar Street */}
      <div className="border-4 border-black p-5 bg-yellow-50/40 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4 max-w-xl">
        <div className="border-b-2 border-black/20 pb-2 flex justify-between items-center">
          <span className="text-xs uppercase font-black text-black font-mono">Register New Eco-3D Street</span>
          <span className="text-[10px] font-bold text-slate-500 uppercase font-mono">Scalable Grid</span>
        </div>

        <form onSubmit={handleCreateStreet} className="space-y-4 font-mono text-xs font-bold">
          <div>
            <label className="text-[9.5px] text-slate-600 uppercase block mb-1 font-black">New Street Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Sector 2 Central Avenue"
              value={newStreetName}
              onChange={(e) => setNewStreetName(e.target.value)}
              className="w-full p-2 bg-white border-2 border-black text-xs font-black outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[9.5px] text-slate-600 uppercase block mb-1 font-black">Zone Type</label>
              <select
                value={newStreetType}
                onChange={(e) => setNewStreetType(e.target.value as any)}
                className="w-full p-2 bg-white border-2 border-black text-xs font-black outline-none"
              >
                <option value="residential">Residential</option>
                <option value="school-zone">School Zone</option>
                <option value="park-lane">Park Lane</option>
                <option value="commercial">Commercial Zone</option>
              </select>
            </div>

            <div>
              <label className="text-[9.5px] text-slate-600 uppercase block mb-1 font-black">Coordinates</label>
              <div className="p-2 bg-white border-2 border-black text-xs truncate text-slate-500 font-bold">
                Auto Generated
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2 bg-[#0B0F19] hover:bg-slate-800 text-white text-xs font-black uppercase border-2 border-black transition shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-yellow-400" />
            Register New Street in MCD Ledger
          </button>
        </form>
      </div>

      {/* DYNAMIC STREET LEDGER */}
      <div className="bg-[#0B0F19] border-4 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] text-white space-y-4 font-mono">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-3 gap-3">
          <div className="space-y-1">
            <h3 className="text-sm font-black uppercase text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-green-400" />
              Eco 3D Green Benchmarks & Environmental Ledger
            </h3>
            <p className="text-[9.5px] text-slate-400">
              Tabular scoring matrix detailing street ranking based on completed regional sustainability tasks.
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <span className="text-[9px] bg-slate-800 px-2.5 py-1 text-slate-300 font-bold border border-slate-700">
              Streets: {streets.length}
            </span>
            <span className="text-[9px] bg-green-950 px-2.5 py-1 text-green-400 font-bold border border-green-800 animate-pulse">
              Total Score: {streets.reduce((sum, s) => sum + getStreetScore(s), 0)} PTS
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse border border-slate-800">
            <thead>
              <tr className="bg-slate-900 border-b border-slate-800 font-sans text-[10px] uppercase text-slate-300">
                <th className="py-2.5 px-3 border-r border-slate-800">Street Name</th>
                <th className="py-2.5 px-3 border-r border-slate-800">Completed Checklist Tasks</th>
                <th className="py-2.5 px-3 border-r border-slate-800 text-center">Breakdown</th>
                <th className="py-2.5 px-3 border-r border-slate-800 text-center">Total Score</th>
                <th className="py-2.5 px-3 text-center">MCD Rank</th>
              </tr>
            </thead>
            <tbody className="text-[10px]">
              {sortedStreets.map((street, idx) => {
                const total = getStreetScore(street);
                const pointsArr = calculatePoints(street);
                const isSelected = selectedStreet?.name === street.name;

                return (
                  <tr 
                    key={street.name}
                    onClick={() => {
                      setSelectedStreet(street);
                      if (mapInstanceRef.current && STREET_PATHS_GPS[street.name]) {
                        mapInstanceRef.current.setView(STREET_PATHS_GPS[street.name][0], 17);
                      }
                    }}
                    className={`border-b border-slate-800 hover:bg-slate-900/60 transition cursor-pointer ${
                      isSelected ? 'bg-slate-800/80 font-bold text-white border-l-4 border-l-green-500' : 'text-slate-300'
                    }`}
                  >
                    <td className="py-2.5 px-3 border-r border-slate-800 font-bold">
                      <div className="flex items-center gap-1.5">
                        {street.type === 'school-zone' && <School className="w-3.5 h-3.5 text-[#E57373]" />}
                        {street.type === 'park-lane' && <Trees className="w-3.5 h-3.5 text-[#81C784]" />}
                        {street.type === 'residential' && <Home className="w-3.5 h-3.5 text-[#64B5F6]" />}
                        {street.type === 'commercial' && <Globe className="w-3.5 h-3.5 text-[#BA68C8]" />}
                        <span>{street.name}</span>
                      </div>
                    </td>

                    <td className="py-2.5 px-3 border-r border-slate-800 text-slate-400">
                      {street.tasks.length > 0 ? (
                        <div className="flex flex-wrap gap-1 max-w-sm">
                          {street.tasks.map(tId => {
                            const taskObj = ENVIRONMENTAL_TASKS.find(t => t.id === tId);
                            return taskObj ? (
                              <span 
                                key={tId} 
                                className="px-1 py-0.5 text-[8px] border font-black uppercase text-white"
                                style={{ backgroundColor: `${taskObj.color}20`, borderColor: taskObj.color, color: taskObj.color }}
                              >
                                {taskObj.name}
                              </span>
                            ) : null;
                          })}
                        </div>
                      ) : (
                        <span className="text-slate-600 font-black">None</span>
                      )}
                    </td>

                    <td className="py-2.5 px-3 border-r border-slate-800 text-center font-mono font-bold text-[9px] text-slate-400">
                      {pointsArr.length > 0 ? pointsArr.join(' + ') : '0'}
                    </td>

                    <td className="py-2.5 px-3 border-r border-slate-800 text-center font-black text-green-400 text-[11px]">
                      {total} PTS
                    </td>

                    <td className="py-2.5 px-3 text-center text-yellow-400 font-bold">
                      #{idx + 1}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Floating System Messages / Toasts */}
      {toast && (
        <div className={`fixed bottom-5 left-5 z-50 p-4 border-4 border-black font-mono text-xs font-black flex items-center gap-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition ${
          toast.type === 'success' 
            ? 'bg-green-100 text-green-950 border-green-500' 
            : toast.type === 'error'
              ? 'bg-red-100 text-red-950 border-red-500'
              : 'bg-blue-100 text-blue-950 border-blue-500'
        }`}>
          <span className="shrink-0 text-sm">
            {toast.type === 'success' ? '🟢' : toast.type === 'error' ? '🔴' : '🔵'}
          </span>
          <span>{toast.message}</span>
        </div>
      )}

    </div>
  );
}
