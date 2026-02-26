"""
model_training.py
=================
This script generates synthetic student performance data, trains a RandomForestRegressor
model, and saves it as 'saved_model.pkl'.

How to Run:
1. pip install -r requirements.txt
2. python model_training.py

The trained model will be saved as 'saved_model.pkl' in the same directory.
"""

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
import joblib
import os

def generate_synthetic_data(n_samples=500):
    """
    Generate synthetic student performance data.
    
    Features:
    - study_hours: Hours studied per week (1-20)
    - attendance: Attendance percentage (50-100)
    - previous_score: Previous exam score (0-100)
    - sleep_hours: Hours of sleep per night (4-10)
    - participation: Class participation level (1=Low, 2=Medium, 3=High)
    
    Target:
    - final_score: Predicted final exam score (0-100)
    """
    np.random.seed(42)  # For reproducibility
    
    # Generate random features
    study_hours = np.random.uniform(1, 20, n_samples)
    attendance = np.random.uniform(50, 100, n_samples)
    previous_score = np.random.uniform(0, 100, n_samples)
    sleep_hours = np.random.uniform(4, 10, n_samples)
    participation = np.random.randint(1, 4, n_samples)  # 1=Low, 2=Medium, 3=High
    
    # Generate target variable with some noise
    # Using a weighted combination of features to simulate real student performance
    final_score = (
        0.3 * study_hours * 5 +  # Study hours have strong impact
        0.25 * attendance +       # Attendance matters
        0.3 * previous_score * 0.8 +  # Previous score is indicator
        0.1 * sleep_hours * 5 +   # Sleep quality affects performance
        0.05 * participation * 10 +  # Participation has small impact
        np.random.normal(0, 5, n_samples)  # Add some noise
    )
    
    # Clip final scores to valid range [0, 100]
    final_score = np.clip(final_score, 0, 100)
    
    # Create DataFrame
    df = pd.DataFrame({
        'study_hours': study_hours,
        'attendance': attendance,
        'previous_score': previous_score,
        'sleep_hours': sleep_hours,
        'participation': participation,
        'final_score': final_score
    })
    
    return df

def train_model():
    """
    Train a RandomForestRegressor model on the synthetic data.
    """
    print("=" * 60)
    print("Student Performance Predictor - Model Training")
    print("=" * 60)
    
    # Generate synthetic data
    print("\n[1/4] Generating synthetic student data...")
    df = generate_synthetic_data(500)
    print(f"      Generated {len(df)} samples")
    print(f"\n      Data Sample:")
    print(df.head(10).to_string())
    
    # Prepare features and target
    print("\n[2/4] Preparing features and target...")
    features = ['study_hours', 'attendance', 'previous_score', 'sleep_hours', 'participation']
    X = df[features]
    y = df['final_score']
    
    # Split data for training and testing
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    print(f"      Training samples: {len(X_train)}")
    print(f"      Testing samples: {len(X_test)}")
    
    # Train RandomForestRegressor
    print("\n[3/4] Training RandomForestRegressor model...")
    model = RandomForestRegressor(
        n_estimators=100,
        max_depth=10,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1
    )
    model.fit(X_train, y_train)
    
    # Evaluate model
    train_score = model.score(X_train, y_train)
    test_score = model.score(X_test, y_test)
    print(f"      Training R² Score: {train_score:.4f}")
    print(f"      Testing R² Score: {test_score:.4f}")
    
    # Feature importance
    print("\n      Feature Importances:")
    for feature, importance in zip(features, model.feature_importances_):
        print(f"        - {feature}: {importance:.4f}")
    
    # Save model
    print("\n[4/4] Saving model as 'saved_model.pkl'...")
    model_path = os.path.join(os.path.dirname(__file__), 'saved_model.pkl')
    joblib.dump(model, model_path)
    print(f"      Model saved successfully to: {model_path}")
    
    print("\n" + "=" * 60)
    print("Model training completed successfully!")
    print("=" * 60)
    
    return model

if __name__ == "__main__":
    train_model()
