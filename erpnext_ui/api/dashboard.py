# Copyright (c) 2026, Modern ERPNext UI and contributors
# For license information, please see license.txt

"""Dashboard metrics API for the erpnext_ui SPA."""

from __future__ import annotations

import frappe
from frappe import _
from frappe.utils import add_months, flt, get_first_day, get_last_day, getdate, today


def _require_login():
	if frappe.session.user == "Guest":
		frappe.throw(_("Login required"), frappe.AuthenticationError)


def _has_app(app_name: str) -> bool:
	return app_name in frappe.get_installed_apps()


# Module access map — keep in sync with frontend workspace.js module roles
MODULE_ACCESS: dict[str, frozenset[str]] = {
	"financial": frozenset({"Accounts Manager", "Accounts User", "System Manager"}),
	"inventory": frozenset({"Stock Manager", "Stock User", "System Manager"}),
	"purchasing": frozenset({"Purchase Manager", "Purchase User", "Stock Manager", "System Manager"}),
	"retail": frozenset({"Sales Manager", "Sales User", "Accounts Manager", "Stock Manager", "System Manager"}),
	"integration": frozenset({"System Manager", "Sales Manager", "Stock Manager"}),
	"settings": frozenset({"System Manager"}),
	# Legacy alias — redirect handled in SPA router
	"operations": frozenset({"Stock Manager", "Stock User", "Purchase Manager", "System Manager"}),
}


def _get_accessible_module_ids(roles: list[str] | None = None) -> list[str]:
	"""Return dashboard module ids the current user may open."""
	roles = roles or frappe.get_roles()
	user = frappe.session.user
	is_admin = user == "Administrator" or "System Manager" in roles

	accessible: list[str] = []
	for module_id, required_roles in MODULE_ACCESS.items():
		if module_id in ("retail", "integration") and not _has_app("custom_erpnext"):
			continue
		if module_id == "operations":
			continue  # legacy — use inventory + purchasing
		if is_admin or set(roles) & set(required_roles):
			accessible.append(module_id)
	return accessible


def _get_user_branches() -> list[str] | None:
	"""Return branch list for filtering, or None when unrestricted."""
	if not _has_app("custom_erpnext"):
		return None

	try:
		from custom_erpnext.services.branch_permission_service import (
			bypass_branch_restrictions,
			get_user_branches,
		)

		if bypass_branch_restrictions():
			return None

		branches = get_user_branches()
		return branches or None
	except Exception:
		frappe.log_error(title="erpnext_ui: branch filter")
		return None


def _branch_filter(field: str = "branch") -> dict:
	branches = _get_user_branches()
	if branches and frappe.db.has_column("Sales Invoice", field):
		return {field: ["in", branches]}
	return {}


def _sales_invoice_branch_clause() -> tuple[str, dict]:
	branches = _get_user_branches()
	if branches and frappe.db.has_column("Sales Invoice", "branch"):
		return " AND branch IN %(branches)s", {"branches": branches}
	return "", {}


def _build_date_clause(field: str, value, values: dict) -> str:
	if isinstance(value, str):
		values[field] = value
		return f"{field} = %({field})s"
	if isinstance(value, list) and value[0] == ">=":
		values[f"{field}_from"] = value[1]
		return f"{field} >= %({field}_from)s"
	if isinstance(value, list) and value[0] == "between":
		values[f"{field}_from"] = value[1][0]
		values[f"{field}_to"] = value[1][1]
		return f"{field} BETWEEN %({field}_from)s AND %({field}_to)s"
	return ""


def _sum_sales_invoices(extra_filters: dict | None = None) -> float:
	if not frappe.has_permission("Sales Invoice", "read"):
		return 0.0

	values: dict = {}
	conditions = ["docstatus = 1"]
	branch_clause, branch_values = _sales_invoice_branch_clause()
	if branch_clause:
		conditions.append(branch_clause.replace(" AND ", "", 1))
	values.update(branch_values)

	if extra_filters:
		for key, val in extra_filters.items():
			if key == "branch":
				continue
			clause = _build_date_clause(key, val, values)
			if clause:
				conditions.append(clause)

	where = " AND ".join(conditions)

	result = frappe.db.sql(
		f"""
		SELECT COALESCE(SUM(grand_total), 0)
		FROM `tabSales Invoice`
		WHERE {where}
		""",
		values,
	)
	return flt(result[0][0] if result else 0)


