# Copyright (c) 2026, Modern ERPNext UI and contributors
# License: MIT. See LICENSE

import frappe

DEFAULT_APP = "erpnext_ui"
DEFAULT_ROUTE = "/dashboard"


def set_modern_ui_as_default_app(force: bool = False) -> None:
	"""Set Modern ERPNext UI as the system default landing app."""
	if DEFAULT_APP not in frappe.get_installed_apps():
		return

	current_default = frappe.db.get_single_value("System Settings", "default_app")
	if current_default == DEFAULT_APP:
		return

	if not force and current_default and current_default != "erpnext":
		return

	frappe.db.set_single_value("System Settings", "default_app", DEFAULT_APP)
	frappe.db.commit()


def after_install() -> None:
	set_modern_ui_as_default_app(force=True)


def after_migrate() -> None:
	set_modern_ui_as_default_app(force=False)
