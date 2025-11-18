Backend quickstart:
1) (optional) create virtualenv: python -m venv .venv && source .venv/bin/activate
2) pip install -r requirements.txt
3) python app.py  # or: uvicorn app:app --reload
4) Test: GET /api/ping and POST /api/generate_all (see README.md)
