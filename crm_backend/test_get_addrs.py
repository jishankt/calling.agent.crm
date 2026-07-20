import requests
token = open('token.txt').read().strip() if open('token.txt').read().strip() else ''
res = requests.get('http://localhost:8000/api/addresses?limit=500', headers={'Authorization': f'Bearer {token}'})
for a in res.json():
    if 'Nived' in a.get('address_title', ''):
        print("Address:", a.get('address_title'), a.get('id'))
        print("Links:", a.get('links', []))