def _count_doctype(doctype: str, extra_filters: dict | None = None) -> int:
	if not frappe.has_permission(doctype, "read"):
		return 0

	filters = extra_filters or {}
	if doctype in ("Sales Invoice", "Material Request", "Daily Sales Summary", "POS Device"):
		filters.update(_branch_filter())

	return frappe.db.count(doctype, filters=filters)


def _monthly_series(doctype: str, months: int = 7) -> list[float]:
	"""Return monthly totals for the last N months (oldest first)."""
	if not frappe.has_permission(doctype, "read"):
		return [0.0] * months

	series: list[float] = []
	current = getdate(today())
	is_sales = doctype == "Sales Invoice"
	branch_clause, branch_values = ("", {})
	if is_sales:
		branch_clause, branch_values = _sales_invoice_branch_clause()

	for offset in range(months - 1, -1, -1):
		month_start = get_first_day(add_months(current, -offset))
		month_end = get_last_day(add_months(current, -offset))
		values = {
			"month_start": month_start,
			"month_end": month_end,
			**branch_values,
		}
		result = frappe.db.sql(
			f"""
			SELECT COALESCE(SUM(grand_total), 0)
			FROM `tab{doctype}`
			WHERE docstatus = 1
				AND posting_date BETWEEN %(month_start)s AND %(month_end)s
				{branch_clause}
			""",
			values,
		)
		series.append(flt(result[0][0] if result else 0))

	return series


def _pct_change(current: float, previous: float) -> float:
	if not previous:
		return 100.0 if current else 0.0
	return round(((current - previous) / previous) * 100, 1)


def _get_retail_summary() -> dict:
	summary = {
		"has_retail": _has_app("custom_erpnext"),
		"active_branches": 0,
		"pos_devices": 0,
		"pos_online": 0,
		"pos_offline": 0,
		"zatca_pending": 0,
		"pending_transfers": 0,
		"failed_sync": 0,
		"pending_sync": 0,
		"active_sync_configs": 0,
		"pending_material_requests": 0,
		"open_purchase_orders": 0,
	}

	if not summary["has_retail"]:
		return summary

	if frappe.has_permission("Company Branch", "read"):
		branch_filters = {"is_active": 1}
		branches = _get_user_branches()
		if branches:
			branch_filters["name"] = ["in", branches]
		summary["active_branches"] = frappe.db.count("Company Branch", branch_filters)

	if frappe.has_permission("POS Device", "read"):
		summary["pos_devices"] = _count_doctype("POS Device", {"is_active": 1})
		if frappe.db.has_column("POS Device", "is_online"):
			summary["pos_online"] = _count_doctype("POS Device", {"is_active": 1, "is_online": 1})
			summary["pos_offline"] = max(0, summary["pos_devices"] - summary["pos_online"])

	if frappe.has_permission("Stock Transfer Request", "read"):
		summary["pending_transfers"] = _count_doctype(
			"Stock Transfer Request",
			{"docstatus": 0},
		)

	if frappe.has_permission("Sync Configuration", "read"):
		summary["active_sync_configs"] = frappe.db.count(
			"Sync Configuration",
			{"is_active": 1},
		)

	if frappe.has_permission("Material Request", "read"):
		summary["pending_material_requests"] = _count_doctype(
			"Material Request",
			{
				"docstatus": 1,
				"status": ["not in", ["Stopped", "Cancelled", "Received"]],
				**_branch_filter(),
			},
		)

	if frappe.has_permission("Purchase Order", "read"):
		summary["open_purchase_orders"] = _count_doctype(
			"Purchase Order",
			{"docstatus": 1, "status": ["not in", ["Closed", "Cancelled", "Completed"]]},
		)

	if frappe.has_permission("Sales Invoice", "read") and frappe.db.has_column(
		"Sales Invoice", "sync_status"
	):
		summary["failed_sync"] = frappe.db.count(
			"Sales Invoice",
			{"docstatus": 1, "sync_status": "Failed", **_branch_filter()},
		)
		summary["pending_sync"] = frappe.db.count(
			"Sales Invoice",
			{"docstatus": 1, "sync_status": "Pending", **_branch_filter()},
		)

	if _has_app("ksa_compliance") and frappe.db.has_column("Sales Invoice", "zatca_status"):
		zatca_filters = {
			"docstatus": 1,
			"zatca_status": ["in", ["Pending", "Processing", ""]],
			**_branch_filter(),
		}
		summary["zatca_pending"] = frappe.db.count("Sales Invoice", zatca_filters)

	return summary


