from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import pandas as pd
import joblib
import os

# ----------------------------------------------------------
# FLASK SETUP
# ----------------------------------------------------------
app = Flask(__name__, static_url_path="/static")
CORS(app)

# ----------------------------------------------------------
# LOAD MODEL
# ----------------------------------------------------------
MODEL_PATH = "footfall_model.pkl"
EVENTS_PATH = "./data/vidyarthi_bhavan_events.csv"

if os.path.exists(MODEL_PATH):
    model = joblib.load(MODEL_PATH)
    print("✅ Model loaded successfully.")
else:
    model = None
    print("⚠️ Model NOT found — predictions will fail.")


# ----------------------------------------------------------
# HELPERS
# ----------------------------------------------------------
day_map = {
    "Monday": 0, "Tuesday": 1, "Wednesday": 2,
    "Thursday": 3, "Friday": 4, "Saturday": 5, "Sunday": 6
}

def get_event_value_from_csv(date_obj):
    """Reads event impact from CSV if no value given."""
    try:
        df = pd.read_csv(EVENTS_PATH)
        df["date"] = pd.to_datetime(df["date"], dayfirst=True)

        row = df[df["date"] == date_obj]

        if row.empty:
            return 0

        # Check for numeric event columns
        for col in ["event_value", "event", "value", "expected", "expected_attendance"]:
            if col in row.columns:
                return int(row.iloc[0][col])

        # If only event names exist → map to numbers
        if "events" in row.columns:
            mapping = {
                "Weekend Breakfast Rush": 150,
                "Gandhi Bazaar Market Peak": 300,
                "Tourist Footfall from Nearby Temples": 250,
                "College Crowd from NMKRV Visiting": 180,
                "Local Food Walk Event": 350,
            }
            return mapping.get(row.iloc[0]["events"], 50)

        return 0

    except Exception as e:
        print("❌ CSV Read Error:", e)
        return 0


# ----------------------------------------------------------
# ROUTES
# ----------------------------------------------------------
@app.route("/")
def home():
    return render_template("index.html")


@app.route("/health")
def health():
    return jsonify({
        "model_loaded": model is not None,
        "status": "running",
        "model_path": MODEL_PATH
    })


@app.route("/predict", methods=["POST"])
def predict():
    if model is None:
        return jsonify({"error": "Model not loaded"}), 500

    data = request.json
    date_str = data.get("date")
    hour = data.get("hour")
    event_value = data.get("event_value")

    if not date_str or hour is None:
        return jsonify({"error": "date and hour are required"}), 400

    # Parse date
    try:
        date_obj = pd.to_datetime(date_str)
    except:
        return jsonify({"error": "Invalid date — use YYYY-MM-DD"}), 400

    if not (0 <= hour <= 23):
        return jsonify({"error": "hour must be between 0 and 23"}), 400

    # Auto event lookup
    if event_value is None:
        event_value = get_event_value_from_csv(date_obj)

    # Build features
    day_num = day_map[date_obj.day_name()]
    is_weekend = 1 if date_obj.weekday() >= 5 else 0

    X = pd.DataFrame([{
        "day_num": day_num,
        "is_weekend": is_weekend,
        "hour": hour,
        "event_value": event_value
    }])

    # Predict
    try:
        y_pred = model.predict(X)[0]
    except Exception as e:
        return jsonify({"error": f"Prediction failed → {e}"}), 500

    return jsonify({
        "date": date_str,
        "hour": hour,
        "event_value": event_value,
        "predicted_footfall": int(y_pred)
    })


# ----------------------------------------------------------
# SERVER START
# ----------------------------------------------------------
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=True)
