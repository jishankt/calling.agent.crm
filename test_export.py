import sys, asyncio, io
sys.path.append(r'c:\Users\sradh\OneDrive\Desktop\CRM\crm-test\crm_backend')
from app.database import SessionLocal
db = SessionLocal()
from sqlalchemy import text
db.execute(text('SET search_path TO comp_8'))
from app.api.data_import import export_template, ExportTemplateRequest
payload = ExportTemplateRequest(document_type='Item Master', export_type='5 Records', file_type='CSV', fields=['id', 'item_name', 'item_group', 'stock_uom_id'], filters=[])
try:
 res = export_template(payload, db, {})
 async def run():
  out = io.BytesIO()
  async for chunk in res.body_iterator:
   out.write(chunk)
  print('RESULT:', out.getvalue().decode())
 asyncio.run(run())
except Exception as e:
 print('ERROR:', repr(e))

