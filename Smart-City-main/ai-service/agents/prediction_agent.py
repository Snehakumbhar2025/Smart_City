import numpy as np

class PredictionAgent:
    """
    Analyzes historical trends to forecast future city metrics.
    """
    def __init__(self):
        pass

    def forecast_sensor_data(self, history: list, hours_ahead: int = 4):
        if len(history) < 2:
            return {"predicted_value": history[-1] if history else 0, "confidence": 0.1, "trend": "STABLE"}

        # Extract values
        values = [float(h.get('aqi', h.get('value', 0))) for h in history]
        
        # Simple linear regression for trend
        x = np.arange(len(values))
        y = np.array(values)
        slope, intercept = np.polyfit(x, y, 1)
        
        # Predict
        predicted = slope * (len(values) + hours_ahead) + intercept
        predicted = max(0, predicted) # AQI can't be negative
        
        trend = "INCREASING" if slope > 0.5 else "DECREASING" if slope < -0.5 else "STABLE"
        confidence = min(0.9, 0.2 + (len(history) * 0.1)) # More data = more confidence

        return {
            "predicted_value": round(predicted, 1),
            "trend": trend,
            "confidence": round(confidence, 2),
            "hours_ahead": hours_ahead
        }

    def forecast_traffic(self, history: list, hours_ahead: int = 1):
        if len(history) < 2:
            return {"predicted_count": 0, "trend": "STABLE"}

        counts = [float(h.get('vehicle_count', 0)) for h in history]
        x = np.arange(len(counts))
        y = np.array(counts)
        slope, intercept = np.polyfit(x, y, 1)
        
        predicted = slope * (len(counts) + hours_ahead) + intercept
        predicted = max(0, predicted)
        
        return {
            "predicted_count": int(predicted),
            "trend": "INCREASING" if slope > 2 else "DECREASING" if slope < -2 else "STABLE"
        }