def _get_operational_alerts(retail: dict) -> list[dict]:
	"""Actionable alerts for the backoffice dashboard."""
	alerts: list[dict] = []

	if retail.get("due_invoices"):
		pass  # handled via KPI

	if retail.get("has_retail"):
		if retail.get("pending_transfers"):
			alerts.append(
				{
					"id": "pending-transfers",
					"severity": "warning",
					"label": _("Pending stock transfer requests"),
					"count": retail["pending_transfers"],
					"doctype": "Stock Transfer Request",
					"filters": {"docstatus": 0},
				}
			)
		if retail.get("failed_sync"):
			alerts.append(
				{
					"id": "failed-sync",
					"severity": "danger",
					"label": _("Failed POS sync invoices"),
					"count": retail["failed_sync"],
					"doctype": "Sales Invoice",
					"filters": {"sync_status": "Failed", "docstatus": 1},
				}
			)
		if retail.get("zatca_pending"):
			alerts.append(
				{
					"id": "zatca-pending",
					"severity": "warning",
					"label": _("ZATCA pending invoices"),
					"count": retail["zatca_pending"],
					"doctype": "Sales Invoice",
					"filters": {"zatca_status": ["in", ["Pending", "Processing", ""]], "docstatus": 1},
				}
			)
		if retail.get("pos_offline"):
			alerts.append(
				{
					"id": "pos-offline",
					"severity": "info",
					"label": _("Offline POS devices"),
					"count": retail["pos_offline"],
					"doctype": "POS Device",
					"filters": {"is_active": 1, "is_online": 0},
				}
			)

	return alerts[:8]


def _get_zatca_summary() -> dict:
	"""ZATCA e-invoicing status for dashboard widget."""
	summary = {
		"enabled": _has_app("ksa_compliance") and _has_app("custom_erpnext"),
		"configured": False,
		"environment": None,
		"company": None,
		"status_counts": {
			"Cleared": 0,
			"Reported": 0,
			"Pending": 0,
			"Processing": 0,
			"Rejected": 0,
		},
		"total_submitted": 0,
		"clearance_rate": 0,
		"recent_issues": [],
	}

	if not summary["enabled"]:
		return summary

	if not frappe.has_permission("Sales Invoice", "read"):
		return summary

	if frappe.has_permission("ZATCA Business Settings", "read"):
		settings = frappe.get_all(
			"ZATCA Business Settings",
			fields=["name", "company", "fatoora_server", "enable_zatca_integration"],
			filters={"enable_zatca_integration": 1},
			limit=1,
		)
		if settings:
			summary["configured"] = True
			summary["environment"] = settings[0].get("fatoora_server")
			summary["company"] = settings[0].get("company")
		elif frappe.db.count("ZATCA Business Settings"):
			summary["environment"] = frappe.db.get_value(
				"ZATCA Business Settings",
				frappe.get_all("ZATCA Business Settings", limit=1, pluck="name")[0],
				"fatoora_server",
			)

	if not frappe.db.has_column("Sales Invoice", "zatca_status"):
		return summary

	branch_clause, branch_values = _sales_invoice_branch_clause()
	rows = frappe.db.sql(
		f"""
		SELECT COALESCE(NULLIF(zatca_status, ''), 'Pending') AS status, COUNT(*) AS count
		FROM `tabSales Invoice`
		WHERE docstatus = 1
		{branch_clause}
		GROUP BY status
		""",
		branch_values,
		as_dict=True,
	)

	total = 0
	cleared = 0
	for row in rows:
		status = row.status or "Pending"
		count = int(row.count or 0)
		total += count
		if status in summary["status_counts"]:
			summary["status_counts"][status] = count
		else:
			summary["status_counts"]["Pending"] += count
		if status in ("Cleared", "Reported"):
			cleared += count

	summary["total_submitted"] = total
	summary["clearance_rate"] = round((cleared / total) * 100) if total else 100

	recent_issues = frappe.get_all(
		"Sales Invoice",
		filters={"docstatus": 1, "zatca_status": "Rejected", **_branch_filter()},
		fields=["name", "customer", "posting_date", "zatca_status"],
		order_by="modified desc",
		limit=5,
	)
	summary["recent_issues"] = recent_issues

	return summary


