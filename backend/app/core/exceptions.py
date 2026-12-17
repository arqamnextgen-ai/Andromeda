"""Domain and governance exceptions mapped cleanly to HTTP responses."""

from fastapi import HTTPException, status


class AuthenticationError(HTTPException):
    """Raised when credentials or JWT tokens fail verification."""

    def __init__(self, detail: str = "Could not validate credentials.") -> None:
        super().__init__(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=detail,
            headers={"WWW-Authenticate": "Bearer"},
        )


class PermissionDeniedError(HTTPException):
    """Raised when an actor lacks required RBAC permissions."""

    def __init__(self, detail: str = "Insufficient governance permissions.") -> None:
        super().__init__(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=detail,
        )


class GovernanceShutdownError(HTTPException):
    """Raised when emergency shutdown blocks subsystem or mutating operations."""

    def __init__(self, reason: str | None = None) -> None:
        super().__init__(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={
                "code": "EMERGENCY_SHUTDOWN_ACTIVE",
                "message": "System is in human-enforced Emergency Shutdown mode.",
                "reason": reason or "No reason specified.",
            },
        )


class ResourceNotFoundError(HTTPException):
    """Raised when a requested record does not exist."""

    def __init__(self, detail: str = "Requested resource not found.") -> None:
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=detail,
        )


class ConflictError(HTTPException):
    """Raised on duplicate identifiers or invalid state transitions."""

    def __init__(self, detail: str) -> None:
        super().__init__(
            status_code=status.HTTP_409_CONFLICT,
            detail=detail,
        )
