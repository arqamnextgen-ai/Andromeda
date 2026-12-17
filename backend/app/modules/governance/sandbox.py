"""Isolated, AST-validated Python sandbox for controlled scientific verification snippets."""

import ast
import os
import subprocess
import sys
import tempfile
from dataclasses import dataclass
from pathlib import Path

from app.core.exceptions import ConflictError

_ALLOWED_MODULES = frozenset(
    {"math", "statistics", "decimal", "fractions", "itertools", "functools"}
)

_FORBIDDEN_CALLS = frozenset(
    {
        "open",
        "exec",
        "eval",
        "compile",
        "__import__",
        "getattr",
        "setattr",
        "delattr",
        "globals",
        "locals",
        "vars",
        "dir",
        "input",
        "breakpoint",
        "exit",
        "quit",
    }
)


@dataclass(frozen=True)
class SandboxResult:
    """Result returned by isolated sandbox execution."""

    succeeded: bool
    exit_code: int
    stdout: str
    stderr: str
    timed_out: bool


def validate_sandbox_ast(code: str) -> None:
    """Static AST policy check rejecting imports, filesystem, network, and reflection escapes."""
    if len(code) > 8000:
        raise ConflictError("Sandbox code exceeds maximum allowed length (8000 chars).")
    try:
        tree = ast.parse(code, mode="exec")
    except SyntaxError as exc:
        raise ConflictError(f"Syntax error in sandbox code: {exc.msg}") from exc

    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                root = alias.name.split(".")[0]
                if root not in _ALLOWED_MODULES:
                    raise ConflictError(
                        f"Module '{alias.name}' is not permitted in sandbox."
                    )
        elif isinstance(node, ast.ImportFrom):
            root = (node.module or "").split(".")[0]
            if root not in _ALLOWED_MODULES:
                raise ConflictError(
                    f"Module '{node.module}' is not permitted in sandbox."
                )
        elif isinstance(node, ast.Attribute):
            if node.attr.startswith("__"):
                raise ConflictError(
                    f"Dunder attribute '{node.attr}' is prohibited in sandbox."
                )
        elif isinstance(node, ast.Name):
            if node.id.startswith("__") and node.id != "__name__":
                raise ConflictError(
                    f"Dunder identifier '{node.id}' is prohibited in sandbox."
                )
        elif isinstance(node, ast.Call):
            if isinstance(node.func, ast.Name) and node.func.id in _FORBIDDEN_CALLS:
                raise ConflictError(
                    f"Builtin '{node.func.id}' is prohibited in sandbox."
                )


def execute_in_sandbox(code: str, *, timeout_seconds: float = 3.0) -> SandboxResult:
    """Validate AST and run code in an isolated Python (-I -S) subprocess with stripped env."""
    validate_sandbox_ast(code)
    bounded_timeout = min(max(timeout_seconds, 0.5), 5.0)

    # Strip all application secrets; preserve only SystemRoot on Windows for OS CSPRNG
    clean_env = {"PYTHONIOENCODING": "utf-8"}
    if sys_root := os.environ.get("SYSTEMROOT"):
        clean_env["SYSTEMROOT"] = sys_root

    with tempfile.TemporaryDirectory(prefix="andromeda_sbx_") as tmp_dir:
        script_path = Path(tmp_dir) / "task.py"
        script_path.write_text(code, encoding="utf-8")

        try:
            proc = subprocess.run(
                [sys.executable, "-I", "-S", str(script_path)],
                cwd=tmp_dir,
                env=clean_env,
                capture_output=True,
                text=True,
                timeout=bounded_timeout,
                check=False,
            )
            return SandboxResult(
                succeeded=(proc.returncode == 0),
                exit_code=proc.returncode,
                stdout=proc.stdout[:4000],
                stderr=proc.stderr[:2000],
                timed_out=False,
            )
        except subprocess.TimeoutExpired as exc:
            out = (
                exc.stdout.decode("utf-8", errors="ignore")
                if isinstance(exc.stdout, bytes)
                else (exc.stdout or "")
            )
            return SandboxResult(
                succeeded=False,
                exit_code=-1,
                stdout=out[:2000],
                stderr=f"Execution timed out after {bounded_timeout:.1f}s.",
                timed_out=True,
            )
