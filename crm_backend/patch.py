import sys

with open("app/api/leads.py", "r") as f:
    content = f.read()

new_content = content.replace(
    'leads = query.order_by(models.Lead.created_at.desc()).all()',
    '''try:
        leads = query.order_by(models.Lead.created_at.desc()).all()
    except Exception as e:
        import traceback
        with open("error_log.txt", "w") as f_err:
            traceback.print_exc(file=f_err)
        raise'''
)

with open("app/api/leads.py", "w") as f:
    f.write(new_content)
