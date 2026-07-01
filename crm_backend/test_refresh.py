from sqlalchemy import create_engine, Column, Integer, String
from sqlalchemy.orm import declarative_base, sessionmaker

Base = declarative_base()

class TestModel(Base):
    __tablename__ = 'test_refresh'
    id = Column(Integer, primary_key=True)
    name = Column(String)

engine = create_engine('sqlite:///:memory:')
Base.metadata.create_all(engine)
Session = sessionmaker(bind=engine)
session = Session()

obj = TestModel(name='test')
session.add(obj)
session.flush()
session.commit()
try:
    session.refresh(obj)
    print("Refresh succeeded")
except Exception as e:
    print(f"Error: {e}")
