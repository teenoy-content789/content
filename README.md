Creative Ads Agent - Full Deploy Package
Includes:
- frontend/: Static Tailwind-based frontend ready for GitHub Pages (or any static host).
- backend/: FastAPI app with /api/generate_all endpoint (prototype), Dockerfile, requirements.
- docker-compose.yml to run backend (and optional gpu-worker placeholder).
- scripts/: setup scripts for GPU worker and model install hints.
- generated_captions/: sample caption files (already included).

HOW TO USE:
1) Frontend: deploy frontend/ to GitHub Pages (or static host). Edit frontend/config.js to set backend_base.
2) Backend: build and run Docker container or use uvicorn to run backend/app.py. To run with Docker:
   docker build -t creative-ads-backend ./backend
   docker run -p 8000:8000 creative-ads-backend
3) For real image generation, replace workers/img2img_worker.py with GPU-enabled implementation and install requirements-gpu.txt.

See backend/README.md for details.
