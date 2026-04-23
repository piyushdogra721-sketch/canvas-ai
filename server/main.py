import os
import json
import asyncio
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
from pydantic import BaseModel
from typing import Optional, List
from dotenv import load_dotenv

from services.gemini_service import extract_design_dna
from services.groq_service import generate_html_from_dna, refine_html

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class GenerateRequest(BaseModel):
    imageBase64: str
    mimeType: Optional[str] = "image/png"
    vibe: Optional[str] = "auto"
    instructions: Optional[str] = None

class Message(BaseModel):
    role: str
    content: str
    
class RefineRequest(BaseModel):
    currentHtml: str
    userMessage: str
    chatHistory: Optional[List[Message]] = []
    selectedElement: Optional[dict] = None

@app.get("/api/health")
async def health_check():
    return {"ok": True, "modular": True, "python": True}

@app.post("/api/generate")
async def generate_site(req: GenerateRequest):
    if not req.imageBase64 or not os.getenv("GEMINI_API_KEY") or not os.getenv("GROQ_API_KEY"):
        raise HTTPException(status_code=400, detail="Missing imageBase64 or server API keys not configured.")

    async def event_generator():
        try:
            # 1. Extract DNA
            dna_items = await extract_design_dna(
                req.imageBase64, 
                req.mimeType, 
                req.vibe, 
                os.getenv("GEMINI_API_KEY")
            )
            
            # Stream DNA items
            for item in dna_items:
                data_str = json.dumps({"type": "dna", "item": item})
                yield f"data: {data_str}\n\n"
                await asyncio.sleep(0.12)
                
            # 2. Generate HTML
            full_html = await generate_html_from_dna(
                dna_items,
                req.vibe,
                os.getenv("GROQ_API_KEY"),
                req.instructions
            )
            
            payload = json.dumps({"type": "complete", "html": full_html})
            yield f"data: {payload}\n\n"
            
        except Exception as e:
            print(f"[/api/generate] Error: {e}")
            err_payload = json.dumps({"type": "error", "message": str(e) or "Generation failed"})
            yield f"data: {err_payload}\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")

@app.post("/api/refine")
async def refine_site(req: RefineRequest):
    if not req.currentHtml or not req.userMessage or not os.getenv("GROQ_API_KEY"):
        raise HTTPException(status_code=400, detail="Missing required fields or server API keys not configured.")

    try:
        chat_history = [{"role": m.role, "content": m.content} for m in req.chatHistory]
        result = await refine_html(
            req.currentHtml, 
            req.userMessage, 
            chat_history, 
            os.getenv("GROQ_API_KEY"),
            req.selectedElement
        )
        return JSONResponse(content=result)
    except Exception as e:
        print(f"[/api/refine] Error: {e}")
        raise HTTPException(status_code=500, detail=str(e) or "Refinement failed.")
