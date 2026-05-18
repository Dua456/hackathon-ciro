import sys
import os
import json
import uuid
from datetime import datetime, timedelta

# Inject backend path into sys.path
sys.path.append(os.path.join(os.path.dirname(__file__), 'crisisiq-backend'))

try:
    import firebase_admin
    from firebase_admin import credentials, db
    HAS_FIREBASE = True
except ImportError:
    HAS_FIREBASE = False

def generate_seeder_dataset():
    """Generate rich Karachi dataset for EOC."""
    print("[SEEDER] Generating urban Karachi data arrays...")
    
    # 1. Active incident reports
    active_crises = {
        "crisis_flood_gulshan": {
            "id": "crisis_flood_gulshan",
            "crisis_type": "FLOOD",
            "severity": 8.8,
            "confidence": 0.94,
            "location_name": "Gulshan-e-Iqbal Sector 13-D",
            "lat": 24.9008,
            "lng": 67.0800,
            "status": "UNVERIFIED",
            "affected_population": 58000,
            "resources_allocated": {"ambulances": 4, "rescue_teams": 2, "water_tankers": 0}
        },
        "crisis_heat_lyari": {
            "id": "crisis_heat_lyari",
            "crisis_type": "HEATWAVE",
            "severity": 7.2,
            "confidence": 0.85,
            "location_name": "Lyari Area Block 4",
            "lat": 24.8600,
            "lng": 66.9900,
            "status": "CONFIRMED",
            "affected_population": 42000,
            "resources_allocated": {"ambulances": 1, "rescue_teams": 0, "water_tankers": 3}
        }
    }

    # 2. Historical citizen signal feeds
    historical_signals = {}
    for i in range(50):
        sig_id = f"sig_{i}"
        source = "SOCIAL_MEDIA" if i % 2 == 0 else "EMERGENCY_CALL"
        source = "WEATHER_SENSOR" if i % 5 == 0 else source
        
        historical_signals[sig_id] = {
            "id": sig_id,
            "source": source,
            "credibility_score": round(0.40 + (i % 6) * 0.10, 2),
            "content": f"Karachi incident update log #{i} reporting alert triggers in neighborhood zones.",
            "neighborhood": "Gulshan-e-Iqbal" if i % 2 == 0 else "Lyari Area",
            "timestamp": (datetime.utcnow() - timedelta(minutes=i*15)).isoformat()
        }

    # 3. Antigravity diagnostic traces
    antigravity_traces = {}
    for i in range(10):
        tr_id = f"trace_uuid_{i}"
        antigravity_traces[tr_id] = {
            "trace_id": tr_id,
            "timestamp": (datetime.utcnow() - timedelta(hours=i)).isoformat(),
            "overall_confidence": 0.82 + (i % 3) * 0.05,
            "crisis_detected": True,
            "degraded_mode": False,
            "total_execution_time_ms": 1100 + i * 20,
            "agent_pipeline": [
                {
                    "agent_name": "signal_collector",
                    "status": "COMPLETED",
                    "execution_time_ms": 180,
                    "input": {},
                    "output": {},
                    "reasoning": "Fuses social posts and sensor inputs in parallel.",
                    "confidence": 0.92
                },
                {
                    "agent_name": "crisis_classifier",
                    "status": "COMPLETED",
                    "execution_time_ms": 210,
                    "input": {},
                    "output": {},
                    "reasoning": "Gemini semantic parsing matches flood levels.",
                    "confidence": 0.88
                }
            ]
        }

    # 4. Resource Pools Available Inventories
    resource_status = {
        "ambulances": {"available": 8, "total": 12},
        "rescue_teams": {"available": 3, "total": 5},
        "water_tankers": {"available": 4, "total": 8},
        "generators": {"available": 5, "total": 6}
    }

    # 5. Stakeholder notifications bulletins
    notifications = {}
    for i in range(20):
        n_id = f"notif_{i}"
        notifications[n_id] = {
            "id": n_id,
            "recipient": "PUBLIC" if i % 2 == 0 else "HOSPITALS",
            "urgency": "HIGH" if i % 3 == 0 else "MEDIUM",
            "en_message": f"🚨 EMERGENCY WARN: Inundation report #{i} near sectors. Drive safe.",
            "ur_message": f"🚨 ہنگامی وارننگ: سیکٹر کے قریب طغیانی رپورٹ #{i}۔ محتاط رہیں",
            "timestamp": (datetime.utcnow() - timedelta(minutes=i*10)).isoformat()
        }

    return {
        "active_crises": active_crises,
        "historical_signals": historical_signals,
        "antigravity_traces": antigravity_traces,
        "resource_status": resource_status,
        "notifications": notifications
    }

def main():
    dataset = generate_seeder_dataset()
    
    # Write to local JSON fallback config file
    local_path = os.path.join('crisisiq-backend', 'utils', 'mock_data.json')
    try:
        os.makedirs(os.path.dirname(local_path), exist_ok=True)
        with open(local_path, 'w', encoding='utf-8') as f:
            json.dump(dataset, f, indent=2, ensure_ascii=False)
        print(f"[SEEDER] Successfully wrote local seeder fallback database file: {local_path}")
    except Exception as e:
        print(f"[SEEDER] Bypassed local file write: {e}")

    # Write to Firebase if credentials are active
    if HAS_FIREBASE:
        cred_path = os.getenv("FIREBASE_CREDENTIALS")
        db_url = os.getenv("FIREBASE_DATABASE_URL")
        
        if cred_path and db_url:
            try:
                cred = credentials.Certificate(cred_path)
                firebase_admin.initialize_app(cred, {'databaseURL': db_url})
                
                # Push active crises
                ref_cr = db.reference('/crises')
                ref_cr.set(dataset["active_crises"])
                
                # Push resource pool status
                ref_res = db.reference('/resources')
                ref_res.set(dataset["resource_status"])
                
                # Push antigravity traces
                ref_tr = db.reference('/antigravity_traces')
                ref_tr.set(dataset["antigravity_traces"])
                
                print("[SEEDER] Successfully populated EOC Firebase Realtime Database!")
            except Exception as e:
                print(f"[SEEDER] Firebase seeding bypassed: {e}")
        else:
            print("[SEEDER] Firebase env variable keys not loaded. Firebase seeding skipped.")
    else:
        print("[SEEDER] firebase-admin package not imported. Skip database injection.")

if __name__ == "__main__":
    main()
