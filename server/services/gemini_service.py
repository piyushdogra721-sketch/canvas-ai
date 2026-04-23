import os
import json
import re
import google.generativeai as genai

async def extract_design_dna(image_base64: str, mime_type: str, vibe: str, api_key: str):
    if not api_key:
        raise ValueError('Gemini API key is required')

    genai.configure(api_key=api_key)
    
    # Needs to be gemini-3-flash-preview to resolve 404 error
    model = genai.GenerativeModel('gemini-3-flash-preview')

    vibe_constraint = f"Target vibe style constraints: {vibe}" if vibe and vibe != 'auto' else ""

    dna_prompt = f"""You are a senior UI/UX designer and design systems expert. Analyze this screenshot and extract its complete design DNA. 

Return a JSON array of exactly 8-12 design observations. Each item must have:
- "icon": one of these emojis: 🎨 🖋️ 📐 🌈 🔲 ✨ 💡 🖼️ 🔠 📏 🌓 🎭
- "label": short category (e.g. "Primary Color", "Layout Structure", "Typography", "Interactive Animation")
- "value": specific observed value (e.g. "Exact Hex #1A1A2E", "3-column grid with sticky sidebar", "Bold Sans-Serif 64px", "Fade-in on scroll and hover scale")
- "color": one of "violet" | "cyan" | "green" | "pink"

Focus rigorously on exact details: Identify specific EXACT hex codes for backgrounds, accents, and text. Describe the exact layout structure, typography hierarchy, border-radius, shadows, interactive CSS animation hints like hover states, and overall visual aesthetics. The output must empower a developer to build an exact pixel-perfect clone of this image using inline CSS and Tailwind config.

{vibe_constraint}

Return ONLY valid JSON array, no markdown.
"""
    
    try:
        response = await model.generate_content_async([
            dna_prompt,
            {
                "mime_type": mime_type or "image/png",
                "data": image_base64
            }
        ])
        
        dna_raw = response.text.strip()
        dna_raw = re.sub(r'(?i)^```(?:json)?\s*', '', dna_raw)
        dna_raw = re.sub(r'(?i)\s*```\s*$', '', dna_raw)
        
        dna_items = json.loads(dna_raw)
        if not isinstance(dna_items, list):
            dna_items = []
            
        return dna_items
    except Exception as err:
        print(f"[Gemini] Parsing failed, returning fallback: {err}")
        return [
            { "icon": '🎨', "label": 'Fallback Style', "value": 'Modern dark theme', "color": 'violet' },
            { "icon": '📐', "label": 'Fallback Layout', "value": 'Responsive grid', "color": 'cyan' }
        ]
