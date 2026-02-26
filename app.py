"""
app.py
======
Flask backend for Student Performance Predictor.
This file handles the API endpoints and serves the frontend.

How to Run:
1. pip install -r requirements.txt
2. python model_training.py (if not already done)
3. python app.py
4. Open http://localhost:5000
"""

from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import joblib
import os
import numpy as np

# Initialize Flask app
app = Flask(__name__)

# Enable CORS for all routes
CORS(app)

# Load the trained model
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'saved_model.pkl')

try:
    model = joblib.load(MODEL_PATH)
    print("Model loaded successfully!")
except FileNotFoundError:
    print("Error: Model not found. Please run model_training.py first.")
    model = None

def calculate_grade(score):
    """
    Calculate grade based on predicted score.
    
    Grade Scale:
    - A: score >= 90
    - B: score >= 75
    - C: score >= 60
    - Fail: score < 60
    """
    if score >= 90:
        return 'A'
    elif score >= 75:
        return 'B'
    elif score >= 60:
        return 'C'
    else:
        return 'Fail'

def validate_input(data):
    """
    Validate input data from the frontend.
    
    Returns:
        tuple: (is_valid, error_message)
    """
    required_fields = ['study_hours', 'attendance', 'previous_score', 'sleep_hours', 'participation']
    
    # Check if all fields are present
    for field in required_fields:
        if field not in data:
            return False, f"Missing required field: {field}"
    
    # Validate study_hours (1-24)
    study_hours = data.get('study_hours')
    if not isinstance(study_hours, (int, float)) or study_hours < 0 or study_hours > 24:
        return False, "Study hours must be between 0 and 24"
    
    # Validate attendance (0-100)
    attendance = data.get('attendance')
    if not isinstance(attendance, (int, float)) or attendance < 0 or attendance > 100:
        return False, "Attendance must be between 0 and 100"
    
    # Validate previous_score (0-100)
    previous_score = data.get('previous_score')
    if not isinstance(previous_score, (int, float)) or previous_score < 0 or previous_score > 100:
        return False, "Previous score must be between 0 and 100"
    
    # Validate sleep_hours (0-24)
    sleep_hours = data.get('sleep_hours')
    if not isinstance(sleep_hours, (int, float)) or sleep_hours < 0 or sleep_hours > 24:
        return False, "Sleep hours must be between 0 and 24"
    
    # Validate participation (Low, Medium, High)
    participation = data.get('participation')
    if participation not in ['Low', 'Medium', 'High']:
        return False, "Participation must be Low, Medium, or High"
    
    return True, None

def convert_participation(participation_str):
    """
    Convert participation string to numeric value.
    
    Low = 1, Medium = 2, High = 3
    """
    conversion = {'Low': 1, 'Medium': 2, 'High': 3}
    return conversion.get(participation_str, 1)

@app.route('/')
def index():
    """
    Render the main page.
    """
    return render_template('index.html')

@app.route('/predict', methods=['POST'])
def predict():
    """
    API endpoint for predicting student performance.
    
    Expected JSON input:
    {
        study_hours: number,
        attendance: number,
        previous_score: number,
        sleep_hours: number,
        participation: "Low" | "Medium" | "High"
    }
    
    Returns:
    {
        predicted_score: number,
        grade: "A" | "B" | "C" | "Fail"
    }
    """
    # Check if model is loaded
    if model is None:
        return jsonify({
            'error': 'Model not loaded. Please run model_training.py first.'
        }), 500
    
    # Get JSON data from request
    try:
        data = request.get_json()
    except Exception:
        return jsonify({'error': 'Invalid JSON data'}), 400
    
    # Validate input
    is_valid, error_message = validate_input(data)
    if not is_valid:
        return jsonify({'error': error_message}), 400
    
    # Convert participation to numeric
    participation_numeric = convert_participation(data['participation'])
    
    # Prepare features for prediction
    features = np.array([[
        data['study_hours'],
        data['attendance'],
        data['previous_score'],
        data['sleep_hours'],
        participation_numeric
    ]])
    
    # Make prediction
    try:
        predicted_score = model.predict(features)[0]
        # Clip to valid range
        predicted_score = float(np.clip(predicted_score, 0, 100))
        # Round to 2 decimal places
        predicted_score = round(predicted_score, 2)
    except Exception as e:
        return jsonify({'error': f'Prediction error: {str(e)}'}), 500
    
    # Calculate grade
    grade = calculate_grade(predicted_score)
    
    # Return JSON response
    return jsonify({
        'predicted_score': predicted_score,
        'grade': grade
    })

@app.route('/health', methods=['GET'])
def health_check():
    """
    Health check endpoint.
    """
    return jsonify({
        'status': 'healthy',
        'model_loaded': model is not None
    })

if __name__ == '__main__':
    print("\n" + "=" * 60)
    print("Student Performance Predictor - Flask Server")
    print("=" * 60)
    print("\nStarting server at http://localhost:5000")
    print("Press Ctrl+C to stop the server")
    print("=" * 60 + "\n")
    
    app.run(debug=True, host='0.0.0.0', port=5000)
