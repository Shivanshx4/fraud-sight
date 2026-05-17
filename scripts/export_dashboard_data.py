import json
import random
from datetime import datetime, timedelta

def generate_mock_data():
    # Simulated Model Performance (based on general expectations for this dataset)
    models_performance = [
        {"model": "XGBoost", "accuracy": 0.94, "precision": 0.92, "recall": 0.95, "f1": 0.93, "roc_auc": 0.97},
        {"model": "Random Forest", "accuracy": 0.92, "precision": 0.90, "recall": 0.93, "f1": 0.91, "roc_auc": 0.95},
        {"model": "GBM", "accuracy": 0.91, "precision": 0.89, "recall": 0.92, "f1": 0.90, "roc_auc": 0.94},
        {"model": "Decision Tree", "accuracy": 0.85, "precision": 0.82, "recall": 0.88, "f1": 0.85, "roc_auc": 0.89},
        {"model": "GLM", "accuracy": 0.82, "precision": 0.79, "recall": 0.85, "f1": 0.82, "roc_auc": 0.86},
        {"model": "Naive Bayes", "accuracy": 0.78, "precision": 0.75, "recall": 0.81, "f1": 0.78, "roc_auc": 0.82}
    ]

    # Generate recent simulated claims for the "Live Feed"
    claims = []
    procedures = ["Coronary Bypass", "Knee Replacement", "Appendectomy", "Cataract Surgery", "MRI Scan", "Chemotherapy"]
    hospitals = ["Hosp-A", "Hosp-B", "Hosp-C", "Hosp-D", "Hosp-E"]
    
    triggers_list = [
        "Claim Amount Trigger",
        "Hospital Days Trigger",
        "Age Trigger",
        "Gender Trigger",
        "Claim Count Trigger",
        "Close Proximity Trigger",
        "Treatment Date Validity",
        "Claim Reported Delay",
        "Distance Trigger"
    ]

    now = datetime.now()
    
    for i in range(100):
        is_fraud = random.random() < 0.15 # 15% fraud rate in mock
        fraud_prob = random.uniform(0.7, 0.99) if is_fraud else random.uniform(0.01, 0.4)
        
        triggered = random.sample(triggers_list, random.randint(1, 3)) if is_fraud else []
        if random.random() < 0.05 and not is_fraud: # False positive triggers
            triggered = random.sample(triggers_list, 1)

        claims.append({
            "claim_id": f"CLM-{random.randint(10000, 99999)}",
            "patient_age": random.randint(25, 85),
            "procedure": random.choice(procedures),
            "amount": round(random.uniform(500, 25000), 2),
            "hospital": random.choice(hospitals),
            "timestamp": (now - timedelta(minutes=random.randint(1, 1440))).strftime("%Y-%m-%d %H:%M:%S"),
            "fraud_probability": round(fraud_prob, 3),
            "is_flagged": is_fraud,
            "triggers_hit": triggered
        })
        
    claims.sort(key=lambda x: x["timestamp"], reverse=True)

    data = {
        "models_performance": models_performance,
        "live_claims": claims,
        "summary": {
            "total_evaluated": 15420,
            "flagged_fraud": 2313,
            "potential_savings": 4500000, # USD
            "active_model": "XGBoost + ADASYN"
        }
    }

    with open("../dashboard/dashboard_data.json", "w") as f:
        json.dump(data, f, indent=4)
        
    print("Dashboard data exported to dashboard/dashboard_data.json")

if __name__ == "__main__":
    generate_mock_data()
