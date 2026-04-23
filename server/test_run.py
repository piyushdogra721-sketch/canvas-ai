import asyncio
import os
import sys
import io
from dotenv import load_dotenv
from services.gemini_service import extract_design_dna

# Ensure UTF-8 output for Windows console
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")

async def test():
    try:
        res = await extract_design_dna("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "image/png", "auto", api_key)
        print("Success!", res)
    except Exception as e:
        import traceback
        traceback.print_exc()

asyncio.run(test())
