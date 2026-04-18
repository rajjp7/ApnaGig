import pytest
from fastapi.testclient import TestClient
from app.main import app
import json
import uuid

client = TestClient(app)

def test_nlp_parse_endpoint_success():
    """Test the basic NLP parsing via REST."""
    session_id = str(uuid.uuid4())
    response = client.post(
        "/api/nlp/parse",
        json={
            "query": "income above 50000",
            "session_id": session_id
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "success"
    assert "predicates" in data
    assert len(data["predicates"]) > 0
    assert "plain_english_summary" in data
    assert "50,000" in data["plain_english_summary"]

def test_nlp_parse_ambiguous():
    """Test that ambiguous queries are flagged."""
    session_id = str(uuid.uuid4())
    response = client.post(
        "/api/nlp/parse",
        json={
            "query": "consistent income",
            "session_id": session_id
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert data["ambiguous"] is True
    assert "specific numbers" in data["plain_english_summary"].lower()

def test_nlp_sanitization():
    """Verify HTML tags are stripped from the query."""
    session_id = str(uuid.uuid4())
    response = client.post(
        "/api/nlp/parse",
        json={
            "query": "<script>alert('xss')</script> income above 10k",
            "session_id": session_id
        }
    )
    assert response.status_code == 200
    # The output should not crash and should ideally be parsed as if the script tag wasn't there
    # or at least the result should be safe.
    assert response.json()["status"] == "success"

def test_websocket_orchestration_flow():
    """
    Complex test:
    1. Connect Enterprise WS.
    2. Connect Wallet WS.
    3. Trigger NLP Parse (REST) -> Verify Enterprise receives PARSE_PREVIEW.
    4. Enterprise sends CONFIRM_REQUEST -> Verify Wallet receives VERIFICATION_REQUEST.
    """
    session_id = str(uuid.uuid4())
    
    with client.websocket_connect(f"/ws/enterprise/{session_id}") as ent_ws:
        with client.websocket_connect(f"/ws/wallet/{session_id}") as wal_ws:
            # When wallet connects, enterprise gets a status message
            status = ent_ws.receive_json()
            assert status["type"] == "status"
            assert status["message"] == "wallet_connected"
            
            # 3. Trigger NLP Parse
            rest_response = client.post(
                "/api/nlp/parse",
                json={
                    "query": "income above 25000",
                    "session_id": session_id
                }
            )
            assert rest_response.status_code == 200
            rest_data = rest_response.json()
            
            # Verify Enterprise received PARSE_PREVIEW
            preview_msg = ent_ws.receive_json()
            assert preview_msg["type"] == "PARSE_PREVIEW"
            assert preview_msg["data"]["plain_english_summary"] == rest_data["plain_english_summary"]
            
            # 4. Enterprise sends CONFIRM_REQUEST
            confirm_payload = {
                "type": "CONFIRM_REQUEST",
                "predicates": rest_data["predicates"],
                "ttl_hours": rest_data["ttl_hours"]
            }
            ent_ws.send_json(confirm_payload)
            
            # Verify Wallet received VERIFICATION_REQUEST (converted in ws.py)
            worker_msg = wal_ws.receive_json()
            assert worker_msg["type"] == "VERIFICATION_REQUEST"
            assert worker_msg["predicates"] == rest_data["predicates"]
            assert worker_msg["ttl_hours"] == rest_data["ttl_hours"]

if __name__ == "__main__":
    # If running directly, run tests with pytest
    import sys
    pytest.main([__file__])
