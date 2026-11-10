import pandas as pd
from sqlalchemy import create_engine

engine = create_engine('postgresql://postgres:1234@localhost:5432/KyleCrm')
print(pd.read_sql('SELECT * FROM "tabSeries"', engine))
