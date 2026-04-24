import os
import google.generativeai as genai
import json
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

class PulseAssistantAgent:
    def __init__(self):
        # Read API key from environment variable
        api_key = os.environ.get("GEMINI_API_KEY")
        if api_key and api_key.strip() and api_key != "your_api_key_here":
            genai.configure(api_key=api_key)
            self.model = genai.GenerativeModel('gemini-1.5-flash')
            self.is_mock = False
        else:
            self.is_mock = True
            print("WARNING: GEMINI_API_KEY not found or invalid placeholder. Running in Mock Mode.")

        self.db_schema = """
        Table: departments (id, name, email)
        Table: users (id, username, email, role)
        Table: sensor_data (id, timestamp, zone_id, aqi, temperature, humidity, water_ph)
        Table: traffic_data (id, timestamp, zone_id, vehicle_count, avg_speed_kmh, congestion_level)
        Table: complaints (id, citizen_name, description, location, category, priority, status, department)
        """

    def generate_query(self, user_question: str):
        if self.is_mock:
            return self._mock_query(user_question)

        prompt = f"""
        You are an expert SQL assistant for a Smart City Digital Twin.
        Database Schema:
        {self.db_schema}

        User Question: "{user_question}"

        Task: 
        1. Generate a valid SQL SELECT query to answer the question.
        2. Ensure the SQL is compatible with PostgreSQL/H2.
        3. Only return a JSON object with two fields:
           "sql": The generated SQL query.
           "explanation": A brief explanation of what the query does.

        Rule: NEVER generate anything other than SELECT queries. No DELETE, DROP, or UPDATE.
        """
        
        try:
            response = self.model.generate_content(prompt)
            # Extract JSON from response (handling potential markdown formatting)
            text = response.text.replace('```json', '').replace('```', '').strip()
            return json.loads(text)
        except Exception as e:
            return {"error": str(e), "sql": None}

    def summarize_results(self, user_question: str, query_results: list):
        if self.is_mock:
            return self._generate_smart_mock_summary(user_question, query_results)

        prompt = f"""
        User asked: "{user_question}"
        The query returned these results: {json.dumps(query_results)}

        Summarize these results in a friendly, concise "City Pulse" update. 
        If the results are empty, say we couldn't find relevant data.
        """
        
        try:
            response = self.model.generate_content(prompt)
            return response.text.strip()
        except Exception as e:
            return f"I found the data but had trouble summarizing it: {str(e)}"

    def _mock_query(self, question: str):
        question = question.lower()
        if "aqi" in question or "pollution" in question:
            return {
                "sql": "SELECT zone_id, aqi, timestamp FROM sensor_data ORDER BY timestamp DESC LIMIT 5",
                "explanation": "Fetching latest AQI readings from all zones."
            }
        elif "traffic" in question or "speed" in question:
            return {
                "sql": "SELECT zone_id, vehicle_count, avg_speed_kmh FROM traffic_data ORDER BY timestamp DESC LIMIT 5",
                "explanation": "Checking recent traffic flow data."
            }
        elif "complaint" in question:
            return {
                "sql": "SELECT category, status, location FROM complaints WHERE status != 'RESOLVED' LIMIT 5",
                "explanation": "Listing active citizen complaints."
            }
        return {
            "sql": "SELECT * FROM sensor_data LIMIT 3",
            "explanation": "Defaulting to general sensor overview."
        }

    def _generate_smart_mock_summary(self, question, results):
        if not results:
            return "I couldn't find any relevant data in the city records to answer that question."
        
        count = len(results)
        question = question.lower()
        
        # Helper to get value from result dict regardless of case
        def get_val(res, *keys):
            res_keys = {k.lower().replace(' ', '_'): k for k in res.keys()}
            for k in keys:
                target = k.lower().replace(' ', '_')
                if target in res_keys:
                    return res[res_keys[target]]
            return 0

        if "aqi" in question or "air" in question or "pollution" in question:
            avg_aqi = sum(get_val(r, 'aqi', 'air_quality_index') for r in results) / count
            status = "good" if avg_aqi < 50 else "moderate" if avg_aqi < 100 else "poor"
            return f"Based on the latest sensor data, the average AQI is {avg_aqi:.1f}, indicating {status} air quality across the monitored zones. I've listed the specific readings for you below."
            
        if "traffic" in question or "congestion" in question:
            avg_vehicles = sum(get_val(r, 'vehicle_count', 'count', 'vehicles') for r in results) / count
            return f"Current traffic analysis shows an average of {avg_vehicles:.0f} vehicles per zone. Most areas are moving steadily, though some intersections are seeing increased volume as shown in the data table."
            
        if "complaint" in question:
            pending = [r for r in results if get_val(r, 'status') != 'RESOLVED']
            category = get_val(results[0], 'category', 'type')
            location = get_val(results[0], 'location', 'area')
            return f"There are {len(pending)} active issues currently being tracked. The most recent reports involve {category if category != 0 else 'various services'} in the {location if location != 0 else 'city'} area."

        return f"I've retrieved {count} records matching your query. You can see the detailed breakdown in the table below."
