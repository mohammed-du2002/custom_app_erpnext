import frappe

from erpnext_ui.install import set_modern_ui_as_default_app


def execute() -> None:
	set_modern_ui_as_default_app(force=False)
