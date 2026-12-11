#!/usr/bin/env python3
"""order_only.py - set the file-cycle order (BLUEPRINTS only)."""
import subprocess
import sys

sys.path.insert(0, ".modes/tools")
from scope_roster_v2 import ORDER  # noqa: E402

M = "/home/user/.hermes/skills/software-development/modes-governance/scripts/modes_state.py"
p = subprocess.run([sys.executable, M, "scope", "order"] + ORDER, capture_output=True, text=True)
print((p.stdout + p.stderr).strip()[:400])
p = subprocess.run([sys.executable, M, "status", "--line"], capture_output=True, text=True)
print((p.stdout + p.stderr).strip()[:200])
