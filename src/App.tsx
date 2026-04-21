/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useReducer, useMemo, Dispatch, useState, useEffect, useRef, ChangeEvent } from 'react';
import { 
  LayoutDashboard, 
  Search, 
  Palette, 
  Eye, 
  ArrowRight,
  Shield,
  Zap,
  Brain,
  Link as LinkIcon,
  ChevronRight,
  Key,
  Check,
  Upload,
  X,
  Loader2,
  Camera,
  Info,
  RotateCcw,
  Edit3,
  ArrowLeft,
  Code,
  Copy,
  Save,
  MoreHorizontal,
  Monitor,
  Menu,
  HelpCircle,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---

type Screen = 'dashboard' | 'analyze' | 'customize' | 'preview';

interface ShopifyProduct {
  name: string;
  category: string;
  benefit: string;
  image: string;
  price: string;
}

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface State {
  currentScreen: Screen;
  apiKey: string;
  referenceUrl: string;
  screenshotFile: File | null;
  screenshotPreview: string | null;
  extractedPattern: any | null;
  headlineVariations: string[];
  selectedHeadline: string;
  subHeadline: string;
  ctaText: string;
  styleTokens: Record<string, any>;
  shopifyProduct: ShopifyProduct;
  analysisStatus: string[];
  isAnalyzing: boolean;
  error: string | null;
  toasts: Toast[];
}

type Action =
  | { type: 'SET_SCREEN'; payload: Screen }
  | { type: 'SET_API_KEY'; payload: string }
  | { type: 'SET_URL'; payload: string }
  | { type: 'SET_SCREENSHOT'; payload: { file: File | null; preview: string | null } }
  | { type: 'SET_EXTRACTED_PATTERN'; payload: any }
  | { type: 'SET_HEADLINE_VARIATIONS'; payload: string[] }
  | { type: 'SELECT_HEADLINE'; payload: string }
  | { type: 'SET_SUBHEADLINE'; payload: string }
  | { type: 'SET_CTA'; payload: string }
  | { type: 'SET_STYLE_TOKENS'; payload: Record<string, any> }
  | { type: 'SET_SHOPIFY_PRODUCT'; payload: Partial<ShopifyProduct> }
  | { type: 'ADD_STATUS'; payload: string }
  | { type: 'SET_ANALYZING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'ADD_TOAST'; payload: { message: string; type: 'success' | 'error' | 'info' } }
  | { type: 'REMOVE_TOAST'; payload: number }
  | { type: 'RESET' };

// --- State Management ---

const initialState: State = {
  currentScreen: 'dashboard',
  apiKey: '',
  referenceUrl: '',
  screenshotFile: null,
  screenshotPreview: null,
  extractedPattern: null,
  headlineVariations: [],
  selectedHeadline: '',
  subHeadline: '',
  ctaText: '',
  styleTokens: {},
  shopifyProduct: {
    name: '',
    category: '',
    benefit: '',
    image: '',
    price: ''
  },
  analysisStatus: [],
  isAnalyzing: false,
  error: null,
  toasts: []
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_SCREEN':
      return { ...state, currentScreen: action.payload };
    case 'SET_API_KEY':
      return { ...state, apiKey: action.payload };
    case 'SET_URL':
      return { ...state, referenceUrl: action.payload };
    case 'SET_SCREENSHOT':
      return { ...state, screenshotFile: action.payload.file, screenshotPreview: action.payload.preview };
    case 'SET_EXTRACTED_PATTERN':
      return { ...state, extractedPattern: action.payload };
    case 'SET_HEADLINE_VARIATIONS':
      return { ...state, headlineVariations: action.payload };
    case 'SELECT_HEADLINE':
      return { ...state, selectedHeadline: action.payload };
    case 'SET_SUBHEADLINE':
      return { ...state, subHeadline: action.payload };
    case 'SET_CTA':
      return { ...state, ctaText: action.payload };
    case 'SET_STYLE_TOKENS':
      return { ...state, styleTokens: { ...state.styleTokens, ...action.payload } };
    case 'SET_SHOPIFY_PRODUCT':
      return { ...state, shopifyProduct: { ...state.shopifyProduct, ...action.payload } };
    case 'ADD_STATUS':
      return { ...state, analysisStatus: [...state.analysisStatus, action.payload] };
    case 'SET_ANALYZING':
      return { ...state, isAnalyzing: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'ADD_TOAST':
      return { 
        ...state, 
        toasts: [...state.toasts, { id: Date.now(), ...action.payload }] 
      };
    case 'REMOVE_TOAST':
      return { 
        ...state, 
        toasts: state.toasts.filter(t => t.id !== action.payload) 
      };
    case 'RESET':
      return { ...initialState, apiKey: state.apiKey };
    default:
      return state;
  }
}

// --- Components ---

const Sidebar = ({ state, dispatch, isMobile, onClose }: { state: State; dispatch: Dispatch<Action>; isMobile?: boolean; onClose?: () => void }) => {
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'analyze', label: 'New Analysis', icon: Search },
    { id: 'customize', label: 'Customize', icon: Palette },
    { id: 'preview', label: 'Preview', icon: Eye },
  ];

  const handleNav = (id: Screen) => {
    dispatch({ type: 'SET_SCREEN', payload: id });
    if (onClose) onClose();
  };

  const getApiIndicator = () => {
    if (!state.apiKey) return { color: 'bg-gray-500', text: 'Empty' };
    if (state.apiKey.length < 20) return { color: 'bg-red-500', text: 'Key too short' };
    return { color: 'bg-[#00d4aa]', text: 'Key set ✓' };
  };

  const indicator = getApiIndicator();

  return (
    <aside className={`${isMobile ? 'w-[280px]' : 'w-[220px]'} fixed top-0 left-0 h-full bg-[#111118] border-r border-[#1e1e2e] flex flex-col z-[100] overflow-hidden`}>
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#6c47ff] opacity-50"></div>
      <div className="p-6">
        <div className="flex items-center justify-between mb-10 group">
          <div className="flex items-center gap-2">
            <Zap size={24} className="text-[#6c47ff] fill-[#6c47ff]/10 group-hover:fill-[#6c47ff]/20 transition-all font-bold" />
            <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-[#6c47ff] to-[#00d4aa] font-sans">PAGE FORGE</span>
          </div>
          {isMobile && (
            <button onClick={onClose} className="text-[#6b7280]">
              <X size={20} />
            </button>
          )}
        </div>

        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const isActive = state.currentScreen === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id as Screen)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                  isActive 
                    ? 'bg-[#6c47ff]/10 text-[#6c47ff] border-l-2 border-[#6c47ff]' 
                    : 'text-[#6b7280] hover:text-[#f0f0f8] hover:bg-white/5'
                }`}
              >
                <Icon size={18} className={isActive ? 'text-[#6c47ff]' : 'group-hover:text-[#f0f0f8]'} />
                <span className="text-sm font-semibold font-sans">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-8">
          {!showConfirmReset ? (
            <button 
              onClick={() => setShowConfirmReset(true)}
              className="px-4 py-2 text-xs font-bold text-[#6b7280] hover:text-[#6c47ff] flex items-center gap-2 transition-colors uppercase tracking-widest font-mono"
            >
              <RotateCcw size={12} /> New Project
            </button>
          ) : (
            <div className="px-4 py-3 bg-[#16161f] rounded-lg border border-[#1e1e2e] space-y-2">
              <p className="text-[10px] text-[#f0f0f8] font-bold">Are you sure?</p>
              <div className="flex gap-2">
                <button 
                  onClick={() => {
                    dispatch({ type: 'RESET' });
                    dispatch({ type: 'SET_SCREEN', payload: 'analyze' });
                    setShowConfirmReset(false);
                  }}
                  className="px-2 py-1 bg-[#6c47ff] text-white text-[10px] rounded font-bold"
                >
                  Yes
                </button>
                <button 
                  onClick={() => setShowConfirmReset(false)}
                  className="px-2 py-1 bg-[#111118] text-[#6b7280] text-[10px] rounded font-bold border border-[#1e1e2e]"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-auto p-6 border-t border-[#1e1e2e]">
        <div className="flex flex-col gap-2 font-mono">
          <div className="flex items-center justify-between">
            <label className="text-[10px] uppercase tracking-widest text-[#6b7280] flex items-center gap-1 font-bold">
              <Key size={10} /> API Key
            </label>
            <div className="flex items-center gap-1.5">
              <div className={`w-1.5 h-1.5 rounded-full ${indicator.color} animate-pulse`}></div>
              <span className="text-[8px] text-[#6b7280] font-bold uppercase truncate max-w-[60px]">{indicator.text}</span>
            </div>
          </div>
          <input
            type="password"
            placeholder="sk-..."
            value={state.apiKey}
            onChange={(e) => {
              const val = e.target.value;
              dispatch({ type: 'SET_API_KEY', payload: val });
              localStorage.setItem('pageForgeApiKey', val);
            }}
            className="w-full bg-[#16161f] border border-[#1e1e2e] rounded-md px-3 py-2 text-xs text-[#f0f0f8] focus:outline-none focus:border-[#6c47ff] transition-colors font-mono"
          />
        </div>
      </div>
    </aside>
  );
};

const AnalyzeScreen = ({ state, dispatch }: { state: State; dispatch: Dispatch<Action> }) => {
  const [step, setStep] = useState(1);
  const [productMode, setProductMode] = useState<'manual' | 'shopify'>('manual');
  const [isFetchingShopify, setIsFetchingShopify] = useState(false);
  const [shopifySuccess, setShopifySuccess] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (file: File) => {
    if (file && (file.type === 'image/png' || file.type === 'image/jpeg' || file.type === 'image/webp')) {
      setIsProcessingFile(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        dispatch({ 
          type: 'SET_SCREENSHOT', 
          payload: { file, preview: reader.result as string } 
        });
        setIsProcessingFile(false);
        dispatch({ type: 'ADD_TOAST', payload: { message: 'Image captured successfully', type: 'success' } });
      };
      reader.onerror = () => {
        setIsProcessingFile(false);
        dispatch({ type: 'ADD_TOAST', payload: { message: 'Error reading file', type: 'error' } });
      };
      reader.readAsDataURL(file);
    } else {
      dispatch({ 
        type: 'ADD_TOAST', 
        payload: { message: 'Please upload a PNG, JPG or WebP image.', type: 'error' } 
      });
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  useEffect(() => {
    const handleGlobalPaste = (e: ClipboardEvent) => {
      // Only capture paste if we are on step 1 and no input has focus or it's the URL input
      const activeElement = document.activeElement;
      const isInputFocused = activeElement?.tagName === 'INPUT' || activeElement?.tagName === 'TEXTAREA';
      
      // If the URL input is focused, we let it handle text paste normally
      // But if there's an image in the clipboard, we want to capture it regardless
      if (step !== 1) return;
      
      const items = e.clipboardData?.items;
      if (!items) return;
      
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf("image") !== -1) {
          const file = items[i].getAsFile();
          if (file) {
            processFile(file);
            dispatch({ type: 'ADD_TOAST', payload: { message: 'Image pasted from clipboard!', type: 'success' } });
            e.preventDefault(); // Prevent text paste if an image was handled
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handleGlobalPaste);
    return () => window.removeEventListener('paste', handleGlobalPaste);
  }, [step]);

  const mockFetchShopify = () => {
    setIsFetchingShopify(true);
    setShopifySuccess(false);
    setTimeout(() => {
      const mockData = {
        name: "CloudStep Insoles",
        category: "Running Accessories", 
        benefit: "Eliminates knee and heel pain during long runs",
        image: "https://via.placeholder.com/600x600/6c47ff/ffffff?text=Product",
        price: "₦18,500"
      };
      dispatch({ type: 'SET_SHOPIFY_PRODUCT', payload: mockData });
      setIsFetchingShopify(false);
      setShopifySuccess(true);
    }, 1500);
  };

  const runExtraction = async () => {
    if (!state.apiKey) {
      dispatch({ type: 'ADD_TOAST', payload: { message: 'Please enter your Gemini API key in the sidebar first.', type: 'error' } });
      return;
    }

    try {
      const apiKey = state.apiKey;
      const baseUrl = `https://generativelanguage.googleapis.com/v1beta/models`;
      const visionUrl = `${baseUrl}/gemini-2.0-flash:generateContent?key=${apiKey}`;
      const textUrl = `${baseUrl}/gemini-2.0-flash:generateContent?key=${apiKey}`;

      const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

      // Step 1: Initializing
      dispatch({ type: 'ADD_STATUS', payload: '📸 Screenshot received, preparing analysis...' });
      await sleep(600);

      // Step 2: Vision Analysis
      dispatch({ type: 'ADD_STATUS', payload: '🔍 Sending to Gemini Vision...' });
      
      const screenshotBase64 = state.screenshotPreview?.split(',')[1] || '';
      
      const visionResponse = await fetch(visionUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              {
                inline_data: {
                  mime_type: "image/png",
                  data: screenshotBase64
                }
              },
              {
                text: `You are a CRO analyst and UI pattern recognition engine. Analyze this e-commerce landing page screenshot.
                Return ONLY a valid JSON object — no markdown, no backticks, no explanation. Use exactly this schema:
                
                {
                  "layout": {
                    "heroType": "left-aligned | right-aligned | centered | split | fullwidth-video",
                    "sectionOrder": ["hero", "social-proof", "features", "cta"],
                    "columnStructure": "1-col | 2-col | 3-col | hybrid"
                  },
                  "style": {
                    "primaryButtonColor": "#hex",
                    "primaryButtonTextColor": "#hex",
                    "backgroundColorHero": "#hex",
                    "fontPairingHeadline": "font name or sans-serif",
                    "borderRadius": "none | subtle | rounded | pill",
                    "designMood": "minimal | bold | playful | luxury | clinical"
                  },
                  "copy": {
                    "h1Text": "exact h1 text if visible",
                    "h1Formula": "Benefit+SocialProof | Question+Solution | Command+Offer | Fear+Relief | Identity+Aspiration",
                    "h1EmotionalAngle": "comfort | status | fear | curiosity | urgency | belonging",
                    "ctaText": "exact CTA button text",
                    "subheadText": "subhead text or null"
                  },
                  "conversionMechanics": {
                    "urgencySignal": "countdown | low-stock | none",
                    "trustBadges": ["money-back", "secure-checkout", "free-shipping"],
                    "aboveTheFoldCTA": true
                  }
                }
                
                Fill every field. If a value cannot be determined from the screenshot, use your best inference. Never use null except for subheadText if truly absent.`
              }
            ]
          }]
        })
      });

      if (!visionResponse.ok) throw new Error(`Vision API error: ${visionResponse.statusText}`);
      const visionData = await visionResponse.json();
      let rawText = visionData.candidates[0].content.parts[0].text;
      
      let parsedPattern;
      try {
        parsedPattern = JSON.parse(rawText);
      } catch (e) {
        const cleaned = rawText.replace(/```json|```/g, '').trim();
        try {
          parsedPattern = JSON.parse(cleaned);
        } catch (e2) {
          dispatch({ type: 'ADD_STATUS', payload: '⚠️ Pattern extraction partial — using defaults' });
          parsedPattern = {
            layout: { heroType: 'centered', sectionOrder: ['hero', 'features', 'cta'], columnStructure: '1-col' },
            style: { primaryButtonColor: '#6c47ff', primaryButtonTextColor: '#ffffff', backgroundColorHero: '#0a0a0f', fontPairingHeadline: 'Inter', borderRadius: 'rounded', designMood: 'bold' },
            copy: { h1Text: 'Value Proposition Here', h1Formula: 'Direct', h1EmotionalAngle: 'curiosity', ctaText: 'Shop Now', subheadText: null },
            conversionMechanics: { urgencySignal: 'none', trustBadges: ['secure-checkout'], aboveTheFoldCTA: true }
          };
        }
      }

      dispatch({ type: 'ADD_STATUS', payload: `✅ Layout detected: ${parsedPattern.layout.heroType}` });
      dispatch({ type: 'ADD_STATUS', payload: `✅ Formula detected: ${parsedPattern.copy.h1Formula}` });
      dispatch({ type: 'ADD_STATUS', payload: `✅ Emotional angle: ${parsedPattern.copy.h1EmotionalAngle}` });
      dispatch({ type: 'ADD_STATUS', payload: '✅ Style tokens extracted' });
      
      dispatch({ type: 'SET_EXTRACTED_PATTERN', payload: parsedPattern });
      dispatch({ type: 'SET_STYLE_TOKENS', payload: {
        ctaBg: parsedPattern.style.primaryButtonColor,
        ctaText: parsedPattern.style.primaryButtonTextColor,
        heroBg: parsedPattern.style.backgroundColorHero,
        borderRadius: parsedPattern.style.borderRadius,
        mood: parsedPattern.style.designMood
      }});

      // Step 3: Headlines
      dispatch({ type: 'ADD_STATUS', payload: '🧠 Generating headline variations...' });
      
      const headlinesResponse = await fetch(textUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `You are a direct-response e-commerce copywriter.
              
              COMPETITOR HEADLINE: "${parsedPattern.copy.h1Text}"
              DETECTED FORMULA: ${parsedPattern.copy.h1Formula}
              EMOTIONAL ANGLE: ${parsedPattern.copy.h1EmotionalAngle}
              
              MY PRODUCT NAME: ${state.shopifyProduct.name}
              MY PRODUCT CATEGORY: ${state.shopifyProduct.category}
              MY PRODUCT CORE BENEFIT: ${state.shopifyProduct.benefit}
              
              Write exactly 3 headline variations for MY PRODUCT that:
              - Use the same sentence structure as the competitor headline
              - Preserve the ${parsedPattern.copy.h1EmotionalAngle} emotional angle
              - Are 100% original — zero borrowed phrases
              - Are 6-14 words each
              - Sound like a human copywriter, not an AI
              
              Return ONLY a JSON array of exactly 3 strings.
              No explanation. No numbering. No markdown.
              Example: ["Headline One Here", "Headline Two Here", "Headline Three"]`
            }]
          }]
        })
      });

      if (!headlinesResponse.ok) throw new Error(`Headlines API error: ${headlinesResponse.statusText}`);
      const headlinesData = await headlinesResponse.json();
      let headlinesText = headlinesData.candidates[0].content.parts[0].text;
      let headlineVariations = [];
      try {
        headlineVariations = JSON.parse(headlinesText);
      } catch (e) {
        headlineVariations = JSON.parse(headlinesText.replace(/```json|```/g, '').trim());
      }
      dispatch({ type: 'SET_HEADLINE_VARIATIONS', payload: headlineVariations });

      // Step 4: Subheadline
      dispatch({ type: 'ADD_STATUS', payload: '✍️ Generating adapted subheadline...' });
      
      const subheadResponse = await fetch(textUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `You are an e-commerce copywriter.
              
              COMPETITOR SUBHEAD: "${parsedPattern.copy.subheadText || 'No subhead detected'}"
              MY PRODUCT: ${state.shopifyProduct.name}, BENEFIT: ${state.shopifyProduct.benefit}
              
              Write one subheadline for MY PRODUCT. Keep the same persuasion structure. Max 22 words. Sound human.
              Return ONLY the subheadline string. No quotes, no labels.`
            }]
          }]
        })
      });

      if (!subheadResponse.ok) throw new Error(`Subhead API error: ${subheadResponse.statusText}`);
      const subheadData = await subheadResponse.json();
      const subheadText = subheadData.candidates[0].content.parts[0].text.trim();
      
      dispatch({ type: 'ADD_STATUS', payload: '✅ Subheadline generated' });
      dispatch({ type: 'SET_SUBHEADLINE', payload: subheadText });

      // Step 5: Finalizing
      dispatch({ type: 'ADD_STATUS', payload: '⚡ Building your page...' });
      await sleep(800);
      dispatch({ type: 'ADD_STATUS', payload: '✅ Analysis complete — 3 headlines ready' });
      
      dispatch({ type: 'SET_ANALYZING', payload: false });
      dispatch({ type: 'SET_SCREEN', payload: 'customize' });

    } catch (error: any) {
      const msg = error.message || 'Unknown error during extraction';
      dispatch({ type: 'SET_ERROR', payload: msg });
      dispatch({ type: 'ADD_STATUS', payload: `❌ Error: ${msg}` });
      dispatch({ type: 'ADD_TOAST', payload: { message: `Extraction failed: ${msg}`, type: 'error' } });
      dispatch({ type: 'SET_ANALYZING', payload: false });
    }
  };

  const handleStartAnalysis = () => {
    dispatch({ type: 'SET_ERROR', payload: null });
    dispatch({ type: 'SET_ANALYZING', payload: true });
    dispatch({ type: 'ADD_STATUS', payload: '⏳ Initializing analysis...' });
    runExtraction();
  };

  if (state.isAnalyzing) {
    return (
      <div className="p-10 min-h-screen max-w-4xl mx-auto">
        <div className="mb-12">
          <h1 className="text-4xl font-extrabold text-[#f0f0f8] tracking-tight mb-2">Extracting Page Pattern...</h1>
          <p className="text-[#6b7280]">Our AI vision model is processing the reference layout.</p>
        </div>

        <div className="bg-[#16161f] border border-[#1e1e2e] rounded-2xl p-10 flex flex-col gap-8">
          <div className="flex items-center justify-center py-12">
            <div className="relative">
              <div className="w-16 h-16 rounded-full bg-[#6c47ff] animate-ping opacity-20"></div>
              <div className="absolute inset-0 w-16 h-16 rounded-full bg-[#6c47ff] flex items-center justify-center shadow-[0_0_20px_rgba(108,71,255,0.5)]">
                <Brain className="text-white" size={32} />
              </div>
            </div>
          </div>

          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
            {state.analysisStatus.map((status, index) => {
              const isLast = index === state.analysisStatus.length - 1;
              return (
                <div key={index} className="flex items-center gap-3 animate-in fade-in slide-in-from-left-2 duration-300">
                  {isLast && !status.startsWith('✅') && !status.startsWith('❌') ? (
                    <div className="w-5 h-5 flex items-center justify-center">
                      <Loader2 size={16} className="text-yellow-500 animate-spin" />
                    </div>
                  ) : status.startsWith('❌') ? (
                    <X size={16} className="text-red-500" />
                  ) : (
                    <Check size={16} className="text-[#00d4aa]" />
                  )}
                  <span className={`text-sm font-mono ${status.startsWith('❌') ? 'text-red-500' : isLast && !status.startsWith('✅') ? 'text-yellow-500 font-bold' : 'text-[#f0f0f8]'}`}>
                    {status}
                    {isLast && !status.startsWith('✅') && !status.startsWith('❌') && <span className="inline-block w-1 h-4 ml-1 bg-yellow-500 animate-pulse align-middle"></span>}
                  </span>
                </div>
              );
            })}
            {state.error && (
              <div className="mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-500 text-sm font-bold flex items-center gap-2">
                <Info size={16} /> {state.error}
              </div>
            )}
          </div>

          {/* Extraction Summary Card */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#111118] border border-[#1e1e2e] rounded-xl p-6"
          >
            <h3 className="text-xs font-bold text-[#6b7280] uppercase tracking-widest font-mono mb-4">Extraction Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-[#6b7280]">Layout Type</span>
                <AnimatePresence mode="wait">
                  <motion.span 
                    key={state.extractedPattern?.layout?.heroType || 'detecting'}
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }}
                    className="font-mono font-bold text-[#6c47ff]"
                  >
                    {state.extractedPattern?.layout?.heroType || "Detecting..."}
                  </motion.span>
                </AnimatePresence>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-[#6b7280]">Copy Formula</span>
                <AnimatePresence mode="wait">
                  <motion.span 
                    key={state.extractedPattern?.copy?.h1Formula || 'detecting'}
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }}
                    className="font-mono font-bold text-[#00d4aa]"
                  >
                    {state.extractedPattern?.copy?.h1Formula || "Detecting..."}
                  </motion.span>
                </AnimatePresence>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-[#6b7280]">Emotional Angle</span>
                <AnimatePresence mode="wait">
                  <motion.span 
                    key={state.extractedPattern?.copy?.h1EmotionalAngle || 'detecting'}
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }}
                    className="font-mono font-bold text-yellow-500"
                  >
                    {state.extractedPattern?.copy?.h1EmotionalAngle || "Detecting..."}
                  </motion.span>
                </AnimatePresence>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-[#6b7280]">Headlines</span>
                <AnimatePresence mode="wait">
                  <motion.span 
                    key={state.headlineVariations.length}
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }}
                    className="font-mono font-bold text-[#f0f0f8]"
                  >
                    {state.headlineVariations.length > 0 ? `${state.headlineVariations.length} Variants Ready` : "Generating..."}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-10 min-h-screen max-w-4xl mx-auto pb-32">
      {/* Wizard Header / Step Indicator */}
      <div className="mb-16">
        <div className="flex items-center justify-between relative max-w-2xl mx-auto mb-4">
          <div className="absolute top-1/2 left-0 w-full h-[1px] bg-[#1e1e2e] -z-10"></div>
          
          {[1, 2, 3].map((num) => {
            const labels = ["Reference Page", "Your Product", "Ready to Extract"];
            const isCompleted = step > num;
            const isActive = step === num;
            return (
              <div key={num} className="flex flex-col items-center bg-[#0a0a0f] px-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 transition-all duration-300 border-2 ${
                  isCompleted ? 'bg-[#00d4aa] border-[#00d4aa]' : 
                  isActive ? 'bg-[#6c47ff] border-[#6c47ff]' : 
                  'bg-[#111118] border-[#1e1e2e] text-[#6b7280]'
                }`}>
                  {isCompleted ? <Check size={16} className="text-white" /> : <span className="text-xs font-bold font-mono">{num}</span>}
                </div>
                <span className={`text-[10px] uppercase tracking-widest font-bold font-mono ${
                  isActive ? 'text-[#f0f0f8]' : 'text-[#6b7280]'
                }`}>{labels[num-1]}</span>
              </div>
            );
          })}
        </div>
      </div>

      {step === 1 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-10">
          <div>
            <h1 className="text-4xl font-extrabold text-[#f0f0f8] tracking-tight mb-2">Drop the competitor's landing page</h1>
            <p className="text-[#6b7280]">We'll extract its layout, style and copywriting formula — not its content.</p>
          </div>

          <div className="space-y-6">
            <div className="group relative">
              <label className="block text-xs font-bold text-[#6b7280] uppercase tracking-widest font-mono mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span>Landing Page URL</span>
                  <LinkIcon size={12} className={state.referenceUrl ? 'text-[#6c47ff]' : ''} />
                </div>
                {state.referenceUrl && (
                  <button 
                    onClick={() => dispatch({ type: 'SET_URL', payload: '' })}
                    className="text-[10px] text-red-500 hover:text-red-400 flex items-center gap-1 transition-colors"
                  >
                    <X size={10} /> Clear
                  </button>
                )}
              </label>
              <div className="relative">
                <input 
                  id="landing-page-url"
                  name="landing-page-url"
                  type="text" 
                  autoFocus
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="https://competitor.com/product-page"
                  value={state.referenceUrl || ''}
                  onChange={(e) => dispatch({ type: 'SET_URL', payload: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && state.referenceUrl && state.screenshotPreview) {
                      setStep(2);
                    }
                  }}
                  className={`w-full bg-[#0d0d16] border rounded-xl px-4 py-4 pr-24 text-[#f0f0f8] focus:outline-none transition-all text-lg placeholder:text-gray-700 ${
                    state.referenceUrl?.startsWith('http') 
                      ? 'border-[#00d4aa]/50 shadow-[0_0_15px_rgba(0,212,170,0.1)]' 
                      : 'border-[#1e1e2e] focus:border-[#6c47ff]'
                  }`}
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                  <button 
                    type="button"
                    onClick={async () => {
                      try {
                        const text = await navigator.clipboard.readText();
                        if (text) {
                          dispatch({ type: 'SET_URL', payload: text.trim() });
                          dispatch({ type: 'ADD_TOAST', payload: { message: 'URL pasted!', type: 'success' } });
                        }
                      } catch (err) {
                        dispatch({ type: 'ADD_TOAST', payload: { message: 'Please use Ctrl+V/Cmd+V to paste', type: 'info' } });
                      }
                    }}
                    className="bg-[#16161f] hover:bg-[#1e1e2e] border border-[#2a2a3a] text-[#f0f0f8] text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all"
                  >
                    PASTE
                  </button>
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <p className="text-[10px] text-[#6b7280] italic">Enter the full URL of the reference product page</p>
                {state.referenceUrl && state.referenceUrl.startsWith('http') && (
                  <motion.span 
                    initial={{ opacity: 0, x: 5 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-[#00d4aa] text-[10px] font-mono font-bold flex items-center gap-1"
                  >
                    <Check size={10} /> Valid Link Detected
                  </motion.span>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#6b7280] uppercase tracking-widest font-mono mb-2">Page Screenshot</label>
              <div className="relative">
                {state.screenshotPreview ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="relative group max-w-2xl"
                  >
                    <div className="absolute inset-0 bg-[#00d4aa] opacity-0 group-hover:opacity-10 rounded-lg transition-opacity pointer-events-none"></div>
                    <img src={state.screenshotPreview} className="max-h-80 rounded-lg object-contain border border-[#1e1e2e] bg-black/20" alt="Preview" />
                    <button 
                      onClick={() => dispatch({ type: 'SET_SCREENSHOT', payload: { file: null, preview: null } })}
                      className="absolute top-3 right-3 bg-red-500 hover:bg-red-600 text-white p-2 rounded-xl transition-all shadow-xl flex items-center gap-1 text-xs font-bold"
                    >
                      <X size={16} /> <span>Remove</span>
                    </button>
                    <div className="mt-3 flex items-center gap-3 text-xs text-[#00d4aa] font-mono bg-[#00d4aa10] w-fit px-3 py-1.5 rounded-full border border-[#00d4aa20]">
                      <Check size={14} />
                      <span className="font-bold">{state.screenshotFile?.name || 'pasted_image.png'}</span>
                      <span className="text-[#6b7280] opacity-50">|</span>
                      <span className="text-[#6b7280]">{( (state.screenshotFile?.size || 0) / 1024).toFixed(1)} KB</span>
                    </div>
                  </motion.div>
                ) : (
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) processFile(file);
                    }}
                    className={`border-2 border-dashed rounded-xl min-h-[200px] flex flex-col items-center justify-center gap-4 cursor-pointer transition-all group relative overflow-hidden ${
                      isDragging 
                        ? 'border-[#6c47ff] bg-[#6c47ff10] scale-[1.02]' 
                        : 'border-[#2a2a3a] hover:border-[#6c47ff]/50 bg-[#111118]/50'
                    }`}
                  >
                    <AnimatePresence>
                      {isProcessingFile && (
                        <motion.div 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="absolute inset-0 bg-[#0a0a0f]/80 flex flex-col items-center justify-center z-10"
                        >
                          <Loader2 className="text-[#6c47ff] animate-spin mb-2" size={32} />
                          <span className="text-xs font-bold text-[#6c47ff] animate-pulse">PROCESSING IMAGE...</span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="relative">
                      <Camera size={40} className={`${isDragging ? 'text-[#6c47ff]' : 'text-[#6b7280] group-hover:text-[#6c47ff]'} transition-all transform ${isDragging ? 'scale-110' : ''}`} />
                      {isDragging && (
                        <motion.div 
                          layoutId="drag-ring"
                          className="absolute inset-0 border-4 border-[#6c47ff] rounded-full animate-ping opacity-30"
                        ></motion.div>
                      )}
                    </div>
                    
                    <div className="text-center">
                      <p className="font-bold text-[#f0f0f8] text-lg">
                        {isDragging ? 'Release to drop your screenshot' : 'Drop reference screenshot here'}
                      </p>
                      <p className="text-sm text-[#6b7280] mt-1 max-w-[240px] mx-auto">
                        Copy a screenshot and press <span className="text-[#6c47ff] font-mono">Cmd/Ctrl+V</span> to paste immediately
                      </p>
                    </div>
                    
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept="image/png, image/jpeg, image/webp" 
                      onChange={handleFileChange} 
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 pt-8">
            <button 
              disabled={!state.referenceUrl || !state.screenshotPreview}
              onClick={() => setStep(2)}
              className={`w-full py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 group relative overflow-hidden ${
                state.referenceUrl && state.screenshotPreview
                  ? 'bg-[#6c47ff] hover:bg-[#5535dd] text-white shadow-[0_0_20px_rgba(108,71,255,0.3)] hover:shadow-[0_0_30px_rgba(108,71,255,0.5)]'
                  : 'bg-[#1e1e2e] text-[#6b7280] cursor-not-allowed'
              }`}
            >
              <AnimatePresence>
                {state.referenceUrl && state.screenshotPreview && (
                  <motion.div 
                    initial={{ x: '-100%' }}
                    animate={{ x: '100%' }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none"
                  />
                )}
              </AnimatePresence>
              Next Step <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              
              {(!state.referenceUrl || !state.screenshotPreview) && (
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-[#1e1e2e] text-[#f0f0f8] text-[10px] px-3 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-[#2a2a3a] pointer-events-none">
                  {!state.referenceUrl ? 'Please enter a URL' : 'Please upload a screenshot'} to proceed
                </div>
              )}
            </button>
            <p className="text-center text-[10px] text-[#6b7280] font-mono uppercase tracking-widest">
              Both URL and Screenshot are required for AI analysis
            </p>
          </div>
        </motion.div>
      )}

      {step === 2 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-10">
          <div>
            <h1 className="text-4xl font-extrabold text-[#f0f0f8] tracking-tight mb-2">Tell us about your product</h1>
            <p className="text-[#6b7280]">This is what we'll write the headlines for.</p>
          </div>

          <div className="flex justify-center">
            <div className="bg-[#16161f] p-1 rounded-xl flex border border-[#1e1e2e]">
              <button 
                onClick={() => setProductMode('manual')}
                className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${productMode === 'manual' ? 'bg-[#6c47ff] text-white' : 'text-[#6b7280] hover:text-[#f0f0f8]'}`}
              >
                Manual Entry
              </button>
              <button 
                onClick={() => setProductMode('shopify')}
                className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${productMode === 'shopify' ? 'bg-[#6c47ff] text-white' : 'text-[#6b7280] hover:text-[#f0f0f8]'}`}
              >
                Shopify Import
              </button>
            </div>
          </div>

          {productMode === 'manual' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#6b7280] uppercase tracking-widest font-mono">Product Name*</label>
                <input 
                  type="text" 
                  placeholder="e.g. CloudStep Insoles"
                  value={state.shopifyProduct.name}
                  onChange={(e) => dispatch({ type: 'SET_SHOPIFY_PRODUCT', payload: { name: e.target.value } })}
                  className="w-full bg-[#16161f] border border-[#1e1e2e] rounded-xl px-4 py-3 text-[#f0f0f8] focus:outline-none focus:border-[#6c47ff] transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#6b7280] uppercase tracking-widest font-mono">Category*</label>
                <input 
                  type="text" 
                  placeholder="e.g. Running Accessories"
                  value={state.shopifyProduct.category}
                  onChange={(e) => dispatch({ type: 'SET_SHOPIFY_PRODUCT', payload: { category: e.target.value } })}
                  className="w-full bg-[#16161f] border border-[#1e1e2e] rounded-xl px-4 py-3 text-[#f0f0f8] focus:outline-none focus:border-[#6c47ff] transition-all"
                />
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="text-xs font-bold text-[#6b7280] uppercase tracking-widest font-mono">Core Benefit*</label>
                <textarea 
                  rows={3}
                  placeholder="What's the single biggest problem it solves?"
                  value={state.shopifyProduct.benefit}
                  onChange={(e) => dispatch({ type: 'SET_SHOPIFY_PRODUCT', payload: { benefit: e.target.value } })}
                  className="w-full bg-[#16161f] border border-[#1e1e2e] rounded-xl px-4 py-3 text-[#f0f0f8] focus:outline-none focus:border-[#6c47ff] transition-all resize-none"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#6b7280] uppercase tracking-widest font-mono">Price</label>
                <input 
                  type="text" 
                  placeholder="e.g. ₦12,500"
                  value={state.shopifyProduct.price}
                  onChange={(e) => dispatch({ type: 'SET_SHOPIFY_PRODUCT', payload: { price: e.target.value } })}
                  className="w-full bg-[#16161f] border border-[#1e1e2e] rounded-xl px-4 py-3 text-[#f0f0f8] focus:outline-none focus:border-[#6c47ff] transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#6b7280] uppercase tracking-widest font-mono">Product Image URL</label>
                <input 
                  type="text" 
                  placeholder="https://..."
                  value={state.shopifyProduct.image}
                  onChange={(e) => dispatch({ type: 'SET_SHOPIFY_PRODUCT', payload: { image: e.target.value } })}
                  className="w-full bg-[#16161f] border border-[#1e1e2e] rounded-xl px-4 py-3 text-[#f0f0f8] focus:outline-none focus:border-[#6c47ff] transition-all"
                />
              </div>
            </div>
          ) : (
            <div className="max-w-xl mx-auto space-y-6 w-full">
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#6b7280] uppercase tracking-widest font-mono">Shopify Store URL</label>
                <input 
                  type="text" 
                  placeholder="yourstore.myshopify.com"
                  className="w-full bg-[#16161f] border border-[#1e1e2e] rounded-xl px-4 py-3 text-[#f0f0f8] focus:outline-none focus:border-[#6c47ff] transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#6b7280] uppercase tracking-widest font-mono">Product ID or Handle</label>
                <input 
                  type="text" 
                  placeholder="e.g. cloudstep-insoles"
                  className="w-full bg-[#16161f] border border-[#1e1e2e] rounded-xl px-4 py-3 text-[#f0f0f8] focus:outline-none focus:border-[#6c47ff] transition-all"
                />
              </div>
              <button 
                onClick={mockFetchShopify}
                disabled={isFetchingShopify}
                className="w-full bg-[#6c47ff] hover:bg-[#5535dd] text-white px-8 py-3 rounded-lg font-bold transition-all flex items-center justify-center gap-2 border border-[#6c47ff]"
              >
                {isFetchingShopify ? <Loader2 size={18} className="animate-spin" /> : <Zap size={18} />}
                {isFetchingShopify ? 'Fetching...' : 'Fetch Product →'}
              </button>
              {shopifySuccess && (
                <p className="text-center text-[#00d4aa] text-sm font-bold animate-in fade-in slide-in-from-top-2 duration-300">✓ Product loaded successfully</p>
              )}
            </div>
          )}

          <div className="flex justify-between pt-8">
            <button 
              onClick={() => setStep(1)}
              className="border border-[#1e1e2e] text-[#6b7280] hover:text-[#f0f0f8] hover:bg-[#1e1e2e] px-8 py-3 rounded-lg font-bold transition-all"
            >
              ← Back
            </button>
            <button 
              disabled={!state.shopifyProduct.name || !state.shopifyProduct.category || !state.shopifyProduct.benefit}
              onClick={() => setStep(3)}
              className="bg-[#6c47ff] hover:bg-[#5535dd] disabled:bg-gray-700 disabled:opacity-50 text-white px-8 py-3 rounded-lg font-bold transition-all flex items-center gap-2 border border-[#6c47ff]"
            >
              Next <ArrowRight size={18} />
            </button>
          </div>
        </motion.div>
      )}

      {step === 3 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-10">
          <div>
            <h1 className="text-4xl font-extrabold text-[#f0f0f8] tracking-tight mb-2">Ready to Extract</h1>
            <p className="text-[#6b7280]">Review your session data before starting AI analysis.</p>
          </div>

          <div className="bg-[#16161f] border border-[#1e1e2e] rounded-2xl overflow-hidden flex flex-col md:flex-row shadow-2xl">
            {/* Left Col: Screenshot */}
            <div className="md:w-1/3 bg-[#111118] relative min-h-[200px] flex items-center justify-center overflow-hidden border-b md:border-b-0 md:border-r border-[#1e1e2e]">
              <img src={state.screenshotPreview || ''} className="absolute inset-0 w-full h-full object-cover blur-md opacity-40" alt="" />
              <div className="relative z-10 text-center px-4">
                <span className="text-[10px] text-[#f0f0f8]/60 font-mono uppercase tracking-[0.3em] font-bold border border-white/20 px-3 py-1 rounded">Pattern Reference Only</span>
              </div>
            </div>
            {/* Right Col: Details */}
            <div className="md:w-2/3 p-8 space-y-6">
              <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                <div>
                  <label className="text-[10px] text-[#6b7280] font-mono uppercase tracking-widest font-bold block mb-1">Reference URL</label>
                  <p className="text-xs text-[#6c47ff] font-mono truncate max-w-[200px]">{state.referenceUrl}</p>
                </div>
                <div>
                  <label className="text-[10px] text-[#6b7280] font-mono uppercase tracking-widest font-bold block mb-1">Product</label>
                  <p className="text-sm font-bold">{state.shopifyProduct.name}</p>
                </div>
                <div>
                  <label className="text-[10px] text-[#6b7280] font-mono uppercase tracking-widest font-bold block mb-1">Category</label>
                  <p className="text-sm text-[#f0f0f8]">{state.shopifyProduct.category}</p>
                </div>
                <div>
                  <label className="text-[10px] text-[#6b7280] font-mono uppercase tracking-widest font-bold block mb-1">Price Point</label>
                  <p className="text-sm text-[#f0f0f8]">{state.shopifyProduct.price || "N/A"}</p>
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] text-[#6b7280] font-mono uppercase tracking-widest font-bold block mb-1">Core Benefit</label>
                  <p className="text-sm text-[#f0f0f8]/80 leading-relaxed italic">
                    "{state.shopifyProduct.benefit.length > 60 ? state.shopifyProduct.benefit.substring(0, 60) + '...' : state.shopifyProduct.benefit}"
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-[#6c47ff]/20 to-[#00d4aa]/10 p-6 rounded-xl border border-[#6c47ff]/30 flex gap-4 items-center">
            <Info className="text-[#6c47ff] shrink-0" size={24} />
            <p className="text-sm text-[#f0f0f8]/80 leading-relaxed">
              Page Forge will extract layout, style and copy <span className="text-[#6c47ff] font-bold">PATTERNS</span> only. No competitor content is stored or reproduced.
            </p>
          </div>

          <div className="pt-4">
            <button 
              onClick={handleStartAnalysis}
              className="w-full bg-[#6c47ff] hover:bg-[#5535dd] text-white py-5 rounded-2xl font-bold text-xl transition-all shadow-[0_0_40px_rgba(108,71,255,0.3)] hover:shadow-[0_0_50px_rgba(108,71,255,0.5)] flex items-center justify-center gap-3 active:scale-[0.98]"
            >
              <Brain size={28} /> Begin Extraction →
            </button>
            <div className="mt-8 flex justify-center">
              <button onClick={() => setStep(2)} className="text-[#6b7280] hover:text-[#f0f0f8] text-sm font-bold flex items-center gap-2">
                ← Return to editor
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

const CustomizeScreen = ({ state, dispatch }: { state: State; dispatch: Dispatch<Action> }) => {
  const [isRegenerating, setIsRegenerating] = useState(false);

  const getLevenshteinDistance = (a: string, b: string): number => {
    const tmp = [];
    for (let i = 0; i <= a.length; i++) tmp[i] = [i];
    for (let j = 0; j <= b.length; j++) tmp[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        tmp[i][j] = a[i - 1] === b[j - 1] ? tmp[i - 1][j - 1] : Math.min(tmp[i - 1][j] + 1, tmp[i][j - 1] + 1, tmp[i - 1][j - 1] + 1);
      }
    }
    return tmp[a.length][b.length];
  };

  const similarityScore = useMemo(() => {
    if (!state.selectedHeadline || !state.extractedPattern?.copy?.h1Text) return null;
    const distance = getLevenshteinDistance(state.selectedHeadline.toLowerCase(), state.extractedPattern.copy.h1Text.toLowerCase());
    const maxLen = Math.max(state.selectedHeadline.length, state.extractedPattern.copy.h1Text.length);
    return (1 - distance / maxLen) * 100;
  }, [state.selectedHeadline, state.extractedPattern]);

  const handleRegenerateHeadlines = async () => {
    if (isRegenerating || !state.apiKey) return;
    setIsRegenerating(true);
    try {
      const apiKey = state.apiKey;
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
      
      const prompt = `You are a direct-response e-commerce copywriter.
      
      COMPETITOR HEADLINE: "${state.extractedPattern?.copy?.h1Text}"
      DETECTED FORMULA: ${state.extractedPattern?.copy?.h1Formula}
      EMOTIONAL ANGLE: ${state.extractedPattern?.copy?.h1EmotionalAngle}
      
      MY PRODUCT NAME: ${state.shopifyProduct.name}
      MY PRODUCT CATEGORY: ${state.shopifyProduct.category}
      MY PRODUCT CORE BENEFIT: ${state.shopifyProduct.benefit}
      
      Write exactly 3 headline variations for MY PRODUCT that:
      - Use the same sentence structure as the competitor headline
      - Preserve the ${state.extractedPattern?.copy?.h1EmotionalAngle} emotional angle
      - Are 100% original — zero borrowed phrases
      - Are 6-14 words each
      - Sound like a human copywriter, not an AI
      
      Return ONLY a JSON array of exactly 3 strings.
      No explanation. No numbering. No markdown.
      Example: ["Headline One Here", "Headline Two Here", "Headline Three"]`;

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });

      if (!response.ok) throw new Error('Regeneration failed');
      const data = await response.json();
      const text = data.candidates[0].content.parts[0].text;
      let variations = [];
      try {
        variations = JSON.parse(text);
      } catch (e) {
        variations = JSON.parse(text.replace(/```json|```/g, '').trim());
      }
      dispatch({ type: 'SET_HEADLINE_VARIATIONS', payload: variations });
      dispatch({ type: 'ADD_TOAST', payload: { message: 'Variations regenerated successfully!', type: 'success' } });
    } catch (error: any) {
      console.error(error);
      dispatch({ type: 'ADD_TOAST', payload: { message: `Regeneration failed: ${error.message}`, type: 'error' } });
    } finally {
      setIsRegenerating(false);
    }
  };

  if (!state.extractedPattern) {
    return (
      <div className="p-10 min-h-screen flex items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#16161f] border border-[#1e1e2e] rounded-2xl p-12 text-center max-w-md shadow-2xl"
        >
          <div className="w-20 h-20 bg-[#111118] border border-[#1e1e2e] rounded-3xl flex items-center justify-center mx-auto mb-6 text-3xl">
            📉
          </div>
          <h2 className="text-2xl font-bold mb-3">No analysis data yet</h2>
          <p className="text-[#6b7280] mb-8 leading-relaxed">Please process a reference page before customizing your assets.</p>
          <button 
            onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'analyze' })}
            className="w-full bg-[#6c47ff] hover:bg-[#5535dd] text-white py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
          >
            <ArrowLeft size={18} /> Run Extraction First
          </button>
        </motion.div>
      </div>
    );
  }

  const getHeadlineEmoji = (index: number) => {
    return ["⚡", "🎯", "🔥"][index] || "⚡";
  };

  const effectiveHeadline = state.selectedHeadline || state.headlineVariations[0] || "Select a headline above";

  return (
    <div className="p-10 min-h-screen max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
        {/* Left Column: Main Editor */}
        <div className="lg:col-span-2 space-y-12">
          {/* Headline Selector */}
          <section className="space-y-6">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-[#f0f0f8]">
                <Zap size={20} className="text-[#6c47ff]" />
                <h2 className="text-2xl font-bold">Choose Your Headline</h2>
              </div>
              <p className="text-[#6b7280] text-sm">All variations use the same proven formula as the reference page.</p>
            </div>

            <div className="grid gap-4">
              {state.headlineVariations.length === 0 ? (
                <div className="h-48 rounded-xl border border-[#1e1e2e] bg-[#16161f] border-dashed flex flex-col items-center justify-center gap-3">
                  <Loader2 className="animate-spin text-[#6c47ff]" size={24} />
                  <span className="text-xs font-bold text-[#6b7280] uppercase tracking-widest font-mono">Generating variations...</span>
                </div>
              ) : (
                state.headlineVariations.map((headline, idx) => {
                  const isSelected = state.selectedHeadline === headline;
                  return (
                    <motion.div 
                      key={idx}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => dispatch({ type: 'SELECT_HEADLINE', payload: headline })}
                      className={`relative p-5 rounded-xl border cursor-pointer transition-all ${
                        isSelected 
                          ? 'bg-[#6c47ff10] border-[#6c47ff] border-l-[3px]' 
                          : 'bg-[#16161f] border-[#1e1e2e] hover:border-[#2a2a3a]'
                      }`}
                    >
                      <span className="text-[10px] font-bold text-[#6b7280] uppercase tracking-widest font-mono">Variation {idx + 1}</span>
                      <p className={`mt-2 text-xl font-semibold leading-tight ${isSelected ? 'text-[#f0f0f8]' : 'text-[#f0f0f8]/80'}`}>
                        {headline}
                      </p>
                      {isSelected && (
                        <div className="mt-4 flex justify-end">
                          <span className="text-[10px] font-bold text-[#00d4aa] uppercase font-mono flex items-center gap-1">
                            <Check size={12} /> Selected
                          </span>
                        </div>
                      )}
                    </motion.div>
                  );
                })
              )}
            </div>

            <button 
              onClick={handleRegenerateHeadlines}
              disabled={isRegenerating || !state.apiKey}
              className={`flex items-center gap-2 text-sm font-bold transition-colors font-mono ${
                isRegenerating ? 'text-[#6b7280] cursor-not-allowed' : 'text-[#6c47ff] hover:text-[#5535dd]'
              }`}
            >
              {isRegenerating ? <Loader2 size={14} className="animate-spin" /> : <RotateCcw size={14} />}
              {isRegenerating ? 'Think Engine Active...' : 'Not feeling these? Regenerate headlines'}
            </button>
          </section>

          {/* Copy Editor */}
          <section className="space-y-6">
            <div className="flex items-center gap-2 text-[#f0f0f8]">
              <Edit3 size={20} className="text-[#6c47ff]" />
              <h2 className="text-2xl font-bold">Refine Your Copy</h2>
            </div>

            <div className="bg-[#16161f] border border-[#1e1e2e] rounded-2xl p-8 space-y-8 shadow-xl">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-bold text-[#6b7280] uppercase tracking-widest font-mono">Subheadline</label>
                    <span className="px-2 py-0.5 rounded-full bg-[#00d4aa10] text-[#00d4aa] text-[10px] font-bold uppercase font-mono">AI Generated</span>
                  </div>
                  <span className="text-[10px] text-[#6b7280] font-mono">{state.subHeadline.length}/120 chars</span>
                </div>
                <textarea 
                  rows={3}
                  value={state.subHeadline}
                  maxLength={120}
                  onChange={(e) => dispatch({ type: 'SET_SUBHEADLINE', payload: e.target.value })}
                  className="w-full bg-[#0d0d16] border border-[#1e1e2e] rounded-xl px-4 py-3 text-[#f0f0f8] focus:outline-none focus:border-[#6c47ff] transition-all resize-none text-sm leading-relaxed"
                />
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold text-[#6b7280] uppercase tracking-widest font-mono">CTA Button Text</label>
                <input 
                  type="text"
                  value={state.ctaText || state.extractedPattern?.copy?.ctaText || "Shop Now"}
                  onChange={(e) => dispatch({ type: 'SET_CTA', payload: e.target.value })}
                  className="w-full bg-[#0d0d16] border border-[#1e1e2e] rounded-xl px-4 py-3 text-[#f0f0f8] focus:outline-none focus:border-[#6c47ff] transition-all text-sm font-bold"
                />
              </div>

              <div className="space-y-3 pt-4 border-t border-[#1e1e2e]/50">
                <div className="flex items-center gap-1.5 mb-1">
                  <label className="text-xs font-bold text-[#6b7280] uppercase tracking-widest font-mono">Detected Formula</label>
                  <Info size={12} className="text-[#6b7280]" />
                </div>
                <div className="bg-[#0d0d16] border border-[#2a2a3a] rounded-lg p-3 text-[#6c47ff] font-mono text-sm inline-block">
                  {state.extractedPattern?.copy?.h1Formula} <span className="text-[#6b7280] mx-2">·</span> {state.extractedPattern?.copy?.h1EmotionalAngle}
                </div>
              </div>
            </div>
          </section>

          {/* Product Data */}
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#f0f0f8]">
                <Search size={20} className="text-[#6c47ff]" />
                <h2 className="text-2xl font-bold">Product Data</h2>
              </div>
              <button 
                onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'analyze' })}
                className="flex items-center gap-1.5 text-xs font-bold text-[#6c47ff] hover:text-[#5535dd] font-mono transition-colors"
              >
                <Edit3 size={12} /> Edit
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Product Name", value: state.shopifyProduct.name },
                { label: "Category", value: state.shopifyProduct.category },
                { label: "Core Benefit", value: state.shopifyProduct.benefit },
                { label: "Price", value: state.shopifyProduct.price || "N/A" }
              ].map((item, idx) => (
                <div key={idx} className="bg-[#16161f] border border-[#1e1e2e] rounded-xl p-4">
                  <p className="text-[10px] text-[#6b7280] font-mono uppercase tracking-widest font-bold mb-1">{item.label}</p>
                  <p className="text-sm font-bold text-[#f0f0f8] line-clamp-1">{item.value}</p>
                </div>
              ))}
            </div>
          </section>

          <button 
            onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'preview' })}
            className="w-full bg-[#6c47ff] hover:bg-[#5535dd] text-white py-4 rounded-xl font-bold text-lg transition-all shadow-[0_0_30px_rgba(108,71,255,0.2)] flex items-center justify-center gap-2"
          >
            Generate Preview <ArrowRight size={20} />
          </button>
        </div>

        {/* Right Column: Style & Preview */}
        <div className="space-y-6 lg:sticky lg:top-8">
          <div className="bg-[#16161f] border border-[#1e1e2e] rounded-2xl p-6 shadow-xl space-y-8">
            <div className="flex items-center gap-2 text-[#f0f0f8]">
              <Palette size={18} className="text-[#6c47ff]" />
              <h3 className="text-lg font-bold">Extracted Style Tokens</h3>
            </div>

            <div className="space-y-6">
              {/* CTA Color */}
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-[10px] text-[#6b7280] font-mono uppercase tracking-widest font-bold">CTA Button Color</label>
                  <div className="flex items-center gap-3 mt-1">
                    <div 
                      className="w-10 h-10 rounded-full border-2 border-white/20 shadow-inner" 
                      style={{ backgroundColor: state.styleTokens.ctaBg || '#6c47ff' }}
                    />
                    <span className="text-xs font-mono font-bold text-[#f0f0f8] tracking-wider uppercase">{state.styleTokens.ctaBg || '#6C47FF'}</span>
                  </div>
                </div>
                <input 
                  type="color" 
                  value={state.styleTokens.ctaBg || '#6c47ff'}
                  onChange={(e) => dispatch({ type: 'SET_STYLE_TOKENS', payload: { ctaBg: e.target.value } })}
                  className="w-8 h-8 rounded cursor-pointer bg-transparent border-0"
                />
              </div>

              {/* Hero Background */}
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-[10px] text-[#6b7280] font-mono uppercase tracking-widest font-bold">Hero Background</label>
                  <div className="flex items-center gap-3 mt-1">
                    <div 
                      className="w-10 h-10 rounded-full border-2 border-white/20 shadow-inner" 
                      style={{ backgroundColor: state.styleTokens.heroBg || '#0a0a0f' }}
                    />
                    <span className="text-xs font-mono font-bold text-[#f0f0f8] tracking-wider uppercase">{state.styleTokens.heroBg || '#0A0A0F'}</span>
                  </div>
                </div>
                <input 
                  type="color" 
                  value={state.styleTokens.heroBg || '#0a0a0f'}
                  onChange={(e) => dispatch({ type: 'SET_STYLE_TOKENS', payload: { heroBg: e.target.value } })}
                  className="w-8 h-8 rounded cursor-pointer bg-transparent border-0"
                />
              </div>

              {/* Border Radius */}
              <div className="space-y-3">
                <label className="text-[10px] text-[#6b7280] font-mono uppercase tracking-widest font-bold">Border Radius</label>
                <div className="flex p-1 bg-[#0d0d16] border border-[#1e1e2e] rounded-xl">
                  {['none', 'rounded', 'pill'].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => dispatch({ type: 'SET_STYLE_TOKENS', payload: { borderRadius: opt } })}
                      className={`flex-1 py-1.5 text-[10px] font-bold uppercase font-mono rounded-lg transition-all ${
                        state.styleTokens.borderRadius === opt 
                          ? 'bg-[#6c47ff] text-white' 
                          : 'text-[#6b7280] hover:text-[#f0f0f8]'
                      }`}
                    >
                      {opt === 'none' ? 'Square' : opt === 'rounded' ? 'Rounded' : 'Pill'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Design Mood */}
              <div className="pt-2">
                <label className="text-[10px] text-[#6b7280] font-mono uppercase tracking-widest font-bold block mb-1.5">Design Mood</label>
                <span className="px-4 py-1 rounded-full bg-[#6c47ff15] text-[#6c47ff] text-xs font-bold font-mono inline-block">
                  {state.styleTokens.mood || 'bold'}
                </span>
              </div>
            </div>
          </div>

          {/* Mini Live Preview */}
          <div className="bg-[#16161f] border border-[#1e1e2e] rounded-2xl p-6 shadow-xl space-y-4">
             <div className="flex items-center gap-2 text-[#f0f0f8]">
              <Eye size={18} className="text-[#6c47ff]" />
              <h3 className="text-lg font-bold">Mini Live Preview</h3>
            </div>
            
            <div className="relative aspect-video w-full rounded-lg overflow-hidden border border-[#2a2a3a] shadow-2xl scale-100 origin-center bg-[#0d0d16]">
              {/* Virtual Viewport */}
              <div className="absolute inset-0 p-4 flex flex-col justify-center items-center text-center space-y-3" style={{ backgroundColor: state.styleTokens.heroBg || '#0a0a0f' }}>
                <p className="text-[10px] font-bold text-[#6c47ff] uppercase tracking-widest">Extracted Pattern ⚡</p>
                <h4 className="text-sm font-bold text-white leading-tight line-clamp-2 max-w-[80%]">
                  {effectiveHeadline}
                </h4>
                <div 
                  className="px-4 py-1.5 text-[8px] font-bold text-white shadow-lg"
                  style={{ 
                    backgroundColor: state.styleTokens.ctaBg || '#6c47ff',
                    color: state.styleTokens.ctaText || '#ffffff',
                    borderRadius: state.styleTokens.borderRadius === 'pill' ? '9999px' : state.styleTokens.borderRadius === 'rounded' ? '6px' : '0px'
                  }}
                >
                  {state.ctaText || state.extractedPattern?.copy?.ctaText || "Shop Now"}
                </div>
              </div>
            </div>
          </div>

          {/* Similarity Check */}
          <div className="bg-[#16161f] border border-[#1e1e2e] rounded-2xl p-6 shadow-xl">
             <div className="flex items-center gap-2 text-[#f0f0f8] mb-4">
              <Shield size={18} className="text-[#6c47ff]" />
              <h3 className="text-lg font-bold">Similarity Check</h3>
            </div>
            
            {!state.selectedHeadline ? (
              <p className="text-sm text-[#6b7280] italic">Select a headline above to see analysis.</p>
            ) : (
              <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                <div className="flex items-end justify-between">
                  <span className="text-xs font-bold font-mono text-[#6b7280]">Originality Score</span>
                  <span className={`text-xl font-extrabold font-mono ${
                    similarityScore! < 40 ? 'text-[#00d4aa]' : similarityScore! < 70 ? 'text-yellow-500' : 'text-red-500'
                  }`}>{(100 - similarityScore!).toFixed(0)}%</span>
                </div>
                
                <div className="w-full h-1.5 bg-[#0d0d16] rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${100 - similarityScore!}%` }}
                    className={`h-full ${
                      similarityScore! < 40 ? 'bg-[#00d4aa]' : similarityScore! < 70 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                  />
                </div>

                <div className="pt-2">
                  {similarityScore! < 40 ? (
                    <div className="flex items-center gap-2 text-[#00d4aa]">
                      <Check size={16} />
                      <span className="text-xs font-bold uppercase tracking-wider">Fully Original</span>
                    </div>
                  ) : similarityScore! < 70 ? (
                    <div className="flex items-center gap-2 text-yellow-500">
                      <Info size={16} />
                      <span className="text-xs font-bold uppercase tracking-wider">Review Suggested</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-red-500">
                      <X size={16} />
                      <span className="text-xs font-bold uppercase tracking-wider">Too Similar — Regenerate</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const SplitRightTemplate = ({ pageData }: { pageData: any }) => {
  const getRadius = (r: string) => {
    if (r === 'pill') return 'rounded-full';
    if (r === 'rounded') return 'rounded-xl';
    if (r === 'subtle') return 'rounded-md';
    return 'rounded-none';
  };

  return (
    <div style={{ backgroundColor: pageData.heroBg }} className="min-h-screen text-white p-12 flex flex-col gap-20">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <div className="flex items-center gap-2 text-sm font-mono tracking-widest text-[#6c47ff] uppercase font-bold">
            {pageData.productName} <span className="text-gray-600">·</span> {pageData.productPrice}
          </div>
          <h1 className="text-5xl font-black leading-tight tracking-tighter">
            {pageData.heroHeadline}
          </h1>
          <p className="text-xl text-gray-400 leading-relaxed max-w-lg">
            {pageData.subHeadline}
          </p>
          <button 
            style={{ backgroundColor: pageData.ctaBg, color: pageData.ctaTextColor }}
            className={`px-10 py-5 text-lg font-extrabold shadow-2xl transition-transform hover:scale-105 active:scale-95 ${getRadius(pageData.borderRadius)}`}
          >
            {pageData.ctaText}
          </button>
        </div>
        <div className="relative group">
          <div className="absolute inset-0 bg-[#6c47ff] opacity-10 blur-3xl rounded-full scale-75 group-hover:scale-90 transition-transform duration-700"></div>
          <img 
            src={pageData.productImage} 
            alt={pageData.productName}
            className="relative z-10 w-full rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10"
            referrerPolicy="no-referrer"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-12 border-t border-white/5">
        {[
          { icon: "✓", text: "Money-Back Guarantee" },
          { icon: "🔒", text: "Secure Checkout" },
          { icon: "🚀", text: "Free Shipping" }
        ].map((item, i) => (
          <div key={i} className="flex items-center gap-3 text-sm font-bold uppercase tracking-widest text-gray-400">
            <span className="text-[#00d4aa] text-xl">{item.icon}</span>
            {item.text}
          </div>
        ))}
      </div>
    </div>
  );
};

const CenteredTemplate = ({ pageData }: { pageData: any }) => {
  const getRadius = (r: string) => {
    if (r === 'pill') return 'rounded-full';
    if (r === 'rounded') return 'rounded-xl';
    if (r === 'subtle') return 'rounded-md';
    return 'rounded-none';
  };

  return (
    <div style={{ backgroundColor: pageData.heroBg }} className="min-h-screen text-white py-24 px-12 flex flex-col items-center text-center gap-12">
      <div className="space-y-8 max-w-3xl">
        <span className="px-4 py-1.5 rounded-full bg-[#6c47ff15] text-[#6c47ff] text-xs font-bold font-mono uppercase tracking-widest border border-[#6c47ff30]">
          {pageData.mood} Landing
        </span>
        <h1 className="text-6xl font-black leading-[0.95] tracking-tighter">
          {pageData.heroHeadline}
        </h1>
        <p className="text-xl text-gray-400 leading-relaxed max-w-xl mx-auto">
          {pageData.subHeadline}
        </p>
        <button 
          style={{ backgroundColor: pageData.ctaBg, color: pageData.ctaTextColor }}
          className={`px-12 py-6 text-xl font-black shadow-[0_20px_40px_rgba(108,71,255,0.3)] transition-transform hover:scale-105 active:scale-95 mx-auto block ${getRadius(pageData.borderRadius)}`}
        >
          {pageData.ctaText}
        </button>
      </div>
      
      <div className="w-full max-w-4xl pt-12 relative group">
        <div className="absolute inset-0 bg-[#6c47ff] opacity-10 blur-[100px] rounded-full scale-50"></div>
        <img 
          src={pageData.productImage} 
          alt={pageData.productName}
          className="w-full max-h-[400px] object-cover rounded-3xl relative z-10 border border-white/5 shadow-2xl"
          referrerPolicy="no-referrer"
        />
      </div>

      <div className="flex flex-wrap justify-center gap-12 pt-12">
        {["Guarantee", "Secure", "Express"].map((t, i) => (
          <div key={i} className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gray-500">
            <span className="w-2 h-2 rounded-full bg-[#00d4aa]"></span>
            {t}
          </div>
        ))}
      </div>
    </div>
  );
};

const MinimalTemplate = ({ pageData }: { pageData: any }) => {
  const getRadius = (r: string) => {
    if (r === 'pill') return 'rounded-full';
    if (r === 'rounded') return 'rounded-xl';
    if (r === 'subtle') return 'rounded-md';
    return 'rounded-none';
  };

  return (
    <div style={{ backgroundColor: pageData.heroBg, borderTop: '4px solid #6c47ff' }} className="min-h-screen text-white py-32 px-16 flex flex-col gap-12">
      <div className="max-w-2xl space-y-8">
        <h1 className="text-5xl font-black leading-tight tracking-tight">
          {pageData.heroHeadline}
        </h1>
        <p className="text-xl text-gray-400 leading-relaxed">
          {pageData.subHeadline}
        </p>
        
        <div className="flex items-center gap-6">
          <div className="bg-white/5 border border-white/10 rounded-lg px-4 py-2">
            <span className="text-xs text-gray-500 font-mono block mb-0.5">Price</span>
            <span className="text-lg font-bold">{pageData.productPrice}</span>
          </div>
          <button 
            style={{ backgroundColor: pageData.ctaBg, color: pageData.ctaTextColor }}
            className={`px-10 py-5 text-lg font-extrabold shadow-xl transition-all hover:brightness-110 active:scale-95 ${getRadius(pageData.borderRadius)}`}
          >
            {pageData.ctaText}
          </button>
        </div>
      </div>

      <div className="mt-20 pt-12 border-t border-white/5 flex justify-between items-center max-w-2xl">
        <div>
          <p className="text-xs text-gray-500 font-mono uppercase tracking-widest">{pageData.productName}</p>
          <p className="text-sm font-bold text-gray-400 italic">Limited Availability</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500 font-mono uppercase tracking-widest">Ready to Ship</p>
          <p className="text-sm font-bold text-[#00d4aa]">Instant Delivery</p>
        </div>
      </div>
    </div>
  );
};

const PreviewScreen = ({ state, dispatch }: { state: State; dispatch: Dispatch<Action> }) => {
  const [selectedTemplate, setSelectedTemplate] = useState<'split-right' | 'centered' | 'minimal'>('split-right');
  const [showReference, setShowReference] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  const pageData = useMemo(() => ({
    heroHeadline: state.selectedHeadline || state.headlineVariations[0] || 'Your Headline Here',
    subHeadline: state.subHeadline || 'Your subheadline here',
    ctaText: state.ctaText || 'Shop Now',
    productName: state.shopifyProduct.name,
    productImage: state.shopifyProduct.image || 'https://via.placeholder.com/600x600/6c47ff/ffffff?text=Product',
    productPrice: state.shopifyProduct.price || '$29.99',
    ctaBg: state.styleTokens.ctaBg || '#6c47ff',
    ctaTextColor: state.styleTokens.ctaText || '#ffffff',
    heroBg: state.styleTokens.heroBg || '#0a0a0f',
    borderRadius: state.styleTokens.borderRadius || 'rounded-lg',
    mood: state.styleTokens.mood || 'bold'
  }), [state]);

  const generateJSX = () => {
    return `
/**
 * Page Forge Generated Component
 * Template: ${selectedTemplate}
 */
import React from 'react';

// Configuration
const PAGE_CONFIG = {
  heroHeadline: "${pageData.heroHeadline}",
  subHeadline: "${pageData.subHeadline}",
  ctaText: "${pageData.ctaText}",
  productName: "${pageData.productName}",
  productImage: "${pageData.productImage}",
  productPrice: "${pageData.productPrice}",
  ctaBg: "${pageData.ctaBg}",
  ctaTextColor: "${pageData.ctaTextColor}",
  heroBg: "${pageData.heroBg}",
  borderRadius: "${pageData.borderRadius === 'pill' ? '9999px' : pageData.borderRadius === 'rounded' ? '1rem' : '0px'}"
};

export default function LandingPage() {
  return (
    <div style={{ backgroundColor: PAGE_CONFIG.heroBg, color: 'white', minHeight: '100vh' }}>
       {/* Template content for ${selectedTemplate} would render here */}
       {/* With production-ready Tailwind classes and inline styles */}
    </div>
  );
}
    `.trim();
  };

  const handleCopyCode = (direct = false) => {
    const code = generateJSX();
    navigator.clipboard.writeText(code);
    setCopySuccess(true);
    if (!direct) {
      setTimeout(() => setCopySuccess(false), 2000);
    } else {
      dispatch({ type: 'ADD_TOAST', payload: { message: "✅ Code copied to clipboard", type: 'success' } });
    }
  };

  const handleSaveToHistory = () => {
    const historyItem = {
      id: Date.now(),
      url: state.referenceUrl,
      productName: state.shopifyProduct.name,
      headline: pageData.heroHeadline,
      template: selectedTemplate,
      savedAt: new Date().toISOString()
    };
    const currentHistory = JSON.parse(localStorage.getItem('pageForgeHistory') || '[]');
    localStorage.setItem('pageForgeHistory', JSON.stringify([historyItem, ...currentHistory.slice(0, 9)]));
    dispatch({ type: 'ADD_TOAST', payload: { message: "✅ Saved to history", type: 'success' } });
  };

  useEffect(() => {
    if (!state.selectedHeadline && state.headlineVariations.length === 0) {
      dispatch({ type: 'SET_SCREEN', payload: 'customize' });
      dispatch({ type: 'ADD_TOAST', payload: { message: 'Please select a headline first.', type: 'info' } });
    }
  }, []);

  const CodeHighlighter = ({ code }: { code: string }) => {
    const lines = code.split('\n');
    return (
      <pre className="p-6 bg-[#0d0d16] text-sm overflow-auto max-h-[400px] font-mono custom-scrollbar">
        {lines.map((line, i) => {
          // Very simple highlighter
          let highlighted = line
            .replace(/"(.*?)"/g, '<span class="text-[#00d4aa]">"$1"</span>')
            .replace(/\b(const|export|default|function|return|import|from)\b/g, '<span class="text-[#6c47ff]">$1</span>');

          return (
            <div key={i} className="flex gap-4">
              <span className="text-[#2a2a3a] text-right w-8 shrink-0">{i + 1}</span>
              <span className="text-[#f0f0f8]" dangerouslySetInnerHTML={{ __html: highlighted }} />
            </div>
          );
        })}
      </pre>
    );
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col pt-20">
      {/* Top Bar */}
      <div className="fixed top-0 left-0 md:left-[220px] right-0 h-auto md:h-20 bg-[#16161f] border-b border-[#1e1e2e] flex flex-col md:flex-row items-center px-4 md:px-8 justify-between z-50 py-4 md:py-0 gap-4">
        <button 
          onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'customize' })}
          className="flex items-center gap-2 text-sm font-bold text-[#6b7280] hover:text-[#f0f0f8] transition-colors"
        >
          <ArrowLeft size={18} /> Back
        </button>

        <div className="flex p-1 bg-[#0d0d16] border border-[#1e1e2e] rounded-xl text-[10px] font-bold uppercase font-mono">
          {['split-right', 'centered', 'minimal'].map((t) => (
            <button
              key={t}
              onClick={() => setSelectedTemplate(t as any)}
              className={`px-3 md:px-4 py-2 rounded-lg transition-all ${
                selectedTemplate === t ? 'bg-[#6c47ff] text-white shadow-lg' : 'text-[#6b7280] hover:text-[#f0f0f8]'
              }`}
            >
              {t.replace('-', ' ')}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button 
            onClick={() => handleCopyCode(true)}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#1e1e2e] bg-[#16161f] text-[10px] md:text-sm text-[#f0f0f8] font-bold hover:bg-[#1e1e2e] transition-all"
          >
            <Copy size={14} /> Copy Code
          </button>
          <button 
            onClick={() => setShowExportModal(true)}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#6c47ff] text-[10px] md:text-sm text-white font-bold hover:bg-[#5535dd] transition-all shadow-lg"
          >
            <Code size={14} /> Export JSX
          </button>
        </div>
      </div>

      {/* Main Preview Area */}
      <div className="p-10 pb-32 max-w-6xl mx-auto w-full space-y-10">
        <div className="w-full bg-[#16161f] rounded-2xl border border-[#1e1e2e] shadow-2xl overflow-hidden flex flex-col">
          {/* Browser Chrome */}
          <div className="h-10 bg-[#1e1e2e] flex items-center px-4 gap-2 shrink-0">
            <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
            <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
            <div className="flex-1 mx-4 bg-[#0a0a0f] h-6 rounded-md flex items-center px-3 gap-2 border border-white/5">
              <Shield size={10} className="text-gray-500" />
              <span className="text-[10px] text-[#6b7280] font-mono truncate">
                yourstore.com/{state.shopifyProduct.name.toLowerCase().replace(/\s+/g, '-')}
              </span>
            </div>
          </div>
          
          <div className="flex grow min-h-[700px] bg-[#0d0d16]">
            <div className={`transition-all duration-500 flex-1 overflow-auto custom-scrollbar ${showReference ? 'md:max-w-1/2' : 'w-full'}`}>
              {selectedTemplate === 'split-right' && <SplitRightTemplate pageData={pageData} />}
              {selectedTemplate === 'centered' && <CenteredTemplate pageData={pageData} />}
              {selectedTemplate === 'minimal' && <MinimalTemplate pageData={pageData} />}
            </div>

            {showReference && (
              <div className="w-full md:w-1/2 bg-[#0a0a0f] border-l border-[#1e1e2e] relative overflow-hidden flex items-center justify-center animate-in slide-in-from-right duration-500">
                <img src={state.screenshotPreview || ''} className="w-full h-full object-cover opacity-30" alt="" />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <p className="text-[10px] text-white/40 font-mono rotate-[-45deg] uppercase tracking-[0.5em] font-bold text-center">
                    Pattern Reference Only<br/>Internal Use
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-center">
          <label className="flex items-center gap-3 cursor-pointer group">
            <div 
              onClick={() => setShowReference(!showReference)}
              className={`w-12 h-6 rounded-full transition-all relative flex items-center px-1 border border-white/10 ${showReference ? 'bg-[#6c47ff]' : 'bg-[#16161f]'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-white transition-all transform ${showReference ? 'translate-x-6' : 'translate-x-0'}`}></div>
            </div>
            <span className="text-sm font-bold text-[#6b7280] group-hover:text-[#f0f0f8] font-mono uppercase tracking-widest">Show Reference (Pattern Only)</span>
          </label>
        </div>
      </div>

      {/* Floating Save Button */}
      <motion.button 
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleSaveToHistory}
        className="fixed bottom-20 right-4 md:right-8 w-12 h-12 md:w-14 md:h-14 rounded-full bg-[#00d4aa] text-[#0a0a0f] flex items-center justify-center shadow-2xl z-50 hover:bg-[#00f2c4] transition-all"
      >
        <Save size={20} />
      </motion.button>

      {/* Toast - Removed static toast render, now managed globally in App */}

      {/* Export Modal */}
      <AnimatePresence>
        {showExportModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-[#0a0a0f]/80 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-[#16161f] border border-[#1e1e2e] rounded-2xl w-full max-w-2xl overflow-hidden shadow-[0_0_100px_rgba(108,71,255,0.2)]"
            >
              <div className="p-8 border-b border-[#1e1e2e] flex justify-between items-center">
                <div>
                  <h3 className="text-2xl font-bold">Your Page Component</h3>
                  <p className="text-sm text-[#6b7280] font-medium">Ready to use in your React project.</p>
                </div>
                <button 
                  onClick={() => setShowExportModal(false)}
                  className="w-10 h-10 rounded-full border border-[#1e1e2e] flex items-center justify-center text-[#6b7280] hover:text-[#f0f0f8] transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <CodeHighlighter code={generateJSX()} />

              <div className="p-8 bg-[#0a0a0f]/50 flex justify-end gap-4">
                <button 
                  onClick={() => setShowExportModal(false)}
                  className="px-6 py-2.5 rounded-lg border border-[#1e1e2e] text-sm text-[#6b7280] font-bold"
                >
                  Close
                </button>
                <button 
                  onClick={() => handleCopyCode()}
                  className={`px-8 py-2.5 rounded-lg text-sm text-white font-bold transition-all min-w-[140px] flex items-center justify-center gap-2 ${
                    copySuccess ? 'bg-[#00d4aa]' : 'bg-[#6c47ff] hover:bg-[#5535dd]'
                  }`}
                >
                  {copySuccess ? <Check size={18} /> : <Copy size={18} />}
                  {copySuccess ? 'Copied!' : 'Copy to Clipboard'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Dashboard = ({ dispatch }: { dispatch: Dispatch<Action> }) => {
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    const savedHistory = JSON.parse(localStorage.getItem('pageForgeHistory') || '[]');
    setHistory(savedHistory);
  }, []);
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#f0f0f8] font-sans selection:bg-[#6c47ff] overflow-x-hidden">
      <nav className="flex justify-between items-center px-12 py-8 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-[#6c47ff] to-[#00d4aa]">PAGE FORGE</span>
          <span className="text-[10px] uppercase tracking-widest text-[#6b7280] font-mono mt-1 font-bold">by ZedTech</span>
        </div>
        <div className="flex gap-8 text-sm font-semibold text-[#6b7280]">
          <span className="text-[#f0f0f8] cursor-pointer">Home</span>
          <span className="hover:text-[#f0f0f8] cursor-pointer transition-colors">Documentation</span>
          <span className="hover:text-[#f0f0f8] cursor-pointer transition-colors">Support</span>
        </div>
      </nav>

      <main className="flex flex-col items-center px-12 pb-32">
        <div className="fixed top-0 right-0 w-[800px] h-[800px] hero-glow pointer-events-none z-0"></div>
        <section className="text-center mt-12 max-w-4xl relative z-10">
          <motion.h1 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="text-7xl font-extrabold tracking-tight mb-8 leading-[0.95]"
          >
            Clone the Pattern.<br/>
            <span className="text-[#6c47ff]">Own the Copy.</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-[#6b7280] text-xl max-w-2xl mx-auto leading-relaxed"
          >
            Extract layout, style and conversion formulas from any landing page — then generate a legally original version for your product.
          </motion.p>

          <div className="mt-12 flex gap-4 justify-center">
            <button 
              onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'analyze' })}
              className="bg-[#6c47ff] hover:bg-[#5535dd] text-white px-8 py-4 rounded-lg font-bold text-lg transition-all flex items-center gap-2 border border-[#6c47ff] active:scale-[0.98]"
            >
              Start New Project <ArrowRight size={20} />
            </button>
            <button className="border border-[#1e1e2e] bg-[#16161f] text-[#f0f0f8] px-8 py-4 rounded-lg font-bold text-lg hover:bg-[#1e1e2e] transition-all">
              View Templates
            </button>
          </div>
        </section>

        {/* Quick Stats */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-3xl mt-20">
          <motion.div 
            whileHover={{ y: -4 }}
            className="bg-[#16161f] border border-[#1e1e2e] rounded-xl p-6 flex items-center justify-between transition-all"
          >
            <div>
              <p className="text-[#6b7280] text-xs uppercase tracking-widest font-mono mb-1 font-bold">Library</p>
              <p className="text-2xl font-bold">{history.length || 0} Projects Saved</p>
            </div>
            <div className="w-12 h-12 rounded-full bg-[#6c47ff]/15 flex items-center justify-center text-[#6c47ff] text-xl">
              📂
            </div>
          </motion.div>
          <motion.div 
            whileHover={{ y: -4 }}
            className="bg-[#16161f] border border-[#1e1e2e] rounded-xl p-6 flex items-center justify-between transition-all"
          >
            <div>
              <p className="text-[#6b7280] text-xs uppercase tracking-widest font-mono mb-1 font-bold">Engine</p>
              <p className="text-2xl font-bold">AI-Powered Extraction</p>
            </div>
            <div className="w-12 h-12 rounded-full bg-[#00d4aa]/15 flex items-center justify-center text-[#00d4aa] text-xl">
              🧠
            </div>
          </motion.div>
        </section>

        {/* History Section */}
        {history.length > 0 && (
          <section className="w-full max-w-5xl mt-24 mb-12">
            <div className="flex items-center gap-2 mb-8">
              <RotateCcw size={18} className="text-[#6c47ff]" />
              <h2 className="text-2xl font-bold">Recent Projects</h2>
            </div>
            <div className="flex gap-6 overflow-x-auto pb-8 custom-scrollbar">
              {history.map((item) => (
                <div key={item.id} className="min-w-[320px] bg-[#16161f] border border-[#1e1e2e] rounded-2xl p-6 flex flex-col gap-4 group hover:border-[#6c47ff]/50 transition-all">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] text-[#6c47ff] font-mono font-bold uppercase tracking-widest">{item.template.replace('-', ' ')}</span>
                    <span className="text-[10px] text-[#6b7280] font-mono font-bold uppercase">{new Date(item.savedAt).toLocaleDateString()}</span>
                  </div>
                  <h3 className="text-lg font-bold text-[#f0f0f8] line-clamp-1">{item.productName}</h3>
                  <p className="text-xs text-[#6b7280] font-mono truncate">{item.url}</p>
                  <p className="text-sm text-[#f0f0f8]/70 line-clamp-2 italic">"{item.headline}"</p>
                  <button className="mt-2 w-full py-2 bg-[#111118] border border-[#1e1e2e] rounded-lg text-xs font-bold text-[#6b7280] group-hover:text-[#f0f0f8] group-hover:border-[#6c47ff] transition-all">
                    View Project
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Workflow Steps */}
        <section className="mt-24 w-full max-w-4xl">
          <div className="flex flex-col md:flex-row justify-center items-center gap-8 md:gap-16">
            <div className="flex flex-col items-center">
              <div className="text-3xl mb-4">🔗</div>
              <div className="flex items-center gap-2">
                <span className="text-[#6c47ff] font-mono font-bold text-lg">01</span>
                <span className="text-sm font-bold tracking-wide uppercase">Paste URL</span>
              </div>
            </div>
            <div className="h-[1px] w-12 bg-[#1e1e2e] hidden md:block"></div>
            <div className="flex flex-col items-center">
              <div className="text-3xl mb-4">🧠</div>
              <div className="flex items-center gap-2">
                <span className="text-[#6c47ff] font-mono font-bold text-lg">02</span>
                <span className="text-sm font-bold tracking-wide uppercase">AI Extracts Pattern</span>
              </div>
            </div>
            <div className="h-[1px] w-12 bg-[#1e1e2e] hidden md:block"></div>
            <div className="flex flex-col items-center">
              <div className="text-3xl mb-4">⚡</div>
              <div className="flex items-center gap-2">
                <span className="text-[#6c47ff] font-mono font-bold text-lg">03</span>
                <span className="text-sm font-bold tracking-wide uppercase">Get Original Page</span>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

const Header = ({ title }: { title: string }) => (
  <header className="mb-12">
    <h1 className="text-5xl font-extrabold text-[#f0f0f8] tracking-tight">{title}</h1>
  </header>
);

const SectionPlaceholder = ({ title, message }: { title: string; message: string }) => (
  <div className="bg-[#16161f] border border-[#1e1e2e] rounded-2xl p-16 flex flex-col items-center justify-center text-center min-h-[460px] transition-all hover:border-[#6c47ff]/20">
    <div className="w-20 h-20 rounded-3xl bg-[#111118] border border-[#1e1e2e] flex items-center justify-center text-3xl mb-8">
      🏗️
    </div>
    <h2 className="text-3xl font-bold mb-4 tracking-tight">{title}</h2>
    <p className="text-[#6b7280] max-w-sm text-lg leading-relaxed">{message}</p>
    <button className="mt-10 border border-[#6c47ff] text-[#6c47ff] rounded-xl px-8 py-4 hover:bg-[#6c47ff]/10 font-bold transition-all transition-colors duration-300">
      Configure Engine Settings
    </button>
  </div>
);

const StatusBar = () => (
  <div className="fixed bottom-0 left-0 right-0 h-10 border-t border-[#1e1e2e] bg-[#0a0a0f] flex items-center px-6 justify-between z-[60]">
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-[#00d4aa] animate-pulse"></div>
        <span className="text-[10px] text-[#6b7280] font-mono uppercase tracking-widest font-bold">Phase 1 System Ready</span>
      </div>
    </div>
    <div className="text-[10px] text-[#6b7280] font-mono uppercase tracking-widest font-bold">
      Local Environment / No Auth Active
    </div>
  </div>
);

// --- Main Application ---

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  useEffect(() => {
    const savedApiKey = localStorage.getItem('pageForgeApiKey');
    if (savedApiKey) {
      dispatch({ type: 'SET_API_KEY', payload: savedApiKey });
    }
  }, []);

  useEffect(() => {
    if (state.toasts.length > 0) {
      const timer = setTimeout(() => {
        dispatch({ type: 'REMOVE_TOAST', payload: state.toasts[0].id });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [state.toasts]);

  const CurrentView = useMemo(() => {
    switch (state.currentScreen) {
      case 'dashboard':
        return <Dashboard dispatch={dispatch} />;
      case 'analyze':
        return <AnalyzeScreen state={state} dispatch={dispatch} />;
      case 'customize':
        return <CustomizeScreen state={state} dispatch={dispatch} />;
      case 'preview':
        return <PreviewScreen state={state} dispatch={dispatch} />;
      default:
        return <Dashboard dispatch={dispatch} />;
    }
  }, [state.currentScreen, state.apiKey]);

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#f0f0f8] font-sans selection:bg-[#6c47ff]">
      <style>{`
        @keyframes shimmer {
          0% { background-position: -1000px 0; }
          100% { background-position: 1000px 0; }
        }
        .animate-shimmer {
          background: linear-gradient(to right, #16161f 4%, #1e1e2e 25%, #16161f 36%);
          background-size: 1000px 100%;
          animation: shimmer 2s infinite linear;
        }
        @keyframes dashboard-pulse {
          0% { transform: scale(1) translate(0, 0); opacity: 0.1; }
          100% { transform: scale(1.5) translate(10%, -10%); opacity: 0.2; }
        }
        .hero-glow {
          background: radial-gradient(circle at center, #6c47ff 0%, transparent 70%);
          animation: dashboard-pulse 8s ease-in-out infinite alternate;
        }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #0a0a0f; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e1e2e; border-radius: 10px; }
      `}</style>
      
      {/* Top Border */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-[#6c47ff] z-[200]"></div>

      <AnimatePresence mode="wait">
        <motion.div
          key={state.currentScreen}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="relative transition-opacity duration-300"
        >
          {state.currentScreen !== 'dashboard' && (
            <>
              {/* Desktop Sidebar */}
              <div className="hidden md:block">
                <Sidebar state={state} dispatch={dispatch} />
              </div>
              
              {/* Mobile Menu Trigger */}
              <div className="md:hidden fixed top-4 left-4 z-[150]">
                <button 
                  onClick={() => setIsSidebarOpen(true)}
                  className="w-10 h-10 rounded-lg bg-[#16161f] border border-[#1e1e2e] flex items-center justify-center text-[#6c47ff]"
                >
                  <Menu size={20} />
                </button>
              </div>

              {/* Mobile Sidebar Overlay */}
              <AnimatePresence>
                {isSidebarOpen && (
                  <>
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onClick={() => setIsSidebarOpen(false)}
                      className="fixed inset-0 bg-[#0a0a0f]/80 backdrop-blur-sm z-[180] md:hidden"
                    />
                    <motion.div 
                      initial={{ x: -300 }}
                      animate={{ x: 0 }}
                      exit={{ x: -300 }}
                      className="fixed inset-y-0 left-0 z-[190] md:hidden"
                    >
                      <Sidebar state={state} dispatch={dispatch} isMobile onClose={() => setIsSidebarOpen(false)} />
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </>
          )}

          <div className={state.currentScreen !== 'dashboard' ? 'md:ml-[220px]' : ''}>
            {CurrentView}
          </div>
          <StatusBar />
        </motion.div>
      </AnimatePresence>

      {/* About Modal Trigger */}
      <div className="fixed bottom-16 left-6 hidden md:block z-[40]">
        <button 
          onClick={() => setIsAboutOpen(true)}
          className="w-10 h-10 rounded-full bg-[#16161f] border border-[#1e1e2e] flex items-center justify-center text-[#6b7280] hover:text-[#00d4aa] transition-colors"
        >
          <HelpCircle size={20} />
        </button>
      </div>

      {/* About Modal */}
      <AnimatePresence>
        {isAboutOpen && (
          <div className="fixed inset-0 z-[250] flex items-center justify-center p-6 bg-[#0a0a0f]/80 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-[#16161f] border border-[#1e1e2e] rounded-3xl p-10 max-w-lg w-full relative"
            >
              <button 
                onClick={() => setIsAboutOpen(false)}
                className="absolute top-6 right-6 text-[#6b7280]"
              >
                <X size={24} />
              </button>
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-[#6c47ff]/10 flex items-center justify-center text-[#6c47ff]">
                  <Zap size={28} fill="#6c47ff20" />
                </div>
                <div>
                  <h2 className="text-2xl font-black">Page Forge v1.0</h2>
                  <p className="text-[10px] uppercase tracking-widest text-[#6c47ff] font-bold font-mono">Internal Release</p>
                </div>
              </div>
              <p className="text-[#f0f0f8] leading-relaxed mb-6">
                Extract conversion patterns from any landing page. Generate legally original copy for your product using Gemini AI.
              </p>
              <p className="text-[#6b7280] text-sm mb-8 italic">Built for Nigerian e-commerce builders.</p>
              
              <div className="grid grid-cols-2 gap-4 mb-10 text-[10px] font-bold uppercase tracking-widest font-mono">
                <div className="p-3 bg-[#111118] border border-[#1e1e2e] rounded-xl text-[#00d4aa]">React 18 + Tailwind</div>
                <div className="p-3 bg-[#111118] border border-[#1e1e2e] rounded-xl text-[#6c47ff]">Gemini 2.0 Flash</div>
              </div>

              <button 
                onClick={() => setIsAboutOpen(false)}
                className="w-full bg-[#111118] hover:bg-[#1e1e2e] text-[#f0f0f8] py-4 rounded-xl font-bold transition-all border border-[#1e1e2e]"
              >
                Close Engine Dossier
              </button>
              <p className="mt-6 text-center text-[10px] font-bold uppercase tracking-[0.3em] text-[#6b7280]">by ZedTech Intelligence</p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Global Toast Container */}
      <div className="fixed bottom-16 right-4 md:right-8 z-[300] flex flex-col gap-3 pointer-events-none">
        <AnimatePresence>
          {state.toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.9 }}
              className={`pointer-events-auto min-w-[280px] p-5 rounded-2xl shadow-2xl flex items-start gap-4 relative border border-white/5 ${
                toast.type === 'success' ? 'bg-[#00d4aa] text-[#0a0a0f]' :
                toast.type === 'error' ? 'bg-red-500 text-white' : 'bg-[#6c47ff] text-white'
              }`}
            >
              <div className="mt-1">
                {toast.type === 'success' ? <Check size={18} strokeWidth={3} /> : toast.type === 'error' ? <AlertCircle size={18} /> : <Info size={18} />}
              </div>
              <p className="text-sm font-bold leading-tight">{toast.message}</p>
              <button 
                onClick={() => dispatch({ type: 'REMOVE_TOAST', payload: toast.id })}
                className="absolute top-4 right-4 opacity-70 hover:opacity-100 transition-opacity"
              >
                <X size={16} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

    </div>
  );
}
