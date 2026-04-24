from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import uvicorn

# Import Agents (Mocked for now via imports)
from agents.complaint_classification_agent import ComplaintClassificationAgent
from agents.priority_analysis_agent import PriorityAnalysisAgent
from agents.department_routing_agent import DepartmentRoutingAgent
from agents.resolution_support_agent import ResolutionSupportAgent
from agents.emergency_routing_agent import EmergencyRoutingAgent
from agents.simulation_logic import SimulationLogic
from agents.pulse_assistant_agent import PulseAssistantAgent
from agents.prediction_agent import PredictionAgent

app = FastAPI(title="Smart City AI Service")

# Initialize Agents
classification_agent = ComplaintClassificationAgent()
priority_agent = PriorityAnalysisAgent()
routing_agent = DepartmentRoutingAgent()
resolution_agent = ResolutionSupportAgent()
emergency_agent = EmergencyRoutingAgent()
prediction_agent = PredictionAgent()

class ComplaintRequest(BaseModel):
    description: str
    location: str

class ChatQueryRequest(BaseModel):
    question: str

class ChatSummaryRequest(BaseModel):
    question: str
    results: List[dict]

class SimulationRequest(BaseModel):
    event_type: str
    severity: int
    lat: float
    lng: float

class EmergencyRequest(BaseModel):
    start_point: str
    end_point: str

class RerouteRequest(BaseModel):
    start_point: str
    end_point: str
    congested_zone: str

class ForecastRequest(BaseModel):
    history: List[dict]
    hours_ahead: Optional[int] = 4

@app.post("/ai/classify-complaint")
def classify_complaint(request: ComplaintRequest):
    # Step 1: Classify
    category = classification_agent.classify(request.description)
    
    # Step 2: Prioritize & Analyze Sentiment
    priority = priority_agent.analyze(category, request.description)
    sentiment = classification_agent.analyze_sentiment(request.description)
    
    # Step 3: Route
    routing = routing_agent.route(category)
    
    # Step 4: Resolution Support
    resolution = resolution_agent.get_suggestions(category)
    
    return {
        "category": category,
        "priority": priority,
        "department": routing["department"],
        "suggested_solution": resolution["steps"],
        "estimated_hours": resolution["estimated_hours"],
        "sentiment_score": sentiment["sentiment_score"],
        "is_urgent": sentiment["is_urgent"]
    }

@app.post("/ai/simulate")
def simulate_scenario(request: SimulationRequest):
    result = SimulationLogic.calculate_impact(
        request.lat, 
        request.lng, 
        request.event_type, 
        request.severity
    )
    return result

# Initialize Pulse Assistant
pulse_assistant = PulseAssistantAgent()

@app.post("/ai/chat/query")
def get_chat_query(request: ChatQueryRequest):
    return pulse_assistant.generate_query(request.question)

@app.post("/ai/chat/summarize")
def get_chat_summary(request: ChatSummaryRequest):
    summary = pulse_assistant.summarize_results(request.question, request.results)
    return {"summary": summary}

@app.post("/ai/emergency-route")
def calculate_emergency_route(request: EmergencyRequest):
    result = emergency_agent.calculate_optimal_route(request.start_point, request.end_point)
    return result

@app.post("/ai/forecast-sensor")
def forecast_sensor(request: ForecastRequest):
    return prediction_agent.forecast_sensor_data(request.history, request.hours_ahead)

@app.post("/ai/forecast-traffic")
def forecast_traffic(request: ForecastRequest):
    return prediction_agent.forecast_traffic(request.history, request.hours_ahead or 1)

@app.post("/ai/dynamic-reroute")
def get_dynamic_reroute(request: RerouteRequest):
    return emergency_agent.calculate_congestion_reroute(
        request.start_point, 
        request.end_point, 
        request.congested_zone
    )

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8001)