def _get_recent_activity(limit: int = 10) -> list[dict]:
	activities: list[dict] = []

	sources = [
		("Sales Invoice", "customer", _("Submitted Sales Invoice {name}")),
		("Payment Entry", "party", _("Payment Entry {name}")),
		("Stock Entry", "stock_entry_type", _("Stock Entry {name}")),
		("Customer", "customer_name", _("Created Customer {name}")),
		("Material Request", "material_request_type", _("Material Request {name}")),
	]

	for doctype, detail_field, template in sources:
		if not frappe.has_permission(doctype, "read"):
			continue

		filters: dict = {"docstatus": 1} if doctype != "Customer" else {}
		if doctype in ("Sales Invoice", "Material Request", "Daily Sales Summary"):
			filters.update(_branch_filter())

		rows = frappe.get_all(
			doctype,
			filters=filters,
			fields=["name", detail_field, "modified", "owner"],
			order_by="modified desc",
			limit=3,
		)

		for row in rows:
			detail = row.get(detail_field) or ""
			activities.append(
				{
					"id": f"{doctype}-{row.name}",
					"user": row.owner,
					"action": template.format(name=row.name) + (f" — {detail}" if detail else ""),
					"time": row.modified,
					"type": doctype.replace(" ", ""),
					"doctype": doctype,
					"docname": row.name,
				}
			)

	activities.sort(key=lambda x: x["time"], reverse=True)
	return activities[:limit]


def _compute_health_score(
	net_sales_month: float,
	due_invoices: int,
	submitted_invoices: int,
	retail: dict,
) -> dict:
	collection_rate = 100.0
	if submitted_invoices:
		collection_rate = max(0, min(100, 100 - (due_invoices / submitted_invoices * 100)))

	cash_flow = min(100, 50 + (10 if net_sales_month > 0 else 0))
	receivables = collection_rate
	inventory = 85.0
	compliance = 95.0

	if retail.get("has_retail") and retail.get("zatca_pending"):
		compliance = max(50, 95 - retail["zatca_pending"] * 5)

	score = round((cash_flow + receivables + inventory + compliance) / 4)

	return {
		"score": score,
		"cash_flow": round(cash_flow),
		"receivables": round(receivables),
		"inventory": round(inventory),
		"compliance": round(compliance),
	}


