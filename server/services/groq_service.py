import re
from groq import AsyncGroq
from .rag_service import retrieve_verified_components

def get_vibe_instructions(vibe: str) -> str:
    vibes = {
        'minimalist': 'Style: Ultra-clean minimalist. White/light backgrounds, generous whitespace, thin typography, monochrome palette with single accent, no clutter.',
        'brutalist': 'Style: Neo-brutalist. Bold stark colors, thick borders, raw typography, offset shadows, deliberate asymmetry.',
        'glassmorphism': 'Style: Glassmorphism. Frosted glass cards (backdrop-filter: blur), semi-transparent overlays, vibrant gradient backgrounds bleeding through glass.',
        'neon': 'Style: Cyberpunk Neon. Deep dark background (#0A0A0F), neon accent colors (cyan, magenta, electric green), glow effects, scanline texture hints.',
        'corporate': 'Style: Professional SaaS. Clean navy/slate palette, trust-building layout, grid-based, readable typography, subtle blue accents.',
        'retro': 'Style: Retro 80s/90s. Warm earth tones or pastel palette, serif or slab fonts, grainy texture hints, analog aesthetic.',
        'auto': '',
    }
    return vibes.get(vibe, '')

async def generate_html_from_dna(dna_items, vibe: str, api_key: str, instructions: str = None):
    if not api_key:
        raise ValueError('Groq API key is required')

    client = AsyncGroq(api_key=api_key)

    design_desc = '\n'.join([f"{d.get('label')}: {d.get('value')}" for d in dna_items])
    vibe_instructions = get_vibe_instructions(vibe)
    rag_context = retrieve_verified_components(design_desc, vibe)

    # Added: explicit user instructions injection
    user_requests = ""
    if instructions:
        user_requests = f"\nUSER SPECIFIC INSTRUCTIONS (PRIORITIZE THESE):\n{instructions}\n"

    code_prompt = f"""You are an expert front-end developer. Generate a complete, stunning, production-ready HTML webpage that meticulously replicates the design described below.

DESIGN DNA FROM SCREENSHOT (YOUR REFERENCE):
{design_desc}

{vibe_instructions}

{user_requests}

{rag_context}

REQUIREMENTS:
1. CRITICAL: Your generated page MUST closely resemble the reference image represented by the DESIGN DNA. Map the exact layout structure, typography hierarchy, and spacing.
2. Single self-contained HTML file. Write clean, semantic HTML5 structure.
3. CRITICAL: Provide ALL styling natively using a comprehensive `<style>` block in the `<head>`. DO NOT use Tailwind CSS, external CSS frameworks, or CDN links. Generate pure Vanilla CSS.
4. CSS Best Practices: Use modern layout systems (Flexbox/Grid). Use modular, "scrappable" semantic class names prefixed with `pf-` (e.g., `pf-hero`, `pf-btn`, `pf-nav`). Define robust CSS variables targeting the exact hex codes from the Design DNA at the `:root` level.
5. MANDATORY JAVASCRIPT & INTERACTIVITY: 
   - You MUST include a `<script>` block before the closing `</body>` tag.
   - Use plain Vanilla JavaScript to add sophisticated interactivity:
     - Intersection Observer: Trigger elegant entrance animations (fade, lift, scale) as elements enter the viewport.
     - Stateful UX: Implement a functional mobile menu toggle, tabbed content sections, or a simple FAQ accordion.
     - Micro-interactions: Add subtle JS-driven hover effects or parallax hints that go beyond basic CSS.
   - Use `animation-fill-mode: both` for CSS transitions to ensure smoothness.
6. Create a FULL landing page: hero section, features/services grid, and footer. 
7. If you were provided with VERIFIED COMPONENT TEMPLATES in the RAG CONTEXT, use their fundamental DOM structure and class names and style those classes in your `<style>` block.
8. Visual Stunning: Use modern aesthetics (gradients, glass-morphism, subtle shadows) while strictly respecting the reference's layout. Ensure icons (if any) are from Lucide (cdn) or simple SVGs.
9. Insert realistic, compelling placeholder text. Do NOT use generic "Lorem ipsum".

IMPORTANT: Return ONLY the complete HTML file starting with <!DOCTYPE html>. No markdown, no explanation, no conversational text."""

    stream = await client.chat.completions.create(
        model='llama-3.3-70b-versatile',
        messages=[{"role": "user", "content": code_prompt}],
        stream=True,
        max_tokens=8192,
        temperature=0.5,
    )

    full_html = ""
    async for chunk in stream:
        piece = chunk.choices[0].delta.content or ""
        full_html += piece

    full_html = full_html.strip()
    full_html = re.sub(r'(?i)^```(?:html)?\s*', '', full_html)
    full_html = re.sub(r'(?i)\s*```\s*$', '', full_html)
    
    if not full_html.startswith('<!'):
        idx = full_html.find('<!DOCTYPE')
        if idx > 0:
            full_html = full_html[idx:]

    return full_html


