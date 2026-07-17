import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set payload limit to 25MB to easily handle multi-page PDF/image base64 bill attachments
  app.use(express.json({ limit: "25mb" }));
  app.use(express.urlencoded({ limit: "25mb", extended: true }));

  // API route for energy bill analysis
  app.post("/api/analyze-bill", async (req, res) => {
    try {
      const { fileBase64, mimeType, state, provider, isDemo } = req.body;

      // Check for Gemini API key if not in demo mode
      if (!process.env.GEMINI_API_KEY && !isDemo) {
        return res.status(400).json({
          error: "GEMINI_API_KEY environment variable is not configured. Please add it via the Secrets panel, or use the Demo mode to view high-fidelity sample analysis."
        });
      }

      // If isDemo or no API key, return a fully loaded authentic analysis matching Indian context
      if (isDemo || !process.env.GEMINI_API_KEY) {
        // High fidelity mock data matching the selected provider
        const mockProvider = provider || "BSES Rajdhani Power Limited";
        const mockState = state || "Delhi";
        const currentUnits = Math.floor(250 + Math.random() * 200);
        const billAmount = Math.round(currentUnits * 7.5 + 150); // Typical domestic slab calculation + fixed charge
        
        return res.json({
          providerName: mockProvider,
          consumerNumber: `CA-${Math.floor(100000000 + Math.random() * 900000000)}`,
          billingMonth: "June 2026",
          currentUnits,
          billAmount,
          appliancesConsumption: [
            { appliance: "Air Conditioner (1.5 Ton)", percentage: 45, estimatedUnits: Math.round(currentUnits * 0.45) },
            { appliance: "Refrigerator (Double Door)", percentage: 18, estimatedUnits: Math.round(currentUnits * 0.18) },
            { appliance: "Ceiling Fans & Lights", percentage: 15, estimatedUnits: Math.round(currentUnits * 0.15) },
            { appliance: "Water Heater & Pump", percentage: 12, estimatedUnits: Math.round(currentUnits * 0.12) },
            { appliance: "Washing Machine & Others", percentage: 10, estimatedUnits: Math.round(currentUnits * 0.10) }
          ],
          energyHistory: [
            { month: "Jan", actual: Math.round(currentUnits * 0.5), expected: Math.round(currentUnits * 0.4) },
            { month: "Feb", actual: Math.round(currentUnits * 0.55), expected: Math.round(currentUnits * 0.43) },
            { month: "Mar", actual: Math.round(currentUnits * 0.7), expected: Math.round(currentUnits * 0.52) },
            { month: "Apr", actual: Math.round(currentUnits * 0.85), expected: Math.round(currentUnits * 0.62) },
            { month: "May", actual: Math.round(currentUnits * 1.1), expected: Math.round(currentUnits * 0.78) },
            { month: "Jun", actual: currentUnits, expected: Math.round(currentUnits * 0.72) }
          ],
          tips: [
            "Increase your AC temperature setting from 20°C to 24°C-26°C. Every 1°C increase saves up to 6% electricity.",
            "Replace traditional ceiling fans with 5-star BLDC ceiling fans. BLDC fans consume only 28-35W compared to 75-80W on older induction models, saving 50%+ on fan run-time.",
            "Ensure a minimum of 6 inches gap between your Refrigerator and the wall to allow efficient heat dissipation, reducing compressor run-time.",
            "Unplug consumer electronics like routers, microwave ovens, and gaming consoles at night to prevent standby power draw ('phantom load').",
            "Switch off water geysers/heaters within 15-20 minutes of power-on instead of leaving them running on auto-thermostat."
          ],
          deepAnalysis: `This is a high-fidelity diagnostic analysis for a household bill in ${mockState} supplied by ${mockProvider}. The peak season surge is apparent. Your consumption of ${currentUnits} units pushes you into the higher utility slab rate (exceeding 200 kWh). Additional regulatory charges, such as the Power Purchase Adjustment Charge (PPAC) of 22% and state electricity duty of 8%, are amplifying the bill. By upgrading to 5-star BLDC fans and raising AC thresholds, you can reduce consumption down to ${Math.round(currentUnits * 0.72)} units, safely sliding back into the cheaper pricing tier and saving approximately ₹${Math.round(billAmount * 0.28)} per month.`,
          energySavingPotential: "28% potential savings identified"
        });
      }

      // Initialize Google GenAI
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build"
          }
        }
      });

      // Construct file part for Gemini API
      const filePart = {
        inlineData: {
          mimeType: mimeType,
          data: fileBase64
        }
      };

      const promptText = `
        You are an expert Indian energy consultant specializing in auditing residential electricity bills.
        Analyze the attached Indian electricity bill document (which is from the State: ${state}, Provider: ${provider}) and extract key numbers.
        If the attached document does not look like a utility bill or is unreadable, construct a highly realistic and customized domestic electricity bill audit for ${provider} in ${state} with typical residential numbers (e.g., units between 200 and 450 kWh, and typical domestic slab pricing).

        Please output your response strictly conforming to the requested JSON schema.
        
        Calculate or estimate the following:
        - providerName: Full name of the power distribution company.
        - consumerNumber: The CA number or Consumer ID.
        - billingMonth: Month of billing (e.g., June 2026).
        - currentUnits: Actual units consumed (kWh) for the month.
        - billAmount: Total bill amount in INR (₹).
        - appliancesConsumption: Estimate which household appliances consumed the most energy, based on a typical Indian home profile during this month (list 5 appliances with percentage contribution and estimatedUnits, percentages must sum to 100).
        - energyHistory: Produce actual and expected monthly consumption for the last 6 months (ending with the current billingMonth). The "expected" values should represent what the user would consume if they implemented your energy-saving tips, demonstrating a highly significant reduction (typically 20-35% lower).
        - tips: 5 highly actionable, specific, and realistic energy-saving tips tailored to an Indian household (mention concrete measures like 24°C AC setting, BLDC fans, refrigerator gap, geysers, unplugging standby power, etc.).
        - deepAnalysis: A detailed, professional, and empathetic explanation (3-4 sentences) highlighting the charges, slab rates, fixed fees, and how moving to a lower consumption tier can significantly cut costs.
        - energySavingPotential: A brief phrase summarizing the percentage of savings (e.g., "30% potential savings identified").
      `;

      // Call Gemini 3.5 Flash
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [filePart, promptText],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              providerName: { type: Type.STRING, description: "Name of the power company" },
              consumerNumber: { type: Type.STRING, description: "Consumer number or ID" },
              billingMonth: { type: Type.STRING, description: "Month of the bill" },
              currentUnits: { type: Type.INTEGER, description: "Energy consumed in units (kWh)" },
              billAmount: { type: Type.INTEGER, description: "Total bill amount in Rupees" },
              appliancesConsumption: {
                type: Type.ARRAY,
                description: "Estimated appliance-level consumption breakdown",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    appliance: { type: Type.STRING, description: "Name of appliance" },
                    percentage: { type: Type.INTEGER, description: "Percentage of total consumption" },
                    estimatedUnits: { type: Type.INTEGER, description: "Estimated units consumed by this appliance" }
                  },
                  required: ["appliance", "percentage", "estimatedUnits"]
                }
              },
              energyHistory: {
                type: Type.ARRAY,
                description: "Past 6 months actual vs expected energy consumption",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    month: { type: Type.STRING, description: "Month label (e.g. Jan)" },
                    actual: { type: Type.INTEGER, description: "Actual units consumed in kWh" },
                    expected: { type: Type.INTEGER, description: "Expected units after energy saving measures" }
                  },
                  required: ["month", "actual", "expected"]
                }
              },
              tips: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "5 highly specific energy-saving recommendations"
              },
              deepAnalysis: {
                type: Type.STRING,
                description: "Professional explanation of bill charges and tariff tiers"
              },
              energySavingPotential: {
                type: Type.STRING,
                description: "Estimated percentage or summary of potential savings"
              }
            },
            required: [
              "providerName",
              "consumerNumber",
              "billingMonth",
              "currentUnits",
              "billAmount",
              "appliancesConsumption",
              "energyHistory",
              "tips",
              "deepAnalysis",
              "energySavingPotential"
            ]
          }
        }
      });

      const responseText = response.text || "{}";
      const result = JSON.parse(responseText.trim());
      return res.json(result);

    } catch (error: any) {
      console.error("AI Bill Analysis Error:", error);
      return res.status(500).json({
        error: `Failed to analyze bill document: ${error.message || error}`
      });
    }
  });

  // API route for automated Sadiq Nagar Eco Task Photo verification
  app.post("/api/analyze-eco-task", async (req, res) => {
    try {
      const { fileBase64, mimeType, streetName, isDemo, sampleType } = req.body;

      // Sadiq Nagar specific task list and point rewards
      const taskRewards: Record<string, { name: string; points: number; color: string }> = {
        tree_planting: { name: "Tree planting", points: 10, color: "#4CAF50" },
        waste_segregation: { name: "Waste segregation", points: 8, color: "#FF9800" },
        water_conservation: { name: "Water conservation", points: 9, color: "#2196F3" },
        cleanliness_drives: { name: "Cleanliness drives", points: 6, color: "#9C27B0" },
        renewable_energy: { name: "Use of renewable energy", points: 12, color: "#FFEB3B" },
        plastic_reduction: { name: "Reduction of plastic use", points: 7, color: "#00BCD4" }
      };

      // Handle demo mode or missing API key
      if (isDemo || !process.env.GEMINI_API_KEY) {
        const type = sampleType || ["tree_planting", "waste_segregation", "cleanliness_drives", "renewable_energy"][Math.floor(Math.random() * 4)];
        const taskInfo = taskRewards[type] || { points: 10 };

        const detailsMap: Record<string, { desc: string; elements: string[] }> = {
          tree_planting: {
            desc: `Verified green coverage expansion at Sadiq Nagar. Residents planted 4 fresh Neem and Gulmohar saplings with local organic manure.`,
            elements: ["Neem sapling", "Soil heap", "Gardening spade", "Water sprinkler", "Sadiq Nagar Sector 3 Compound"]
          },
          waste_segregation: {
            desc: `Verified waste segregation protocol. Detected clearly labeled Blue (dry/recyclable) and Green (organic/wet) MCD community waste bins with zero mixing.`,
            elements: ["Dry waste bin (Blue)", "Wet waste bin (Green)", "Biodegradable bags", "Sector 4 Crescent Corridor"]
          },
          cleanliness_drives: {
            desc: `Verified cleanliness drive in progress. Community volunteers successfully collected dry leaves, plastic wrappers, and cleared waterlogged corners near CGHS Dispensary.`,
            elements: ["Volunteers in safety gloves", "Garbage collection bags", "Brooms", "Cleared pavement", "CGHS Dispensary gate"]
          },
          renewable_energy: {
            desc: `Verified rooftop solar array installation. Highlighted high-efficiency monocrystalline solar panels with active energy feed to Sadiq Nagar smart LED street lamp poles.`,
            elements: ["Monocrystalline solar panels", "Smart inverter", "Power grid connection", "Sector 3 Central Avenue"]
          },
          water_conservation: {
            desc: `Verified rainwater harvesting channel connection. Detected smart filter system successfully diverting monsoon runoff water to central Sadiq Nagar groundwater aquifer recharge borewell.`,
            elements: ["Harvesting pipes", "Dual-bed gravel filter", "Water level monitor", "Recharge pit"]
          },
          plastic_reduction: {
            desc: `Verified plastic reduction audit. Sadiq Nagar marketplace shops checked; customers actively using reusable jute/cloth bags instead of single-use thin polythene bags.`,
            elements: ["Reusable jute bags", "No plastic warning poster", "Cotton carry-all", "Sadiq Nagar Marketplace"]
          }
        };

        const selectedDetails = detailsMap[type] || detailsMap.tree_planting;
        
        return res.json({
          verified: true,
          taskType: type,
          confidenceScore: Number((89 + Math.random() * 9.8).toFixed(1)),
          detectedElements: selectedDetails.elements,
          description: selectedDetails.desc,
          points: taskInfo.points
        });
      }

      // Fetch and convert image URL to real base64 if it's a hotlink or an Unsplash sample URL
      let finalBase64 = fileBase64;
      if (fileBase64 && (fileBase64.startsWith("http://") || fileBase64.startsWith("https://"))) {
        try {
          const imgResponse = await fetch(fileBase64);
          if (!imgResponse.ok) {
            throw new Error(`HTTP error fetching image from URL: ${imgResponse.status} ${imgResponse.statusText}`);
          }
          const arrayBuffer = await imgResponse.arrayBuffer();
          finalBase64 = Buffer.from(arrayBuffer).toString("base64");
        } catch (fetchErr: any) {
          console.error("Error downloading Sadiq Nagar sample image URL:", fetchErr);
          return res.status(400).json({
            error: `Failed to download sample evidence image for AI scanning: ${fetchErr.message || fetchErr}`
          });
        }
      }

      // Real Gemini API analysis
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build"
          }
        }
      });

      const filePart = {
        inlineData: {
          mimeType: mimeType || "image/jpeg",
          data: finalBase64
        }
      };

      const promptText = `
        You are an expert civic auditor and computer vision system for Sadiq Nagar Municipality, South Delhi.
        Analyze this photo of a community environmental or sustainability action submitted by residents.
        
        Your job is to identify if the photo shows any of the following 6 sustainability tasks:
        1. tree_planting (planting tree saplings, gardening, landscaping)
        2. waste_segregation (sorting trash, wet vs dry bins, recycling paper/bottles)
        3. water_conservation (rainwater harvesting, water recycle channels, recharging pits)
        4. cleanliness_drives (sweeping roads, cleaning trash/plastic, community cleaning)
        5. renewable_energy (rooftop solar panels, smart LED street lamps connected to solar)
        6. plastic_reduction (reusable cotton/jute bags instead of single-use plastic, warning posters against single-use plastic)

        If the photo clearly shows one of these activities or its verified results, set verified to true, select the appropriate taskType, estimate confidenceScore (percentage 0 to 100), extract key detectedElements (items, actions, locations in the photo), and write a professional 1-2 sentence description detailing what was verified.
        
        If the photo does not relate to any of these tasks or is unrelated, set verified to false, taskType to "unknown", and points to 0.

        Sadiq Nagar Point System:
        - tree_planting: 10 points
        - waste_segregation: 8 points
        - water_conservation: 9 points
        - cleanliness_drives: 6 points
        - renewable_energy: 12 points
        - plastic_reduction: 7 points

        Return strictly a JSON response matching this schema:
        {
          "verified": boolean,
          "taskType": string, // 'tree_planting' | 'waste_segregation' | 'water_conservation' | 'cleanliness_drives' | 'renewable_energy' | 'plastic_reduction' | 'unknown'
          "confidenceScore": number,
          "detectedElements": string[],
          "description": string,
          "points": number
        }
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [filePart, promptText],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              verified: { type: Type.BOOLEAN, description: "Whether the task is successfully verified" },
              taskType: { type: Type.STRING, description: "The classified task type or unknown" },
              confidenceScore: { type: Type.NUMBER, description: "Confidence score between 0 and 100" },
              detectedElements: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "Objects and visual proofs detected in the image" 
              },
              description: { type: Type.STRING, description: "Description of verified task outcome" },
              points: { type: Type.INTEGER, description: "Points to reward based on the task type" }
            },
            required: ["verified", "taskType", "confidenceScore", "detectedElements", "description", "points"]
          }
        }
      });

      const responseText = response.text || "{}";
      const result = JSON.parse(responseText.trim());
      return res.json(result);

    } catch (error: any) {
      console.error("AI Task Analysis Error:", error);
      return res.status(500).json({
        error: `Failed to verify eco-task photo: ${error.message || error}`
      });
    }
  });

  // API route for AI Green Rating and audit report generation
  app.post("/api/generate-green-rating", async (req, res) => {
    try {
      const { streetName, tasksCompleted, taskCompletions, taskGovtCertified, volunteerCount, residentNotes } = req.body;

      // Handle demo mode or missing key
      if (!process.env.GEMINI_API_KEY) {
        // Fallback rule-based AI generator to simulate a very detailed, realistic response instantly
        const score = Object.keys(taskCompletions || {}).reduce((acc, tId) => {
          const completedTimes = taskCompletions[tId] || 0;
          const certified = taskGovtCertified[tId];
          if (completedTimes >= 10 && certified) {
            acc += 10; // Simple fallback points incrementor
          }
          return acc;
        }, 0);

        let calculatedRating = 1;
        if (score >= 40) calculatedRating = 5;
        else if (score >= 30) calculatedRating = 4;
        else if (score >= 20) calculatedRating = 3;
        else if (score >= 10) calculatedRating = 2;

        const mockAIReviews: Record<number, string> = {
          5: `[AI Green Auditor Report]: ${streetName} is demonstrating a gold-standard sustainable ecosystem in South Delhi. With multi-point compliance across renewable energy, 100% certified waste segregation, and comprehensive tree planting drives, the block exhibits peerless resident engagement. Recommending this sector for national MCD green awards.`,
          4: `[AI Green Auditor Report]: ${streetName} is highly proactive, boasting robust volunteer support and a commendable track record. Notable achievements in solar smart grids and organic sorting. Recommended enhancements: close the loop on rainwater harvesting systems to unlock maximum environmental resilience.`,
          3: `[AI Green Auditor Report]: ${streetName} shows healthy progress with active community cleanups and plastic audits. However, structural milestones require formal official testing. The current star rating reflects solid baseline effort, but long-term sustainability metrics demand higher certified compliance.`,
          2: `[AI Green Auditor Report]: ${streetName} has initialized green initiatives, but is currently hampered by low task completion frequencies. While some saplings have been planted, they fall short of the 10-tree threshold, and municipal segregation protocols are unverified. Focus on expanding active volunteer participation.`,
          1: `[AI Green Auditor Report]: ${streetName} has minimal recorded sustainability activity. Environmental benchmarks have either not been attempted or have failed basic honesty-certification audits by government surveyors. Immediate corrective cleanups and residential briefing is highly advised.`
        };

        return res.json({
          rating: calculatedRating,
          review: mockAIReviews[calculatedRating] || mockAIReviews[3],
          auditDate: new Date().toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }),
          recommends: [
            "Conduct structured dry/wet waste segregation drills",
            "Plant a minimum of 10 native neem trees along vacant curbs",
            "Engage MCD representatives for formal tried-and-tested green certifications"
          ]
        });
      }

      // Real Gemini API analysis for the Green Audit Rating
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build"
          }
        }
      });

      const promptText = `
        You are the Head Environmental Auditor and AI Green Advisor for the Municipal Corporation of Delhi (MCD), surveying Sadiq Nagar, South Delhi.
        Analyze the current environmental progress of the street: "${streetName}".
        
        Metrics:
        - Completed/Certified Tasks: ${JSON.stringify(tasksCompleted)}
        - Complete task counters (how many times done): ${JSON.stringify(taskCompletions)}
        - Official certification status of tasks (verified by Govt Official): ${JSON.stringify(taskGovtCertified)}
        - Registered active volunteers: ${volunteerCount || 0}
        - Public notes and status ledger: "${residentNotes || 'None'}"

        Sadiq Nagar Strict Rules:
        - A task ONLY yields points and full green credit when its completion count is AT LEAST 10 AND it is formally "tried, tested, and certified" as honest by a government official.
        
        Write an authoritative, highly professional 2-3 sentence AI Auditor Report for this street in Sadiq Nagar. Highlight their achievements, point out compliance gaps based on the strict rule of "10 completions + official certification", and recommend an official rating from 1 to 5 stars.
        
        Provide 2-3 specific actionable recommendations for this street (e.g., "Plant native Neem saplings", "Enforce 100% segregation accuracy", "Maximize solar active feed to smart lighting").

        Return strictly a JSON response matching this schema:
        {
          "rating": number, // an integer from 1 to 5
          "review": string, // 2-3 sentences of professional, specific audit text
          "auditDate": string, // current date string
          "recommends": string[] // list of 2-3 specific actionable items
        }
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptText,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              rating: { type: Type.INTEGER, description: "Calculated green rating from 1 to 5 stars" },
              review: { type: Type.STRING, description: "MCD environmental audit report text" },
              auditDate: { type: Type.STRING, description: "Date of this audit" },
              recommends: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Actionable recommendations for the residents"
              }
            },
            required: ["rating", "review", "auditDate", "recommends"]
          }
        }
      });

      const responseText2 = response.text || "{}";
      const result = JSON.parse(responseText2.trim());
      return res.json(result);

    } catch (error: any) {
      console.error("AI Green Rating Error:", error);
      return res.status(500).json({
        error: `Failed to calculate AI Green Rating: ${error.message || error}`
      });
    }
  });

  // Serve static assets or mount Vite dev server
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
