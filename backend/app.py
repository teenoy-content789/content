from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn, os, json
from typing import List
from prompt_engine.generator import generate_all_prompts

app = FastAPI(title="Creative Ads Backend")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

STATIC_OUTPUT = os.getenv('STATIC_OUTPUT','/tmp/creative_outputs')
os.makedirs(STATIC_OUTPUT, exist_ok=True)

@app.get("/api/ping")
async def ping():
    return {"status":"ok","message":"pong"}

@app.post("/api/generate_all")
async def generate_all(product: str = Form(...), scene: str = Form(...), style: str = Form(...), person_profile: str = Form(...), files: List[UploadFile] = File(None)):
    try:
        product_data = json.loads(product)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid product JSON: {e}")
    ref_paths = []
    if files:
        for f in files:
            outp = os.path.join(STATIC_OUTPUT, f.filename)
            with open(outp, "wb") as fh:
                fh.write(await f.read())
            ref_paths.append(outp)
    outputs = generate_all_prompts(product_data, scene, style, person_profile, ref_paths)
    # placeholder images - in production replace with worker job that generates images and returns URLs (S3)
    images = ["/assets/placeholder.jpg"]*9
    return JSONResponse({**outputs, "images": images})

if __name__ == "__main__":
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
