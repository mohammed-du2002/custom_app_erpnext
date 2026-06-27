# Copyright (c) 2026, Modern ERPNext UI and contributors
# For license information, please see license.txt

"""Build hooks for erpnext_ui — compiles the Vue frontend during bench build."""

from __future__ import annotations

import os
import shutil
import subprocess

import frappe


def after_build():
	"""Compile the Vue SPA when `bench build --app erpnext_ui` runs."""
	if frappe.conf.get("skip_erpnext_ui_build"):
		frappe.logger("erpnext_ui").info("Skipping Vue build (skip_erpnext_ui_build set)")
		return

	if not shutil.which("npm"):
		frappe.logger("erpnext_ui").warning(
			"npm not found — skipping erpnext_ui frontend build. "
			"Run `cd apps/erpnext_ui/frontend && npm install && npm run build` manually."
		)
		return

	app_path = frappe.get_app_path("erpnext_ui")
	frontend_path = os.path.join(os.path.dirname(app_path), "frontend")
	package_json = os.path.join(frontend_path, "package.json")

	if not os.path.exists(package_json):
		frappe.logger("erpnext_ui").warning("frontend/package.json not found — skipping Vue build")
		return

	node_modules = os.path.join(frontend_path, "node_modules")
	if not os.path.isdir(node_modules):
		frappe.logger("erpnext_ui").info("Installing npm dependencies for erpnext_ui frontend…")
		subprocess.check_call(["npm", "ci"], cwd=frontend_path)

	frappe.logger("erpnext_ui").info("Building erpnext_ui Vue frontend…")
	subprocess.check_call(["npm", "run", "build"], cwd=frontend_path)
	frappe.logger("erpnext_ui").info("erpnext_ui Vue frontend built successfully")
