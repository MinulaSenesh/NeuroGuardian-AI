from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import numpy as np

app = FastAPI(title="NeuroGuardian AI Service")

# --- Schemas ---

class SentimentRequest(BaseModel):
    text: str

class SentimentResponse(BaseModel):
    label: str
    score: float
    emotional_tones: List[str]

class WellnessScoreRequest(BaseModel):
    mood_history: List[int]
    sleep_quality: List[int]
    stress_levels: List[int]
    journal_sentiment: Optional[float] = 0.5

class WellnessScoreResponse(BaseModel):
    wellness_score: int
    burnout_risk: str
    focus_drop_risk: str
    explanation: str
    recommended_actions: List[str]

# --- Services (Logic) ---

def analyze_text_sentiment(text: str):
    # Simplistic rule-based sentiment for MVP
    # In production, this would use a transformer model (e.g., VADER or BERT)
    positive_words = ["happy", "good", "great", "productive", "satisfied", "peaceful"]
    negative_words = ["sad", "bad", "stressed", "burnout", "tired", "anxious", "overwhelmed"]
    
    text_lower = text.lower()
    pos_count = sum(1 for word in positive_words if word in text_lower)
    neg_count = sum(1 for word in negative_words if word in text_lower)
    
    score = 0.5 + (pos_count * 0.1) - (neg_count * 0.1)
    score = max(0.0, min(1.0, score))
    
    label = "positive" if score > 0.6 else "negative" if score < 0.4 else "neutral"
    tones = []
    if "stressed" in text_lower or "overwhelmed" in text_lower: tones.append("anxious")
    if "tired" in text_lower: tones.append("fatigued")
    
    return label, score, tones

def calculate_burnout_risk(mood_avg, sleep_avg, stress_avg):
    # Logic: High stress + Low sleep + Low mood = High risk
    risk_score = (stress_avg / 10) + (1 - (sleep_avg / 10)) + (1 - (mood_avg / 5))
    risk_score /= 3
    
    if risk_score > 0.7: return "HIGH"
    if risk_score > 0.4: return "MEDIUM"
    return "LOW"

# --- Endpoints ---

@app.get("/")
async def root():
    return {"status": "online", "version": "1.0.0"}

@app.post("/ai/sentiment/analyze", response_model=SentimentResponse)
async def analyze_sentiment(request: SentimentRequest):
    label, score, tones = analyze_text_sentiment(request.text)
    return {
        "label": label,
        "score": score,
        "emotional_tones": tones
    }

@app.post("/ai/wellness/score", response_model=WellnessScoreResponse)
async def calculate_wellness(request: WellnessScoreRequest):
    if not request.mood_history:
        raise HTTPException(status_code=400, detail="Mood history required")
        
    avg_mood = np.mean(request.mood_history)
    avg_sleep = np.mean(request.sleep_quality) if request.sleep_quality else 5
    avg_stress = np.mean(request.stress_levels) if request.stress_levels else 5
    
    # Calculate overall wellness (0-100)
    # Weights: Mood 40%, Sleep 30%, Stress 30%
    w_score = (avg_mood / 5) * 40 + (avg_sleep / 10) * 30 + (1 - avg_stress / 10) * 30
    
    risk = calculate_burnout_risk(avg_mood, avg_sleep, avg_stress)
    
    actions = ["Take a 15-minute walk"]
    if risk == "HIGH":
        actions.insert(0, "Immediate break recommended")
        actions.append("Schedule an AI Coaching session")
    elif avg_mood < 3:
        actions.append("Try a guided journaling prompt")
        
    return {
        "wellness_score": int(w_score),
        "burnout_risk": risk,
        "focus_drop_risk": "MEDIUM" if avg_sleep < 6 else "LOW",
        "explanation": f"Based on your recent stability and sleep patterns.",
        "recommended_actions": actions
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
