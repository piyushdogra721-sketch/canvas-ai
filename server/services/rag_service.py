import os
import json
import re

current_dir = os.path.dirname(os.path.abspath(__file__))
components_path = os.path.join(current_dir, '../rag/components.json')

component_library = []

try:
    with open(components_path, 'r', encoding='utf-8') as f:
        component_library = json.load(f)
    print(f"[RAG] Loaded {len(component_library)} verified components.")
except Exception as err:
    print(f"[RAG] Error loading component library: {err}")

def retrieve_verified_components(design_dna: str, vibe: str) -> str:
    if not component_library:
        return ''

    query_str = f"{design_dna} {vibe}".lower()
    query_tokens = [t for t in re.split(r'\W+', query_str) if len(t) > 2]

    scored_components = []
    for comp in component_library:
        score = 0
        comp_text = (comp.get('description', '') + ' ' + ' '.join(comp.get('tags', []))).lower()
        
        for token in query_tokens:
            if token in comp_text:
                score += 1
            if vibe and vibe != 'auto' and vibe.lower() in [t.lower() for t in comp.get('tags', [])]:
                score += 3
                
        comp['score'] = score
        scored_components.append(comp)

    scored_components.sort(key=lambda x: x['score'], reverse=True)
    best_matches = [c for c in scored_components if c['score'] > 0][:2]

    if not best_matches:
        return ''

    rag_context = "\n\n--- VERIFIED COMPONENT LIBRARY TEMPLATES (RAG CONTEXT) ---\n"
    rag_context += "Use these verified HTML/Tailwind building blocks as a foundation to prevent class hallucination. Adapt their styles to match the Design DNA, but preserve their robust structure.\n\n"

    for match in best_matches:
        tags_str = ', '.join(match.get('tags', []))
        rag_context += f"[COMPONENT: {match.get('id')} (Tags: {tags_str})]\n"
        rag_context += f"{match.get('code')}\n\n"

    rag_context += "--- END RAG CONTEXT ---\n"
    return rag_context
