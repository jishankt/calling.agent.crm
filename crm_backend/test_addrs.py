import sqlite3

conn = sqlite3.connect('crm.db')
c = conn.cursor()
c.execute("SELECT id, customer_name FROM customers WHERE customer_name LIKE '%google%' OR customer_name LIKE '%wipro%'")
customers = c.fetchall()
print('Customers:', customers)

for cid, cname in customers:
    c.execute('SELECT id, address_title, address_type, building_name, street, area FROM customer_addresses WHERE customer_id = ?', (cid,))
    c_addrs = c.fetchall()
    print(f'CustomerAddresses for {cname}:', c_addrs)
    
    c.execute('SELECT address_id FROM address_links WHERE link_doctype=? AND link_name=?', ('Customer', cid))
    links = c.fetchall()
    if links:
        for (aid,) in links:
            c.execute('SELECT id, address_title, address_line1, address_line2 FROM addresses WHERE id=?', (aid,))
            addrs = c.fetchall()
            print(f'Addresses table for {cname}:', addrs)

conn.close()
