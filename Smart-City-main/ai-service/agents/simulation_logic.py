import math
from datetime import datetime

class SimulationLogic:
    @staticmethod
    def calculate_impact(lat: float, lng: float, event_type: str, severity: int):
        """
        Calculates semi-synthetic impact data based on location and event type.
        """
        # Base impact radius (meters)
        base_radius = severity * 100
        
        # 1. Affected Buildings (Mocked nearby buildings)
        # In a real app, this would query a GIS database or OSM
        affected_buildings = [
            {"id": "BLDG-001", "name": "Plaza Hotel", "distance": base_radius * 0.2},
            {"id": "BLDG-002", "name": "Liberty Tower", "distance": base_radius * 0.5},
            {"id": "BLDG-003", "name": "Central Library", "distance": base_radius * 0.8},
        ]
        
        # 2. Traffic Congestion Increase
        congestion_map = {
            "fire": 40,
            "flood": 60,
            "construction": 25,
            "festival": 35
        }
        congestion_increase = congestion_map.get(event_type.lower(), 20) * (severity / 5.0)
        
        # 3. Utility Status
        utilities = {
            "power": "OFF" if severity > 3 else "STABLE",
            "water": "OFF" if event_type.lower() == "flood" else "STABLE",
            "gas": "OFF" if event_type.lower() == "fire" else "STABLE"
        }
        
        # 4. Emergency Deployment
        # Suggesting coordinates slightly offset from the event
        emergency_units = [
            {"type": "FIRE_TRUCK", "lat": lat + 0.001, "lng": lng + 0.001, "status": "DEPLOYED"},
            {"type": "AMBULANCE", "lat": lat - 0.001, "lng": lng - 0.001, "status": "STANDBY"},
        ]
        
        return {
            "event_type": event_type,
            "location": {"lat": lat, "lng": lng},
            "radius": base_radius,
            "affected_buildings": affected_buildings,
            "predicted_congestion_increase": f"{congestion_increase:.1f}%",
            "utility_status": utilities,
            "emergency_units": emergency_units,
            "timestamp": datetime.now().isoformat(),
            "recommendations": SimulationLogic.get_recommendations(event_type)
        }

    @staticmethod
    def get_recommendations(event_type: str):
        recommendations = {
            "fire": ["Evacuate 500m radius", "Shut off gas lines", "Dispatch air support"],
            "flood": ["Deploy sandbags", "Redirect traffic to higher ground", "Monitor power substations"],
            "construction": ["Update GPS routing", "Deploy traffic marshals"],
            "festival": ["Set up pedestrian zones", "Increase public transit frequency"]
        }
        return recommendations.get(event_type.lower(), ["Monitor situation"])