async def refine_html(current_html: str, user_message: str, chat_history: list, api_key: str, selected_element: dict = None):
    if not api_key:
        raise ValueError('Groq API key is required')

    client = AsyncGroq(api_key=api_key)

    history_messages = [{"role": "user" if m.get("role") == "user" else "assistant", "content": m.get("content")} for m in chat_history[-8:]]

    selection_context = ""
    if selected_element:
        selection_context = f"""
TARGETED ELEMENT CONTEXT:
The user has selected a specific element for THIS change.
- Tag: {selected_element.get('tag')}
- Selector: {selected_element.get('selector')}
- Inner Text: {selected_element.get('text')}

INSTRUCTION: Focus your changes SURGICALLY on this element or its immediate context. If the user says 'make it red', they are referring to the TARGETED ELEMENT.
"""

    system_prompt = f"""You are an expert front-end developer acting as an AI coding assistant. 
You are given an existing HTML webpage and you must surgically modify it based on the user's request.

RULES:
1. Return ONLY the complete modified HTML file — nothing else, no explanation, no markdown fences.
2. Keep ALL existing content and structure, only change what the user asks.
3. Preserve all existing CSS, Google Fonts, and script tags.
4. If modifying visuals, update the CSS in the `<style>` block. Add NEW classes if necessary but avoid bloated duplicates.
5. Maintain and enhance any existing JavaScript or CSS animations. If the user asks for a dynamic change (e.g., "make it pulse"), implement it via CSS or JS as appropriate.
6. After the HTML, on a new line write: SUMMARY: <one sentence describing what you changed>

{selection_context}

The current HTML is:
```html
{current_html[:50000]}
```
"""
    
    messages = [{"role": "system", "content": system_prompt}]
    messages.extend([m for m in history_messages if m["role"] == "user"])
    messages.append({"role": "user", "content": f"Please make this change: {user_message}"})

    completion = await client.chat.completions.create(
        model='llama-3.3-70b-versatile',
        messages=messages,
        max_tokens=8192,
        temperature=0.5,
    )

    raw = completion.choices[0].message.content.strip() if completion.choices else ""
    summary = f"Updated: {user_message}"
    
    summary_match = re.search(r'SUMMARY:\s*(.+)$', raw, re.IGNORECASE | re.MULTILINE)
    if summary_match:
        summary = summary_match.group(1).strip()
        raw = raw[:summary_match.start()].strip()

    raw = re.sub(r'(?i)^```(?:html)?\s*', '', raw)
    raw = re.sub(r'(?i)\s*```\s*$', '', raw).strip()
    
    if not raw.startswith('<!'):
        idx = raw.find('<!DOCTYPE')
        if idx > 0:
            raw = raw[idx:]

    if '<html' not in raw and '<!DOCTYPE' not in raw:
        raise ValueError('LLM did not return valid HTML. Refinement parsed incorrectly.')

    return {"html": raw, "summary": summary}
