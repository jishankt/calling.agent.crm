import re
from datetime import datetime
from sqlalchemy.orm import Session
from app.models import TabSeries

def make_autoname(series_format: str, db: Session) -> str:
    """
    Parses formatting structures and handles sequential counters safely.
    Example Input: "SUP-.YYYY.-.#####" -> Returns: "SUP-2026-00001"
    """
    final_key = series_format
    now = datetime.now()
    
    # 1. Substitute Time Placeholders
    if "YYYY" in final_key:
        final_key = final_key.replace(".YYYY.", now.strftime("%Y")).replace("YYYY", now.strftime("%Y"))
    if "MM" in final_key:
        final_key = final_key.replace(".MM.", now.strftime("%m")).replace("MM", now.strftime("%m"))
    if "DD" in final_key:
        final_key = final_key.replace(".DD.", now.strftime("%d")).replace("DD", now.strftime("%d"))

    # 2. Cleanup consecutive separators caused by variables (e.g. `.-.` -> `-`)
    final_key = final_key.replace(".-.", "-").replace("-.", "-").replace("..", ".")
    
    # 3. Separate Base Prefix String from Hash Length Block
    hash_match = re.search(r'(#+)', final_key)
    if not hash_match:
        hash_count = 5
        base_prefix = final_key
    else:
        hash_count = len(hash_match.group(1))
        base_prefix = final_key.replace(hash_match.group(0), "")

    # 3. Thread-Safe Row Level Update Lock Block
    counter = db.query(TabSeries).filter(TabSeries.name == base_prefix).with_for_update().first()
    
    if not counter:
        # Register new structure configuration tracking index row
        counter = TabSeries(name=base_prefix, current=1)
        db.add(counter)
    else:
        counter.current += 1
        
    db.flush() # Flush modifications safely into active transaction stream

    # 4. Zero-Pad Numerical String Sequences
    padded_number = str(counter.current).zfill(hash_count)
    
    if hash_match:
        final_key = final_key.replace(hash_match.group(0), padded_number)
    else:
        final_key = f"{final_key}{padded_number}"
        
    return final_key