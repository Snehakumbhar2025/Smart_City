import numpy as np
from datetime import datetime

class EmergencyRoutingAgent:
    def __init__(self):
        # Coordinates for fixed landmarks (NYC area for simulation)
        self.landmarks = {
            "hospital_alpha": (-74.0060, 40.7128),
            "central_station": (-73.9857, 40.7484),
            "city_hall": (-74.0060, 40.7050),
            "emergency_scene_1": (-73.9967, 40.7259)
        }

    def calculate_optimal_route(self, start_id: str, end_id: str):
        """
        Simulates finding the fastest route between two points.
        In a real scenario, this would use Dijkstra/A* on a road graph.
        For this simulation, we generate a path with waypoints.
        """
        start_coord = self.landmarks.get(start_id, self.landmarks["hospital_alpha"])
        end_coord = self.landmarks.get(end_id, self.landmarks["city_hall"])

        # Generate 15 waypoints along the route
        lons = np.linspace(start_coord[0], end_coord[0], 15)
        lats = np.linspace(start_coord[1], end_coord[1], 15)

        route = []
        for i in range(len(lons)):
            # Add some slight 'wobble' to simulate street turns
            wobble_lon = lons[i] + (np.random.random() - 0.5) * 0.001
            wobble_lat = lats[i] + (np.random.random() - 0.5) * 0.001
            route.append({"lon": float(wobble_lon), "lat": float(wobble_lat)})

        return {
            "vehicle_type": "AMBULANCE",
            "route_id": f"EMG-{int(datetime.now().timestamp())}",
            "waypoints": route,
            "estimated_arrival_minutes": 8,
            "traffic_interventions": [
                "Clearing intersection at Broadway & 4th",
                "Priority signal at 5th Ave"
            ]
        }
