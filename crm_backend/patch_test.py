import urllib.request, json
url = 'http://localhost:8000/api/custom-fields/1'
data = json.dumps({'doctype': 'Supplier_form_layout', 'section': 'Layout', 'label': 'Supplier Form Layout', 'fieldname': 'supplier_form_layout', 'fieldtype': 'Text', 'options': '[]'}).encode('utf-8')
req = urllib.request.Request(url, data=data, method='PUT')
req.add_header('Content-Type', 'application/json')
req.add_header('Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhZG1pbkBleGFtcGxlLmNvbSIsImV4cCI6MTc4MTA2OTcwOX0.sy_F6QcqHyRZmOPdKnMgVPdMRI_-f0b6VVQQJ1C85Ys')
try:
    urllib.request.urlopen(req)
except Exception as e:
    print(e.read())
