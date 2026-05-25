"""
JWT-based authentication for ai-engine.

Validates Bearer tokens issued by Supabase Auth locally (no extra Supabase
round-trip) using the project's JWT secret (HS256).

Dev mode: if `DEV_OWNER_ID` is set AND no Authorization header is present,
the request is treated as that user. Useful for Swagger / curl during
local development. In production, leave `DEV_OWNER_ID` empty so that
unauthenticated requests are rejected.
"""
from __future__ import annotations

import logging
import os
from dataclasses import dataclass

import jwt
from fastapi import Depends, Header, HTTPException, status

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class CurrentUser:
    """The authenticated identity for a request."""
    id: str           # uuid (sub claim)
    email: str | None = None
    is_dev_fallback: bool = False


def _decode_supabase_jwt(token: str) -> dict:
    """Validate + decode a Supabase JWT using HS256 + project secret."""
    secret = os.environ.get("SUPABASE_JWT_SECRET")
    if not secret:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="SUPABASE_JWT_SECRET is not configured on the server",
        )
    try:
        return jwt.decode(
            token,
            secret,
            algorithms=["HS256"],
            # Supabase Auth tokens carry "authenticated" as the audience.
            audience="authenticated",
            options={"require": ["exp", "sub"]},
        )
    except jwt.ExpiredSignatureError:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Session expired") from None
    except jwt.InvalidTokenError as exc:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, f"Invalid token: {exc}") from exc


def get_current_user(
    authorization: str | None = Header(default=None),
) -> CurrentUser:
    """
    FastAPI dependency that resolves the current user.

    Resolution order:
        1. Authorization: Bearer <jwt> → decode + validate via HS256.
        2. No header AND DEV_OWNER_ID set → treat as that user (dev only).
        3. Otherwise → 401.
    """
    if authorization:
        scheme, _, token = authorization.partition(" ")
        if scheme.lower() != "bearer" or not token:
            raise HTTPException(
                status.HTTP_401_UNAUTHORIZED,
                "Authorization header must be 'Bearer <jwt>'",
            )
        payload = _decode_supabase_jwt(token.strip())
        return CurrentUser(
            id=payload["sub"],
            email=payload.get("email"),
            is_dev_fallback=False,
        )

    # Dev fallback
    dev_owner = os.environ.get("DEV_OWNER_ID", "").strip()
    if dev_owner:
        logger.debug("Auth fallback: using DEV_OWNER_ID for unauthenticated request")
        return CurrentUser(id=dev_owner, email=None, is_dev_fallback=True)

    raise HTTPException(
        status.HTTP_401_UNAUTHORIZED,
        "Missing Authorization header",
        headers={"WWW-Authenticate": "Bearer"},
    )


# Importable alias for FastAPI dependency injection.
CurrentUserDep = Depends(get_current_user)
