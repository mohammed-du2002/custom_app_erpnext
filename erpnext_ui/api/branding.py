# Copyright (c) 2026, Modern ERPNext UI and contributors
# For license information, please see license.txt

"""Server-side branding persistence for the erpnext_ui dashboard."""

from __future__ import annotations

import re

import frappe
from frappe import _

HEX_COLOR = re.compile(r"^#[0-9a-fA-F]{6}$")


def _require_login():
	if frappe.session.user == "Guest":
		frappe.throw(_("Login required"), frappe.AuthenticationError)


def _require_branding_admin():
	_require_login()
	if "System Manager" not in frappe.get_roles():
		frappe.throw(_("Only System Manager can update dashboard branding"), frappe.PermissionError)


def _default_branding(company_name: str | None = None) -> dict:
	return {
		"brand_name": company_name or "ERPNext",
		"subtitle": "Enterprise Suite",
		"primary_color": "#3b82f6",
		"accent_color": "#8b5cf6",
		"logo_url": "/assets/erpnext_ui/logo.svg",
	}


def get_branding_settings(company_name: str | None = None) -> dict:
	"""Return persisted branding, falling back to company name defaults."""
	defaults = _default_branding(company_name)

	if not frappe.db.exists("DocType", "Dashboard Branding Settings"):
		return defaults

	if not frappe.has_permission("Dashboard Branding Settings", "read"):
		return defaults

	doc = frappe.get_single("Dashboard Branding Settings")
	return {
		"brand_name": doc.brand_name or defaults["brand_name"],
		"subtitle": doc.subtitle or defaults["subtitle"],
		"primary_color": doc.primary_color or defaults["primary_color"],
		"accent_color": doc.accent_color or defaults["accent_color"],
		"logo_url": doc.logo_url or defaults["logo_url"],
	}


def _validate_color(value: str, fieldlabel: str) -> str:
	value = (value or "").strip()
	if not HEX_COLOR.match(value):
		frappe.throw(_("{0} must be a valid hex color (e.g. #3b82f6)").format(fieldlabel))
	return value


@frappe.whitelist()
def get_branding():
	"""Public read endpoint for dashboard branding."""
	_require_login()
	company_name = frappe.defaults.get_user_default("Company") or frappe.db.get_single_value(
		"Global Defaults", "default_company"
	)
	if company_name:
		company_name = frappe.db.get_value("Company", company_name, "company_name") or company_name
	return get_branding_settings(company_name)


@frappe.whitelist()
def save_branding(brand_name=None, subtitle=None, primary_color=None, accent_color=None, logo_url=None):
	"""Persist branding — System Manager only."""
	_require_branding_admin()

	doc = frappe.get_single("Dashboard Branding Settings")
	doc.brand_name = (brand_name or doc.brand_name or "ERPNext").strip()
	doc.subtitle = (subtitle or doc.subtitle or "").strip()

	if primary_color:
		doc.primary_color = _validate_color(primary_color, _("Primary Color"))
	if accent_color:
		doc.accent_color = _validate_color(accent_color, _("Accent Color"))
	if logo_url is not None:
		doc.logo_url = (logo_url or "").strip()

	doc.save(ignore_permissions=True)
	frappe.db.commit()

	return get_branding_settings(doc.brand_name)
