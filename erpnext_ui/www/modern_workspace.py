# -*- coding: utf-8 -*-
import json
import os

import frappe


def get_context(context):
	if frappe.session.user == "Guest":
		frappe.local.flags.redirect_to = "/login"
		raise frappe.Redirect

	app_path = frappe.get_app_path("erpnext_ui")
	index_html_path = os.path.join(app_path, "public", "frontend", "index.html")

	user = frappe.session.user
	roles = frappe.get_roles()
	user_doc = frappe.db.get_value("User", user, ["full_name", "user_image", "email"], as_dict=True) or {}
	session_payload = {
		"user": user,
		"roles": roles,
		"full_name": user_doc.get("full_name") or user,
		"user_image": user_doc.get("user_image") or "",
		"email": user_doc.get("email") or user,
	}

	if os.path.exists(index_html_path):
		with open(index_html_path, "r") as f:
			content = f.read()

		csrf_token = frappe.sessions.get_csrf_token()
		session_json = json.dumps(session_payload)
		injection = f"""
        <script>
            window.csrf_token = "{csrf_token}";
            window.frappe = window.frappe || {{}};
            window.frappe.csrf_token = "{csrf_token}";
            window.frappe.session = {session_json};
        </script>
        """
		if "</head>" in content:
			content = content.replace("</head>", f"{injection}</head>")
		else:
			content = injection + content

		context.html_content = content
	else:
		csrf_token = frappe.sessions.get_csrf_token()
		context.html_content = """
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Modern ERPNext Dashboard</title>
            <script>
                window.csrf_token = "{csrf_token}";
                window.frappe = window.frappe || {{}};
                window.frappe.csrf_token = "{csrf_token}";
            </script>
        </head>
        <body class="bg-slate-900 text-slate-100 flex items-center justify-center min-h-screen">
            <div class="text-center space-y-4">
                <div class="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <h3 class="text-lg font-semibold">Running in Production Mode. Serving built static assets...</h3>
                <p class="text-sm text-slate-400">Please wait while assets build, or start the dev server.</p>
            </div>
        </body>
        </html>
        """.format(csrf_token=csrf_token)

	return context
