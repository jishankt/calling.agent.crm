import re
from decimal import Decimal
from app import models


def _to_dec(val) -> Decimal:
    if val is None:
        return Decimal("0.00")
    return Decimal(str(val))


def execute(filters=None, db=None):
    filters = filters or {}
    company = filters.get("company") or None
    cost_center = filters.get("cost_center") or None
    project = filters.get("project") or None
    show_zero = str(filters.get("show_zero_values", "")).lower() in ("true", "1")

    from_date = filters.get("from_date") or filters.get("period_start_date") or None
    to_date = filters.get("to_date") or filters.get("period_end_date") or None
    fy = filters.get("fiscal_year") or None
    if fy and (not from_date or not to_date):
        m = re.search(r"(\d{4})", str(fy))
        if m:
            yr = int(m.group(1))
            if "-" in str(fy):
                from_date = from_date or f"{yr}-04-01"
                to_date = to_date or f"{yr + 1}-03-31"
            else:
                from_date = from_date or f"{yr}-01-01"
                to_date = to_date or f"{yr}-12-31"

    comp_ids = None
    comp_name_map = {}
    if db is not None and hasattr(models, "Company"):
        for c in db.query(models.Company).all():
            comp_name_map[c.id] = c.company_name
        if company:
            comp_ids = [company]
            for c in db.query(models.Company).filter(
                (models.Company.company_name == company) | (models.Company.id == company)
            ).all():
                comp_ids.extend([c.id, c.company_name])
            comp_ids = list(set(comp_ids))

    q_acc = db.query(models.Account)
    if comp_ids:
        q_acc = q_acc.filter(models.Account.company.in_(comp_ids))
    accounts = q_acc.order_by(models.Account.root_type.asc(), models.Account.account_name.asc()).all()

    # Query GL Entries
    opening_map = {}
    period_map = {}
    if hasattr(models, "GLEntry") and db is not None:
        q_gl = db.query(models.GLEntry).filter(models.GLEntry.is_cancelled == 0)
        if comp_ids:
            q_gl = q_gl.filter(models.GLEntry.company.in_(comp_ids))
        if cost_center:
            q_gl = q_gl.filter(models.GLEntry.cost_center == cost_center)
        if project:
            q_gl = q_gl.filter(models.GLEntry.project == project)
        if to_date:
            q_gl = q_gl.filter(models.GLEntry.posting_date <= str(to_date))

        for gl in q_gl.all():
            acc_key = gl.account
            dr = _to_dec(gl.debit)
            cr = _to_dec(gl.credit)
            p_date = str(gl.posting_date or "")
            if from_date and p_date < str(from_date):
                prev = opening_map.get(acc_key, [Decimal("0.00"), Decimal("0.00")])
                opening_map[acc_key] = [prev[0] + dr, prev[1] + cr]
            else:
                prev = period_map.get(acc_key, [Decimal("0.00"), Decimal("0.00")])
                period_map[acc_key] = [prev[0] + dr, prev[1] + cr]

    # Build tree
    by_id = {a.id: a for a in accounts}
    children_map = {}
    roots = []
    for a in accounts:
        pid = getattr(a, "parent_account", None)
        if pid and pid in by_id:
            children_map.setdefault(pid, []).append(a)
        else:
            roots.append(a)

    def _calc_node(acc):
        op = opening_map.get(acc.account_name, [Decimal("0.00"), Decimal("0.00")])
        pe = period_map.get(acc.account_name, [Decimal("0.00"), Decimal("0.00")])
        op_dr, op_cr = op[0], op[1]
        pe_dr, pe_cr = pe[0], pe[1]
        for ch in children_map.get(acc.id, []):
            c_op_dr, c_op_cr, c_pe_dr, c_pe_cr = _calc_node(ch)
            op_dr += c_op_dr
            op_cr += c_op_cr
            pe_dr += c_pe_dr
            pe_cr += c_pe_cr
        return op_dr, op_cr, pe_dr, pe_cr

    data = []
    tot_op_dr = tot_op_cr = tot_pe_dr = tot_pe_cr = tot_cl_dr = tot_cl_cr = Decimal("0.00")

    def _walk(acc, depth=0):
        op_dr, op_cr, pe_dr, pe_cr = _calc_node(acc)
        op_net = op_dr - op_cr
        op_dr_net = op_net if op_net > 0 else Decimal("0.00")
        op_cr_net = -op_net if op_net < 0 else Decimal("0.00")

        cl_net = (op_dr - op_cr) + (pe_dr - pe_cr)
        cl_dr_net = cl_net if cl_net > 0 else Decimal("0.00")
        cl_cr_net = -cl_net if cl_net < 0 else Decimal("0.00")

        if not show_zero and all(v == Decimal("0.00") for v in (op_dr_net, op_cr_net, pe_dr, pe_cr, cl_dr_net, cl_cr_net)):
            return

        children = children_map.get(acc.id, [])
        comp_val = comp_name_map.get(getattr(acc, "company", None), getattr(acc, "company", None))
        data.append({
            "id": acc.id,
            "account": acc.account_name,
            "account_name": acc.account_name,
            "account_number": getattr(acc, "account_number", None),
            "company": comp_val,
            "root_type": getattr(acc, "root_type", None),
            "opening_debit": float(op_dr_net),
            "opening_credit": float(op_cr_net),
            "debit": float(pe_dr),
            "credit": float(pe_cr),
            "closing_debit": float(cl_dr_net),
            "closing_credit": float(cl_cr_net),
            "indent": depth,
            "is_group": bool(acc.is_group or len(children) > 0),
        })
        for ch in children:
            _walk(ch, depth + 1)

    for r in roots:
        _walk(r, 0)
        r_op_dr, r_op_cr, r_pe_dr, r_pe_cr = _calc_node(r)
        r_op_net = r_op_dr - r_op_cr
        if r_op_net > 0:
            tot_op_dr += r_op_net
        else:
            tot_op_cr += -r_op_net
        tot_pe_dr += r_pe_dr
        tot_pe_cr += r_pe_cr
        r_cl_net = (r_op_dr - r_op_cr) + (r_pe_dr - r_pe_cr)
        if r_cl_net > 0:
            tot_cl_dr += r_cl_net
        else:
            tot_cl_cr += -r_cl_net

    data.append({
        "account": "Total",
        "opening_debit": float(tot_op_dr),
        "opening_credit": float(tot_op_cr),
        "debit": float(tot_pe_dr),
        "credit": float(tot_pe_cr),
        "closing_debit": float(tot_cl_dr),
        "closing_credit": float(tot_cl_cr),
        "indent": 0,
        "is_group": False,
    })

    columns = [
        {"label": "Account", "fieldname": "account", "fieldtype": "Data", "width": 280},
        {"label": "Opening (Dr)", "fieldname": "opening_debit", "fieldtype": "Currency", "width": 140},
        {"label": "Opening (Cr)", "fieldname": "opening_credit", "fieldtype": "Currency", "width": 140},
        {"label": "Debit", "fieldname": "debit", "fieldtype": "Currency", "width": 140},
        {"label": "Credit", "fieldname": "credit", "fieldtype": "Currency", "width": 140},
        {"label": "Closing (Dr)", "fieldname": "closing_debit", "fieldtype": "Currency", "width": 140},
        {"label": "Closing (Cr)", "fieldname": "closing_credit", "fieldtype": "Currency", "width": 140},
    ]
    return columns, data
