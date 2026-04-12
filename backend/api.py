from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pipeline import run_pipeline

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten in prod
    allow_methods=["*"],
    allow_headers=["*"],
)

class QueryRequest(BaseModel):
    question: str

from fastapi.responses import StreamingResponse
import json

@app.post("/query")
def query(req: QueryRequest):
    def event_stream():
        for chunk in run_pipeline(req.question):
            yield json.dumps(chunk) + "\n"
    return StreamingResponse(event_stream(), media_type="application/x-ndjson")

@app.get("/health")
def health():
    return {"status": "ok"}