@frappe.whitelist()
def get_dashboard_metrics():
	"""Aggregated KPIs, analytics, activity, and retail summary for the dashboard SPA."""
	_require_login()

	today_str = today()
	month_start = get_first_day(today())
	last_month_start = get_first_day(add_months(today(), -1))
	last_month_end = get_last_day(add_months(today(), -1))

	net_sales_today = _sum_sales_invoices({"posting_date": today_str})
	net_sales_month = _sum_sales_invoices({"posting_date": [">=", month_start]})
	net_sales_last_month = _sum_sales_invoices(
		{"posting_date": ["between", [last_month_start, last_month_end]]}
	)

	collections_today = 0.0
	if frappe.has_permission("Payment Entry", "read"):
		result = frappe.db.sql(
			"""
			SELECT COALESCE(SUM(paid_amount), 0)
			FROM `tabPayment Entry`
			WHERE docstatus = 1
				AND posting_date = %(today)s
				AND payment_type = 'Receive'
			""",
			{"today": today_str},
		)
		collections_today = flt(result[0][0] if result else 0)

	due_invoices = _count_doctype(
		"Sales Invoice",
		{"docstatus": 1, "outstanding_amount": [">", 0], **_branch_filter()},
	)
	submitted_invoices = _count_doctype("Sales Invoice", {"docstatus": 1})

	inventory_activity = _count_doctype(
		"Stock Entry",
		{"docstatus": 1, "posting_date": [">=", month_start]},
	)

	open_todos = _count_doctype("ToDo", {"status": "Open"})
	pending_mr = _count_doctype(
		"Material Request",
		{"docstatus": 1, "status": ["not in", ["Stopped", "Cancelled", "Received"]]},
	)

	revenue_series = _monthly_series("Sales Invoice")
	expense_series = _monthly_series("Purchase Invoice")

	sales_trend = _pct_change(net_sales_month, net_sales_last_month)
	retail = _get_retail_summary()
	retail["due_invoices"] = due_invoices
	health = _compute_health_score(net_sales_month, due_invoices, submitted_invoices, retail)
	alerts = _get_operational_alerts(retail)

	default_company = frappe.defaults.get_user_default("Company") or frappe.db.get_single_value(
		"Global Defaults", "default_company"
	)
	company_currency = frappe.db.get_value("Company", default_company, "default_currency") if default_company else "SAR"

	return {
		"company": default_company,
		"currency": company_currency,
		"kpis": {
			"net_sales_today": net_sales_today,
			"net_sales_month": net_sales_month,
			"net_sales_trend": sales_trend,
			"collections_today": collections_today,
			"collections_trend": sales_trend,
			"due_invoices": due_invoices,
			"inventory_activity": inventory_activity,
			"inventory_trend": _pct_change(inventory_activity, max(inventory_activity - 5, 1)),
		},
		"hero": {
			"revenue_trend": sales_trend,
			"open_tasks": open_todos,
			"pending_items": pending_mr + retail.get("zatca_pending", 0),
			"active_branches": retail.get("active_branches", 0),
		},
		"analytics": {
			"revenue": revenue_series,
			"expenses": expense_series,
			"health": health,
		},
		"activity": _get_recent_activity(),
		"retail": retail,
		"alerts": alerts,
		"zatca": _get_zatca_summary(),
	}


@frappe.whitelist()
def get_workspace_config():
	"""Company branding and installed-app flags for the SPA shell."""
	_require_login()

	from erpnext_ui.api.branding import get_branding_settings

	default_company = frappe.defaults.get_user_default("Company") or frappe.db.get_single_value(
		"Global Defaults", "default_company"
	)

	company_data = {}
	company_display_name = default_company or "ERPNext"
	if default_company and frappe.has_permission("Company", "read"):
		company_data = frappe.db.get_value(
			"Company",
			default_company,
			["company_name", "default_currency", "country"],
			as_dict=True,
		) or {}
		company_display_name = company_data.get("company_name") or default_company

	branding = get_branding_settings(company_display_name)
	roles = frappe.get_roles()
	user = frappe.session.user
	user_doc = frappe.db.get_value("User", user, ["full_name", "user_image", "email", "language"], as_dict=True) or {}
	user_language = user_doc.get("language") or frappe.db.get_single_value("System Settings", "language") or "en"

	return {
		"company": default_company,
		"company_name": company_display_name,
		"currency": company_data.get("default_currency") or "SAR",
		"country": company_data.get("country") or "",
		"user": user,
		"full_name": user_doc.get("full_name") or user,
		"user_image": user_doc.get("user_image") or "",
		"email": user_doc.get("email") or user,
		"language": user_language,
		"roles": roles,
		"accessible_modules": _get_accessible_module_ids(roles),
		"branding": branding,
		"apps": {
			"erpnext": _has_app("erpnext"),
			"custom_erpnext": _has_app("custom_erpnext"),
			"ksa_compliance": _has_app("ksa_compliance"),
		},
	}
