"""Safe AST-parsed Z3 Symbolic Reasoning Engine (no eval/exec)."""

import ast
from typing import Any

from app.core.exceptions import ConflictError
from app.modules.metaphor.models import SymbolicStatus
from app.modules.metaphor.schemas import SymbolicCheckResult, SymbolicConstraintRequest

try:
    import z3  # type: ignore[import-untyped]

    Z3_AVAILABLE = True
except ImportError:  # pragma: no cover - exercised only when z3 is absent
    z3 = None
    Z3_AVAILABLE = False


def _ast_to_z3(node: ast.AST, env: dict[str, Any]) -> Any:
    """Safely translate a restricted Python AST expression into a Z3 expression."""
    if isinstance(node, ast.Expression):
        return _ast_to_z3(node.body, env)

    if isinstance(node, ast.Constant):
        if isinstance(node.value, (bool, int, float)):
            return node.value
        raise ConflictError(f"Unsupported constant type in constraint: {type(node.value).__name__}")

    if isinstance(node, ast.Name):
        if node.id in env:
            return env[node.id]
        raise ConflictError(f"Undeclared symbolic variable '{node.id}'.")

    if isinstance(node, ast.UnaryOp):
        operand = _ast_to_z3(node.operand, env)
        if isinstance(node.op, ast.USub):
            return -operand
        if isinstance(node.op, ast.UAdd):
            return +operand
        if isinstance(node.op, ast.Not):
            return z3.Not(operand)
        raise ConflictError("Unsupported unary operator in symbolic constraint.")

    if isinstance(node, ast.BinOp):
        left = _ast_to_z3(node.left, env)
        right = _ast_to_z3(node.right, env)
        if isinstance(node.op, ast.Add):
            return left + right
        if isinstance(node.op, ast.Sub):
            return left - right
        if isinstance(node.op, ast.Mult):
            return left * right
        if isinstance(node.op, ast.Div):
            return left / right
        if isinstance(node.op, ast.Pow):
            return left**right
        raise ConflictError("Unsupported binary operator in symbolic constraint.")

    if isinstance(node, ast.BoolOp):
        values = [_ast_to_z3(v, env) for v in node.values]
        if isinstance(node.op, ast.And):
            return z3.And(*values)
        if isinstance(node.op, ast.Or):
            return z3.Or(*values)
        raise ConflictError("Unsupported boolean operator in symbolic constraint.")

    if isinstance(node, ast.Compare):
        left = _ast_to_z3(node.left, env)
        clauses = []
        for op, comparator in zip(node.ops, node.comparators):
            right = _ast_to_z3(comparator, env)
            if isinstance(op, ast.Eq):
                clauses.append(left == right)
            elif isinstance(op, ast.NotEq):
                clauses.append(left != right)
            elif isinstance(op, ast.Lt):
                clauses.append(left < right)
            elif isinstance(op, ast.LtE):
                clauses.append(left <= right)
            elif isinstance(op, ast.Gt):
                clauses.append(left > right)
            elif isinstance(op, ast.GtE):
                clauses.append(left >= right)
            else:
                raise ConflictError("Unsupported comparison operator.")
            left = right
        return clauses[0] if len(clauses) == 1 else z3.And(*clauses)

    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
        if node.func.id == "Implies" and len(node.args) == 2 and not node.keywords:
            return z3.Implies(
                _ast_to_z3(node.args[0], env),
                _ast_to_z3(node.args[1], env),
            )
        raise ConflictError(f"Function '{node.func.id}' is not permitted in symbolic constraints.")

    raise ConflictError(f"Unsupported syntax '{type(node).__name__}' in symbolic constraint.")


def _parse_expr(expr_text: str, env: dict[str, Any]) -> Any:
    try:
        parsed = ast.parse(expr_text.strip(), mode="eval")
    except SyntaxError as exc:
        raise ConflictError(f"Invalid constraint syntax '{expr_text}': {exc.msg}") from exc
    return _ast_to_z3(parsed, env)


def evaluate_symbolic_constraints(req: SymbolicConstraintRequest) -> SymbolicCheckResult:
    """Evaluate mathematical/logical constraints and optional conjecture with Z3."""
    if not Z3_AVAILABLE:
        return SymbolicCheckResult(
            engine="z3-unavailable",
            status=SymbolicStatus.UNAVAILABLE,
            checked_constraints=req.constraints,
            notes="z3-solver package is not installed in the runtime environment.",
        )

    env: dict[str, Any] = {}
    for var in req.variables:
        if var.var_type == "int":
            env[var.name] = z3.Int(var.name)
        elif var.var_type == "bool":
            env[var.name] = z3.Bool(var.name)
        else:
            env[var.name] = z3.Real(var.name)

    solver = z3.Solver()
    solver.set("timeout", 3000)

    for expr in req.constraints:
        solver.add(_parse_expr(expr, env))

    base_check = solver.check()
    if base_check == z3.unsat:
        return SymbolicCheckResult(
            engine=f"z3-{z3.get_version_string()}",
            status=SymbolicStatus.UNSAT,
            checked_constraints=req.constraints,
            conjecture_proved=None,
            notes="Base constraints are mutually unsatisfiable (UNSAT).",
        )
    if base_check == z3.unknown:
        return SymbolicCheckResult(
            engine=f"z3-{z3.get_version_string()}",
            status=SymbolicStatus.UNKNOWN,
            checked_constraints=req.constraints,
            notes="Z3 returned unknown within solver timeout.",
        )

    witness = {name: str(solver.model().eval(sym, model_completion=True)) for name, sym in env.items()}

    if req.negate_conjecture:
        solver.push()
        solver.add(z3.Not(_parse_expr(req.negate_conjecture, env)))
        conj_check = solver.check()
        if conj_check == z3.unsat:
            solver.pop()
            return SymbolicCheckResult(
                engine=f"z3-{z3.get_version_string()}",
                status=SymbolicStatus.UNSAT,
                model_witness=witness,
                checked_constraints=req.constraints,
                conjecture_proved=True,
                notes=f"Conjecture '{req.negate_conjecture}' proved valid under axioms (negation UNSAT).",
            )
        if conj_check == z3.sat:
            counterexample = {
                name: str(solver.model().eval(sym, model_completion=True))
                for name, sym in env.items()
            }
            solver.pop()
            return SymbolicCheckResult(
                engine=f"z3-{z3.get_version_string()}",
                status=SymbolicStatus.SAT,
                model_witness=counterexample,
                checked_constraints=req.constraints,
                conjecture_proved=False,
                notes=f"Counterexample found refuting conjecture '{req.negate_conjecture}'.",
            )
        solver.pop()
        return SymbolicCheckResult(
            engine=f"z3-{z3.get_version_string()}",
            status=SymbolicStatus.UNKNOWN,
            model_witness=witness,
            checked_constraints=req.constraints,
            conjecture_proved=None,
            notes="Conjecture verification returned unknown.",
        )

    return SymbolicCheckResult(
        engine=f"z3-{z3.get_version_string()}",
        status=SymbolicStatus.SAT,
        model_witness=witness,
        checked_constraints=req.constraints,
        notes="Constraints are satisfiable (SAT) with concrete model witness.",
    )
