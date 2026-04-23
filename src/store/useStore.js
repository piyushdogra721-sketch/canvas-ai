import { create } from 'zustand'

const useStore = create((set, get) => ({
  // ── Upload State ─────────────────────────────────────────
  uploadedImage: null,       // { base64, dataUrl, name, size, type }
  setUploadedImage: (img) => set({ uploadedImage: img }),
  clearImage: () => set({ uploadedImage: null }),

  // ── Vibe ─────────────────────────────────────────────────
  selectedVibe: 'auto',
  setSelectedVibe: (vibe) => set({ selectedVibe: vibe }),

  // ── Onboarding ───────────────────────────────────────────
  onboarding: {
    siteType: null,   // 'landing' | 'portfolio' | 'dashboard' | 'ecommerce' | 'blog' | 'other'
    vibe:     null,
    screenshot: null, // same shape as uploadedImage
  },
  setOnboarding: (data) => set(s => ({ onboarding: { ...s.onboarding, ...data } })),

  // ── App Stage ────────────────────────────────────────────
  // 'intro' → 'onboarding' → 'app' (upload|generating|result)
  appStage: 'intro',
  setAppStage: (stage) => set({ appStage: stage }),

  showExportModal: false,
  setShowExportModal: (v) => set({ showExportModal: v }),

  activeTab: 'preview',
  setActiveTab: (tab) => set({ activeTab: tab }),

  // ── Generation ───────────────────────────────────────────
  isGenerating: false,
  setIsGenerating: (v) => set({ isGenerating: v }),

  isRefining: false,
  setIsRefining: (v) => set({ isRefining: v }),

  generationProgress: 0,
  setGenerationProgress: (v) => set({ generationProgress: v }),

  // ── Design DNA ───────────────────────────────────────────
  dnaItems: [],
  addDnaItem: (item) => set(s => ({ dnaItems: [...s.dnaItems, item] })),
  clearDnaItems: () => set({ dnaItems: [] }),

  // ── Generated Output ─────────────────────────────────────
  generatedHtml: '',
  setGeneratedHtml: (html) => set({ generatedHtml: html }),

  // ── Refinement Chat History ───────────────────────────────
  chatHistory: [],
  addChatMessage: (msg) =>
    set(s => ({
      chatHistory: [
        ...s.chatHistory,
        { ...msg, timestamp: Date.now(), id: Math.random().toString(36).slice(2) },
      ],
    })),
  clearChat: () => set({ chatHistory: [] }),

  // ── Visual Selection ──────────────────────────────────────
  selectedElement: null, // { selector: string, tag: string, text: string }
  setSelectedElement: (el) => set({ selectedElement: el }),
  clearSelectedElement: () => set({ selectedElement: null }),


  // ── Reset (back to intro) ────────────────────────────────
  reset: () =>
    set({
      uploadedImage: null,
      selectedVibe: 'auto',
      appStage: 'intro',
      isGenerating: false,
      isRefining: false,
      generationProgress: 0,
      dnaItems: [],
      generatedHtml: '',
      chatHistory: [],
      activeTab: 'preview',
      onboarding: { siteType: null, vibe: null, screenshot: null },
      selectedElement: null,
    }),
}))

export default useStore
