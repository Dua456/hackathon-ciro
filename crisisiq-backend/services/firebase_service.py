import os
import json
from typing import Dict, Any, List, Optional
import firebase_admin
from firebase_admin import credentials, firestore
from utils.helpers import logger

class FirebaseService:
    def __init__(self):
        self.project_id = os.getenv("FIREBASE_PROJECT_ID")
        self.private_key = os.getenv("FIREBASE_PRIVATE_KEY")
        self.client_email = os.getenv("FIREBASE_CLIENT_EMAIL")
        self.simulate_downtime = os.getenv("SIMULATE_DOWNTIME", "False").lower() == "true"
        
        self.db = None
        self.is_active = False
        
        # In-memory local fallback storage
        self.local_db: Dict[str, Dict[str, Any]] = {
            "traces": {},
            "crises": {},
            "signals": {},
            "resources": {}
        }
        
        if self.project_id and self.private_key and self.client_email and not self.simulate_downtime:
            try:
                # Format private key replacing literal '\n' characters if loaded from env
                formatted_key = self.private_key.replace("\\n", "\n")
                cred_dict = {
                    "type": "service_account",
                    "project_id": self.project_id,
                    "private_key": formatted_key,
                    "client_email": self.client_email,
                    "token_uri": "https://oauth2.googleapis.com/token",
                }
                
                # Check if default app is already initialized
                if not firebase_admin._apps:
                    cred = credentials.Certificate(cred_dict)
                    firebase_admin.initialize_app(cred)
                
                self.db = firestore.client()
                self.is_active = True
                logger.info("Firebase Admin Firestore initialized successfully.")
            except Exception as e:
                logger.error(f"Failed to initialize Firebase Admin: {e}. Running local In-Memory DB fallback.")
                self.is_active = False
        else:
            logger.warning("Firebase variables missing or SIMULATE_DOWNTIME is True. Running in local In-Memory DB mode.")
            self.is_active = False

    async def save_agent_trace(self, trace_id: str, trace_data: Dict[str, Any]) -> None:
        """
        Saves a detailed agent trace log.
        """
        # Ensure timestamp serialization or default
        trace_data["timestamp"] = trace_data.get("timestamp", {}).get("$date") or trace_data.get("timestamp") or firestore.SERVER_TIMESTAMP if self.is_active else str(trace_data.get("timestamp", ""))
        
        if self.is_active:
            try:
                # Run Firestore blocking calls using run_in_executor in production if needed,
                # but firestore client is usually fast enough for single document writes.
                self.db.collection("agent_traces").document(trace_id).set(trace_data)
                return
            except Exception as e:
                logger.error(f"Firestore save_agent_trace failed: {e}. Writing to local database.")
                
        # Write to local in-memory
        self.local_db["traces"][trace_id] = trace_data

    async def get_agent_traces(self) -> List[Dict[str, Any]]:
        """
        Returns all execution traces.
        """
        if self.is_active:
            try:
                docs = self.db.collection("agent_traces").order_by("timestamp", direction=firestore.Query.DESCENDING).limit(100).stream()
                return [doc.to_dict() for doc in docs]
            except Exception as e:
                logger.error(f"Firestore get_agent_traces failed: {e}. Reading from local.")
                
        traces = list(self.local_db["traces"].values())
        # Sort local traces by date (newest first)
        try:
            traces.sort(key=lambda x: x.get("timestamp", ""), reverse=True)
        except Exception:
            pass
        return traces

    async def save_crisis(self, crisis_id: str, crisis_data: Dict[str, Any]) -> None:
        """
        Saves or updates a crisis document.
        """
        if self.is_active:
            try:
                self.db.collection("crises").document(crisis_id).set(crisis_data)
                return
            except Exception as e:
                logger.error(f"Firestore save_crisis failed: {e}. Writing to local.")
                
        self.local_db["crises"][crisis_id] = crisis_data

    async def get_crisis(self, crisis_id: str) -> Optional[Dict[str, Any]]:
        """
        Retrieve a single crisis document.
        """
        if self.is_active:
            try:
                doc = self.db.collection("crises").document(crisis_id).get()
                if doc.exists:
                    return doc.to_dict()
                return None
            except Exception as e:
                logger.error(f"Firestore get_crisis failed: {e}. Reading from local.")
                
        return self.local_db["crises"].get(crisis_id)

    async def get_all_crises(self) -> List[Dict[str, Any]]:
        """
        Retrieve all active and non-active crises.
        """
        if self.is_active:
            try:
                docs = self.db.collection("crises").stream()
                return [doc.to_dict() for doc in docs]
            except Exception as e:
                logger.error(f"Firestore get_all_crises failed: {e}. Reading from local.")
                
        return list(self.local_db["crises"].values())

    async def save_signal(self, signal_id: str, signal_data: Dict[str, Any]) -> None:
        """
        Saves a processed signal.
        """
        if self.is_active:
            try:
                self.db.collection("signals").document(signal_id).set(signal_data)
                return
            except Exception as e:
                logger.error(f"Firestore save_signal failed: {e}. Writing to local.")
                
        self.local_db["signals"][signal_id] = signal_data

    async def get_all_signals(self) -> List[Dict[str, Any]]:
        """
        Retrieve all processed signals.
        """
        if self.is_active:
            try:
                docs = self.db.collection("signals").stream()
                return [doc.to_dict() for doc in docs]
            except Exception as e:
                logger.error(f"Firestore get_all_signals failed: {e}. Reading from local.")
                
        return list(self.local_db["signals"].values())

    async def save_resources(self, resource_id: str, resource_data: Dict[str, Any]) -> None:
        """
        Saves a resource status update.
        """
        if self.is_active:
            try:
                self.db.collection("resources").document(resource_id).set(resource_data)
                return
            except Exception as e:
                logger.error(f"Firestore save_resources failed: {e}. Writing to local.")
                
        self.local_db["resources"][resource_id] = resource_data

    async def get_all_resources(self) -> List[Dict[str, Any]]:
        """
        Retrieve all current resources.
        """
        if self.is_active:
            try:
                docs = self.db.collection("resources").stream()
                return [doc.to_dict() for doc in docs]
            except Exception as e:
                logger.error(f"Firestore get_all_resources failed: {e}. Reading from local.")
                
        return list(self.local_db["resources"].values())

# Create singleton instance
firebase_service = FirebaseService()
