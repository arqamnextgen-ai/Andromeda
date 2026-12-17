"""Tests for immutable audit logs, approval gates, encryption, and production config checks."""

import pytest
from cryptography.fernet import Fernet
from httpx import AsyncClient
from pydantic import ValidationError

from app.core.config import Settings
from app.core.security import FieldCipher
from tests.conftest import register_and_login


async def test_approval_workflow_and_audit_trail(client: AsyncClient) -> None:
    admin_user, admin_token = await register_and_login(
        client,
        email="admin@andromeda.research",
        username="gov_admin",
        full_name="Governance Admin",
    )
    res_user, res_token = await register_and_login(
        client,
        email="scientist@andromeda.research",
        username="scientist_a",
        full_name="Scientist A",
    )
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    res_headers = {"Authorization": f"Bearer {res_token}"}

    # Promote scientist_a to researcher
    await client.patch(
        f"/api/v1/governance/users/{res_user['id']}/role",
        json={"role": "researcher"},
        headers=admin_headers,
    )

    # Researcher submits a knowledge promotion approval request
    create_resp = await client.post(
        "/api/v1/governance/approvals",
        json={
            "request_type": "knowledge_promotion",
            "target_resource_type": "knowledge_object",
            "target_resource_id": "ko-001",
            "payload_summary": {"reason": "Verified theorem candidate"},
        },
        headers=res_headers,
    )
    assert create_resp.status_code == 201
    approval_id = create_resp.json()["id"]
    assert create_resp.json()["status"] == "pending"

    # Researcher cannot approve requests
    denied_resolve = await client.post(
        f"/api/v1/governance/approvals/{approval_id}/resolve",
        json={"decision": "approved", "review_notes": "Self-approval attempt"},
        headers=res_headers,
    )
    assert denied_resolve.status_code == 403

    # Admin resolves approval request
    resolve_resp = await client.post(
        f"/api/v1/governance/approvals/{approval_id}/resolve",
        json={"decision": "approved", "review_notes": "Evidence verified by human PI"},
        headers=admin_headers,
    )
    assert resolve_resp.status_code == 200
    assert resolve_resp.json()["status"] == "approved"
    assert resolve_resp.json()["reviewed_by_user_id"] == admin_user["id"]

    # Re-resolving already resolved request fails with 409 Conflict
    second_resolve = await client.post(
        f"/api/v1/governance/approvals/{approval_id}/resolve",
        json={"decision": "rejected", "review_notes": "Too late"},
        headers=admin_headers,
    )
    assert second_resolve.status_code == 409

    # Audit log contains registration, role update, approval request, denial, and approval
    audit_resp = await client.get(
        "/api/v1/governance/audit-logs?limit=50", headers=admin_headers
    )
    assert audit_resp.status_code == 200
    actions = {entry["action"] for entry in audit_resp.json()}
    assert "auth.user.registered" in actions
    assert "governance.user.role_updated" in actions
    assert "governance.approval.requested" in actions
    assert "governance.permission.denied" in actions
    assert "governance.approval.approved" in actions


def test_field_cipher_round_trip() -> None:
    key = Fernet.generate_key().decode("utf-8")
    cipher = FieldCipher(key)
    secret_note = "Private StaticOS hypothesis prior to sharing."
    encrypted = cipher.encrypt(secret_note)
    assert encrypted != secret_note
    assert cipher.decrypt(encrypted) == secret_note


def test_production_settings_reject_dev_secret() -> None:
    with pytest.raises(ValidationError):
        Settings(
            app_env="production",
            jwt_secret_key="dev-only-insecure-change-before-production-32bytes",
        )
