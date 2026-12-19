import os
import pandas as pd
from typing import List
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, BackgroundTasks
from sqlalchemy.orm import Session
from sqlalchemy import text
import re

from fastapi.responses import StreamingResponse
import io

from app.database import get_db, SessionLocal
from app.auth import get_current_user
from app.permissions import check_doc_permission
from app.models import DataImportDB
from app.schemas import DataImportCreate, DataImportUpdate, DataImportResponse, ProcessDataImport, ExportTemplateRequest

router = APIRouter(prefix="/api/data-imports", tags=["Data Imports"])

UPLOAD_DIR = "data/imports"
os.makedirs(UPLOAD_DIR, exist_ok=True)

def _get_table_name_from_doctype(doctype_name: str) -> str:
    if not doctype_name:
        return ""
    base = doctype_name.lower().replace(" ", "_")
    if not base.endswith("s"):
        if base.endswith("y"):
            return base[:-1] + "ies"
        return base + "s"
    return base

@router.post("", response_model=DataImportResponse)
def create_data_import(data: DataImportCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "DataImport", "create")
    if data.document_type:
        check_doc_permission(db, current_user, data.document_type, "create")
    company_id = current_user.get("company_id")
    data_dict = data.model_dump(exclude={"field_mapping", "excel_headers"})
    new_import = DataImportDB(**data_dict, company_id=company_id)
    db.add(new_import)
    db.commit()
    db.refresh(new_import)
    return new_import

@router.get("", response_model=List[DataImportResponse])
def get_data_imports(db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "DataImport", "read")
    company_id = current_user.get("company_id")
    imports = db.query(DataImportDB).filter(DataImportDB.company_id == company_id).order_by(DataImportDB.created_at.desc()).all()
    return imports

@router.get("/{id}", response_model=DataImportResponse)
def get_data_import(id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    company_id = current_user.get("company_id")
    data_import = db.query(DataImportDB).filter(DataImportDB.id == id, DataImportDB.company_id == company_id).first()
    if not data_import:
        raise HTTPException(status_code=404, detail="Data Import not found")
    check_doc_permission(db, current_user, "DataImport", "read", record=data_import)
    return data_import

@router.put("/{id}", response_model=DataImportResponse)
def update_data_import(id: int, data: DataImportUpdate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    company_id = current_user.get("company_id")
    data_import = db.query(DataImportDB).filter(DataImportDB.id == id, DataImportDB.company_id == company_id).first()
    if not data_import:
        raise HTTPException(status_code=404, detail="Data Import not found")
    check_doc_permission(db, current_user, "DataImport", "write", record=data_import)
    
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(data_import, key, value)
        
    db.commit()
    db.refresh(data_import)
    return data_import

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_data_import(id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    company_id = current_user.get("company_id")
    data_import = db.query(DataImportDB).filter(DataImportDB.id == id, DataImportDB.company_id == company_id).first()
    if not data_import:
        raise HTTPException(status_code=404, detail="Data Import not found")
    check_doc_permission(db, current_user, "DataImport", "delete", record=data_import)
        
    db.delete(data_import)
    db.commit()
    return None

@router.post("/{id}/upload")
async def upload_import_file(id: int, file: UploadFile = File(...), db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    company_id = current_user.get("company_id")
    data_import = db.query(DataImportDB).filter(DataImportDB.id == id, DataImportDB.company_id == company_id).first()
    if not data_import:
        raise HTTPException(status_code=404, detail="Data Import not found")
    check_doc_permission(db, current_user, "DataImport", "write", record=data_import)

    original_name = file.filename
    file_ext = os.path.splitext(file.filename)[1]
    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
    safe_filename = f"{id}_{timestamp}{file_ext}"
    file_path = os.path.join(UPLOAD_DIR, safe_filename)

    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)

    data_import.file_path = file_path
    data_import.original_filename = original_name

    try:
        if file_ext.lower() in ['.xlsx', '.xls']:
            df = pd.read_excel(file_path, nrows=0)
        else:
            df = pd.read_csv(file_path, nrows=0)

        excel_headers = list(df.columns)

        data_import.status = "Mapping Pending"
        data_import.excel_headers = excel_headers
        db.commit()
        db.refresh(data_import)

        return {
            "data_import": DataImportResponse.model_validate(data_import).model_dump(),
            "excel_headers": excel_headers
        }
    except Exception as e:
        data_import.status = "Failed"
        db.commit()
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/{id}/process", response_model=DataImportResponse)
def process_import_file(id: int, payload: ProcessDataImport, background_tasks: BackgroundTasks, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    company_id = current_user.get("company_id")
    data_import = db.query(DataImportDB).filter(DataImportDB.id == id, DataImportDB.company_id == company_id).first()
    if not data_import:
        raise HTTPException(status_code=404, detail="Data Import not found")
    check_doc_permission(db, current_user, "DataImport", "write", record=data_import)
    if data_import.document_type:
        check_doc_permission(db, current_user, data_import.document_type, "create")
        
    if not data_import.file_path:
        raise HTTPException(status_code=400, detail="No file attached to this import")
        
    data_import.field_mapping = payload.field_mapping
    data_import.status = "In Progress"
    db.commit()
    db.refresh(data_import)
    
    schema_name = getattr(db, "active_schema", "public")
    background_tasks.add_task(_run_import_task, id, payload.field_mapping, company_id, schema_name)
    
    return data_import

def _coerce_value_for_column(value, col_type_obj):
    """Coerce a raw CSV/Excel cell value to match the target SQLAlchemy/DB column type."""
    if value is None:
        return None

    import json
    from datetime import date

    type_name = str(col_type_obj).lower()

    if 'bool' in type_name:
        if isinstance(value, bool):
            return value
        s = str(value).strip().lower()
        if s in ('1', 'true', 'yes', 'y', 't'):
            return True
        if s in ('0', 'false', 'no', 'n', 'f'):
            return False
        return value

    if 'json' in type_name:
        if isinstance(value, (dict, list)):
            return value
        if isinstance(value, str):
            s = value.strip()
            if s:
                try:
                    return json.loads(s)
                except Exception:
                    return value
        return value

    if 'int' in type_name and 'interval' not in type_name:
        if isinstance(value, int) and not isinstance(value, bool):
            return value
        try:
            return int(float(str(value).strip()))
        except Exception:
            return value

    if any(t in type_name for t in ('float', 'double', 'numeric', 'decimal', 'real')):
        if isinstance(value, (int, float)) and not isinstance(value, bool):
            return float(value)
        try:
            return float(str(value).strip())
        except Exception:
            return value

    if 'datetime' in type_name or 'timestamp' in type_name:
        if isinstance(value, datetime):
            return value
        s = str(value).strip()
        if s:
            try:
                return datetime.fromisoformat(s)
            except Exception:
                try:
                    return pd.to_datetime(s).to_pydatetime()
                except Exception:
                    return value
        return value

    if type_name == 'date' or type_name.startswith('date('):
        if isinstance(value, date) and not isinstance(value, datetime):
            return value
        if isinstance(value, datetime):
            return value.date()
        s = str(value).strip()
        if s:
            try:
                return datetime.fromisoformat(s).date()
            except Exception:
                try:
                    return pd.to_datetime(s).date()
                except Exception:
                    return value
        return value

    if any(t in type_name for t in ('char', 'text', 'string', 'uuid')):
        if isinstance(value, float) and value.is_integer():
            return str(int(value))
        return str(value)

    return value


def _run_import_task(import_id: int, payload_mapping: dict, company_id: str, schema_name: str):
    db = SessionLocal()
    try:
        if schema_name:
            db.active_schema = schema_name
            db.execute(text(f"SET search_path TO {schema_name}, public"))
        else:
            db.active_schema = "public"
            db.execute(text("SET search_path TO public"))
            
        data_import = db.query(DataImportDB).filter(DataImportDB.id == import_id, DataImportDB.company_id == company_id).first()
        if not data_import or not data_import.file_path:
            return
            
        file_ext = os.path.splitext(data_import.file_path)[1]
        start_time = datetime.now()
        
        if file_ext.lower() in ['.xlsx', '.xls']:
            df = pd.read_excel(data_import.file_path, dtype=str)
        else:
            df = pd.read_csv(data_import.file_path, dtype=str)
            
        df = df.dropna(how='all', axis=0).dropna(how='all', axis=1)
        
        target_table = _get_table_name_from_doctype(data_import.document_type)
        records_processed = 0
        records_skipped_duplicate = 0
        records_failed = 0
        first_error_msg = None
        field_mapping = payload_mapping

        import logging
        from sqlalchemy import inspect
        from app import models
        logger = logging.getLogger(__name__)
        
        # Resolve model class for ORM insertions
        model_class = None
        for name, obj in models.__dict__.items():
            if isinstance(obj, type) and issubclass(obj, models.Base) and obj != models.Base:
                clean_doctype = data_import.document_type.lower().replace(" ", "")
                clean_model = name.lower()
                if clean_model.endswith("db"):
                    clean_model = clean_model[:-2]
                if clean_model == clean_doctype or name.lower() == clean_doctype:
                    model_class = obj
                    break

        if model_class and hasattr(model_class, '__tablename__'):
            target_table = model_class.__tablename__

        engine = db.get_bind()
        inspector = inspect(engine)
        schema_name = getattr(db, "active_schema", "public")
        col_types = {}
        try:
            inspected_cols = inspector.get_columns(target_table, schema=schema_name)
            valid_columns = [col['name'] for col in inspected_cols]
            col_types = {col['name']: col['type'] for col in inspected_cols}
        except Exception:
            valid_columns = None # Fallback if inspection fails

        if not col_types and model_class:
            from sqlalchemy.inspection import inspect as sa_inspect_cols
            col_types = {col.name: col.type for col in sa_inspect_cols(model_class).columns}

        json_columns = {k for k, t in col_types.items() if 'json' in str(t).lower()}
            
        # Identify Foreign Keys for dynamic resolution
        fk_metadata = {}
        if model_class:
            from sqlalchemy.inspection import inspect as sa_inspect
            from sqlalchemy import Table, MetaData
            metadata = MetaData()
            mapper = sa_inspect(model_class)
            for col in mapper.columns:
                if col.foreign_keys:
                    fk = list(col.foreign_keys)[0]
                    fk_table = fk.column.table.name
                    try:
                        t = Table(fk_table, metadata, autoload_with=engine, schema=schema_name)
                        name_col = None
                        possible_names = ['name', 'title', fk_table[:-1] + '_name', fk_table + '_name', 'item_group_name', 'customer_group_name']
                        for pc in possible_names:
                            if pc in t.c:
                                name_col = pc
                                break
                        if name_col is None:
                            for c in t.c:
                                if str(c.type).startswith('VARCHAR') and c.name != 'id':
                                    name_col = c.name
                                    break
                        if name_col:
                            fk_metadata[col.name] = {'table': fk_table, 'name_col': name_col, 'has_company': 'company_id' in t.c}
                    except Exception:
                        pass
        
        for _, row in df.iterrows():
            # Convert numpy types to native Python types to avoid SQLAlchemy adaptation errors
            row_dict = {k: (v.item() if hasattr(v, 'item') else v) for k, v in row.dropna().to_dict().items()}
            if not row_dict:
                continue
                
            mapped_row = {}
            for excel_col, target_field in field_mapping.items():
                if excel_col in row_dict and target_field and target_field != "-- Ignore Column --":
                    mapped_row[target_field] = row_dict[excel_col]
            
            if not mapped_row:
                continue

            # Resolve Foreign Keys
            for col_name, value in list(mapped_row.items()):
                if value and col_name in fk_metadata:
                    fk_info = fk_metadata[col_name]
                    import uuid
                    try:
                        uuid.UUID(str(value))
                        is_uuid = True
                    except ValueError:
                        is_uuid = False
                        
                    if not is_uuid:
                        try:
                            with db.begin_nested():
                                query = f'SELECT id FROM "{fk_info["table"]}" WHERE "{fk_info["name_col"]}" = :val'
                                params = {'val': value}
                                if fk_info['has_company']:
                                    query += ' AND company_id = :cid'
                                    params['cid'] = company_id
                                query += ' LIMIT 1'
                                
                                resolved_id = db.execute(text(query), params).scalar()
                                if resolved_id:
                                    mapped_row[col_name] = resolved_id
                        except Exception:
                            pass
            
            try:
                with db.begin_nested():
                    if valid_columns:
                        if 'company_id' not in mapped_row and 'company_id' in valid_columns:
                            mapped_row['company_id'] = company_id
                
                        if 'id' not in mapped_row and 'id' in valid_columns:
                            # Auto-generate UUID for string ID columns if missing
                            id_col_type = col_types.get('id')
                            if id_col_type and ('varchar' in str(id_col_type).lower() or 'string' in str(id_col_type).lower()):
                                import uuid
                                mapped_row['id'] = str(uuid.uuid4())
                
                        if target_table == 'customers' and 'customer_code' not in mapped_row and 'customer_code' in valid_columns:
                            from app.api.customer import generate_customer_code
                            mapped_row['customer_code'] = generate_customer_code(db)
                
                        if 'current_date' not in mapped_row and 'current_date' in valid_columns:
                            mapped_row['current_date'] = datetime.now().date()
                
                        # Filter out columns that don't exist in the table
                        mapped_row = {k: v for k, v in mapped_row.items() if k in valid_columns}
                    else:
                        if 'company_id' not in mapped_row:
                            if model_class and hasattr(model_class, 'company_id'):
                                mapped_row['company_id'] = company_id
                            elif not model_class:
                                mapped_row['company_id'] = company_id

                    # Coerce mapped values to match target DB/SQLAlchemy column types
                    if col_types:
                        for k, v in list(mapped_row.items()):
                            if k in col_types:
                                mapped_row[k] = _coerce_value_for_column(v, col_types[k])
                
                    columns = ", ".join([f'"{k}"' for k in mapped_row.keys()])
                    placeholders = ", ".join([f":{k}" for k in mapped_row.keys()])
            
                    if data_import.import_type.lower() == "insert new records" or "insert" in data_import.import_type.lower():
                        # --- Duplicate row check: skip if matching record already exists ---
                        # Exclude JSON/JSONB columns because PostgreSQL does not support '=' on json
                        skip_cols = {'id', 'company_id', 'customer_code', 'current_date', 'created_at', 'updated_at'} | json_columns
                        check_fields = {k: v for k, v in mapped_row.items() if k not in skip_cols and v is not None}
                        if check_fields and valid_columns:
                            existing_row = None
                            try:
                                with db.begin_nested():
                                    if model_class:
                                        filter_kwargs = dict(check_fields)
                                        if hasattr(model_class, 'company_id') and 'company_id' in valid_columns:
                                            filter_kwargs['company_id'] = company_id
                                        existing_row = db.query(model_class).filter_by(**filter_kwargs).first()
                                    else:
                                        where_parts = " AND ".join([f'"{k}" = :{k}' for k in check_fields.keys()])
                                        check_params = dict(check_fields)
                                        if 'company_id' in valid_columns:
                                            where_parts += " AND company_id = :_cid"
                                            check_params['_cid'] = company_id
                                        existing_row = db.execute(
                                            text(f'SELECT 1 FROM "{target_table}" WHERE {where_parts} LIMIT 1'),
                                            check_params
                                        ).fetchone()
                            except Exception as dup_check_err:
                                logger.warning(f"Duplicate check skipped for {target_table}: {dup_check_err}")
                                
                            if existing_row:
                                records_skipped_duplicate += 1
                                continue  # already exists — skip this row silently

                        if model_class:
                            new_record = model_class(**mapped_row)
                            db.add(new_record)
                            db.flush()
                        else:
                            query = text(f'INSERT INTO "{target_table}" ({columns}) VALUES ({placeholders})')
                            db.execute(query, mapped_row)
                    else:
                        identifier = None
                        id_val = None
                        if 'id' in mapped_row:
                            identifier = 'id'
                            id_val = mapped_row['id']
                            
                            # If id_val is a string (e.g., 'SAL-2026-00007-1') and not an int or UUID, it was exported as series/name
                            try:
                                import uuid
                                uuid.UUID(str(id_val))
                            except ValueError:
                                try:
                                    int(id_val)
                                except ValueError:
                                    # It's a readable string series/name!
                                    if valid_columns:
                                        if 'series' in valid_columns:
                                            identifier = 'series'
                                        elif 'name' in valid_columns:
                                            identifier = 'name'
                        elif 'name' in mapped_row:
                            identifier = 'name'
                            id_val = mapped_row['name']
                
                        if identifier:
                            if model_class:
                                filter_kwargs = {identifier: id_val}
                                if hasattr(model_class, 'company_id') and 'company_id' in mapped_row:
                                    filter_kwargs['company_id'] = mapped_row['company_id']
                                updates = {k: v for k, v in mapped_row.items() if k != identifier}
                                db.query(model_class).filter_by(**filter_kwargs).update(updates)
                                db.flush()
                            else:
                                updates = ", ".join([f'"{k}" = :{k}' for k in mapped_row.keys() if k != identifier])
                                query = text(f'UPDATE "{target_table}" SET {updates} WHERE "{identifier}" = :match_id AND company_id = :company_id')
                                mapped_row['match_id'] = id_val
                                db.execute(query, mapped_row)
                        else:
                            raise Exception("No ID or Name column found for Update mode.")
                    
                    records_processed += 1
            except Exception as e:
                print(f"Row failed: {e}")
                if first_error_msg is None:
                    first_error_msg = str(e)
                records_failed += 1
            
        elapsed = str(round((datetime.now() - start_time).total_seconds(), 2)) + "s"
        
        # Simplify error message if present
        simple_err = ""
        if first_error_msg:
            import re
            if "ForeignKeyViolation" in first_error_msg:
                match = re.search(r'Key \(([^)]+)\)=', first_error_msg)
                field = f" '{match.group(1)}'" if match else ""
                simple_err = f"A related record{field} is missing."
            elif "UniqueViolation" in first_error_msg:
                match = re.search(r'Key \(([^)]+)\)=', first_error_msg)
                field = f" '{match.group(1)}'" if match else ""
                simple_err = f"Duplicate record found for{field}."
            elif "NotNullViolation" in first_error_msg:
                match = re.search(r'column "([^"]+)"', first_error_msg)
                field = f" '{match.group(1)}'" if match else ""
                simple_err = f"Required field{field} is missing."
            else:
                simple_err = "Data validation error."

        messages = []
        if records_skipped_duplicate > 0:
            messages.append(f"{records_skipped_duplicate} skipped")
        if records_failed > 0:
            messages.append(f"{records_failed} failed")
            
        if messages:
            elapsed += f" ({', '.join(messages)})"
            if simple_err:
                elapsed += f" [{simple_err}]"
            
        if records_failed > 0 or records_skipped_duplicate > 0:
            if records_processed == 0:
                data_import.status = "Failed"
            else:
                data_import.status = "Partial Success"
        else:
            data_import.status = "Success"
            
        data_import.time_taken = elapsed
        db.commit()
        db.refresh(data_import)
    except Exception as e:
        db.rollback()
        # Refetch after rollback
        data_import = db.query(DataImportDB).filter(DataImportDB.id == import_id).first()
        if data_import:
            data_import.status = "Failed"
            data_import.time_taken = str(e)
            db.commit()
    finally:
        db.close()
@router.post("/count-records")
def count_records(payload: ExportTemplateRequest, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "DataImport", "read")
    if payload.document_type:
        check_doc_permission(db, current_user, payload.document_type, "read")
    target_table = _get_table_name_from_doctype(payload.document_type)
    
    from app import models
    model_class = None
    for name, obj in models.__dict__.items():
        if isinstance(obj, type) and issubclass(obj, models.Base) and obj != models.Base:
            clean_doctype = payload.document_type.lower().replace(" ", "")
            clean_model = name.lower()
            if clean_model.endswith("db"):
                clean_model = clean_model[:-2]
            if clean_model == clean_doctype or name.lower() == clean_doctype:
                model_class = obj
                break

    if model_class and hasattr(model_class, '__tablename__'):
        target_table = model_class.__tablename__
    
    if payload.export_type == "Blank Template":
        return {"count": 0}
        
    # Get valid columns for the table
    valid_columns = []
    if target_table:
        engine = db.get_bind()
        from sqlalchemy import inspect
        try:
            valid_columns = [col['name'] for col in inspect(engine).get_columns(target_table)]
        except Exception:
            pass
    
    query_str = f'SELECT COUNT(*) FROM "{target_table}"'
    params = {}
    
    if payload.export_type == "Filtered Records" and payload.filters:
        where_clauses = []
        for i, f in enumerate(payload.filters):
            param_name = f"val_{i}"
            
            # If field is 'id' but the value is a string (like 'SAL-2026...'), swap field to series/name
            actual_field = f.field
            if actual_field == 'id':
                needs_fallback = False
                if valid_columns and 'id' in valid_columns:
                    try:
                        int(f.value)
                    except ValueError:
                        try:
                            import uuid
                            uuid.UUID(str(f.value))
                        except ValueError:
                            needs_fallback = True
                else:
                    needs_fallback = True

                if needs_fallback:
                    if model_class:
                        from sqlalchemy.inspection import inspect as sa_inspect
                        pk_name = sa_inspect(model_class).primary_key[0].name
                        if pk_name != 'id':
                            actual_field = pk_name
                        else:
                            if valid_columns and 'series' in valid_columns:
                                actual_field = 'series'
                            elif valid_columns and 'name' in valid_columns:
                                actual_field = 'name'
                    else:
                        if valid_columns and 'series' in valid_columns:
                            actual_field = 'series'
                        elif valid_columns and 'name' in valid_columns:
                            actual_field = 'name'

            if actual_field == 'series' and f.operator == "Equals" and (".YYYY." in str(f.value) or ".MM." in str(f.value) or "#" in str(f.value) or ".YY." in str(f.value)):
                like_val = str(f.value)
                import re
                like_val = re.sub(r'\.(YYYY|MM|DD|YY|M)\.', '%', like_val)
                like_val = re.sub(r'\.#+', '%', like_val)
                like_val = re.sub(r'#+', '%', like_val)
                like_val = re.sub(r'%+', '%', like_val)
                where_clauses.append(f'"{actual_field}" ILIKE :{param_name}')
                params[param_name] = like_val
            elif f.operator == "Equals":
                where_clauses.append(f'"{actual_field}" = :{param_name}')
                params[param_name] = f.value
            elif f.operator == "Not Equals":
                where_clauses.append(f'"{actual_field}" != :{param_name}')
                params[param_name] = f.value
            elif f.operator == "Like":
                where_clauses.append(f'"{actual_field}" LIKE :{param_name}')
                params[param_name] = f"%{f.value}%"
            elif f.operator == "Not Like":
                where_clauses.append(f'"{actual_field}" NOT LIKE :{param_name}')
                params[param_name] = f"%{f.value}%"
            elif f.operator == "In":
                vals = [v.strip() for v in str(f.value).split(",")]
                placeholders = []
                for j, v in enumerate(vals):
                    p = f"{param_name}_{j}"
                    placeholders.append(f":{p}")
                    params[p] = v
                where_clauses.append(f'"{actual_field}" IN ({", ".join(placeholders)})')
            elif f.operator == "Not In":
                vals = [v.strip() for v in str(f.value).split(",")]
                placeholders = []
                for j, v in enumerate(vals):
                    p = f"{param_name}_{j}"
                    placeholders.append(f":{p}")
                    params[p] = v
                where_clauses.append(f'"{actual_field}" NOT IN ({", ".join(placeholders)})')
            elif f.operator == "Is" and str(f.value).lower() == "set":
                where_clauses.append(f'"{actual_field}" IS NOT NULL')
            elif f.operator == "Is" and str(f.value).lower() == "not set":
                where_clauses.append(f'"{actual_field}" IS NULL')
            elif f.operator == ">":
                where_clauses.append(f'"{actual_field}" > :{param_name}')
                params[param_name] = f.value
            elif f.operator == "<":
                where_clauses.append(f'"{actual_field}" < :{param_name}')
                params[param_name] = f.value
            elif f.operator == ">=":
                where_clauses.append(f'"{actual_field}" >= :{param_name}')
                params[param_name] = f.value
            elif f.operator == "<=":
                where_clauses.append(f'"{actual_field}" <= :{param_name}')
                params[param_name] = f.value
            elif f.operator == "Between":
                vals = [v.strip() for v in str(f.value).split(",")]
                if len(vals) == 2:
                    where_clauses.append(f'"{actual_field}" BETWEEN :{param_name}_0 AND :{param_name}_1')
                    params[f"{param_name}_0"] = vals[0]
                    params[f"{param_name}_1"] = vals[1]

        if where_clauses:
            query_str += " WHERE " + " AND ".join(where_clauses)
            
    try:
        count = db.execute(text(query_str), params).scalar()
        return {"count": count}
    except Exception as e:
        import logging
        logging.getLogger(__name__).error(f"Count query failed: {e}")
        return {"count": 0}

@router.post("/export-template")
def export_template(payload: ExportTemplateRequest, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    check_doc_permission(db, current_user, "DataImport", "read")
    if payload.document_type:
        check_doc_permission(db, current_user, payload.document_type, "read")
    target_table = _get_table_name_from_doctype(payload.document_type)
    
    from app import models
    model_class = None
    for name, obj in models.__dict__.items():
        if isinstance(obj, type) and issubclass(obj, models.Base) and obj != models.Base:
            clean_doctype = payload.document_type.lower().replace(" ", "")
            clean_model = name.lower()
            if clean_model.endswith("db"):
                clean_model = clean_model[:-2]
            if clean_model == clean_doctype or name.lower() == clean_doctype:
                model_class = obj
                break

    if model_class and hasattr(model_class, '__tablename__'):
        target_table = model_class.__tablename__
    
    if payload.export_type == "Blank Template":
        df = pd.DataFrame(columns=payload.fields)
    else:
        # Get valid columns for the table
        valid_columns = []
        if target_table:
            engine = db.get_bind()
            from sqlalchemy import inspect
            try:
                valid_columns = [col['name'] for col in inspect(engine).get_columns(target_table)]
            except Exception:
                pass

        query_str = f'SELECT * FROM "{target_table}"'
        params = {}
        
        if payload.export_type == "Filtered Records" and payload.filters:
            where_clauses = []
            for i, f in enumerate(payload.filters):
                param_name = f"val_{i}"
                
                actual_field = f.field
                if actual_field == 'id':
                    needs_fallback = False
                    if valid_columns and 'id' in valid_columns:
                        try:
                            int(f.value)
                        except ValueError:
                            try:
                                import uuid
                                uuid.UUID(str(f.value))
                            except ValueError:
                                needs_fallback = True
                    else:
                        needs_fallback = True

                    if needs_fallback:
                        if model_class:
                            from sqlalchemy.inspection import inspect as sa_inspect
                            pk_name = sa_inspect(model_class).primary_key[0].name
                            if pk_name != 'id':
                                actual_field = pk_name
                            else:
                                if valid_columns and 'series' in valid_columns:
                                    actual_field = 'series'
                                elif valid_columns and 'name' in valid_columns:
                                    actual_field = 'name'
                        else:
                            if valid_columns and 'series' in valid_columns:
                                actual_field = 'series'
                            elif valid_columns and 'name' in valid_columns:
                                actual_field = 'name'

                if actual_field == 'series' and f.operator == "Equals" and (".YYYY." in str(f.value) or ".MM." in str(f.value) or "#" in str(f.value) or ".YY." in str(f.value)):
                    like_val = str(f.value)
                    import re
                    like_val = re.sub(r'\.(YYYY|MM|DD|YY|M)\.', '%', like_val)
                    like_val = re.sub(r'\.#+', '%', like_val)
                    like_val = re.sub(r'#+', '%', like_val)
                    like_val = re.sub(r'%+', '%', like_val)
                    where_clauses.append(f'"{actual_field}" ILIKE :{param_name}')
                    params[param_name] = like_val
                elif f.operator == "Equals":
                    where_clauses.append(f'"{actual_field}" = :{param_name}')
                    params[param_name] = f.value
                elif f.operator == "Not Equals":
                    where_clauses.append(f'"{actual_field}" != :{param_name}')
                    params[param_name] = f.value
                elif f.operator == "Like":
                    where_clauses.append(f'"{actual_field}" LIKE :{param_name}')
                    params[param_name] = f"%{f.value}%"
                elif f.operator == "Not Like":
                    where_clauses.append(f'"{actual_field}" NOT LIKE :{param_name}')
                    params[param_name] = f"%{f.value}%"
                elif f.operator == "In":
                    # Assume comma separated
                    vals = [v.strip() for v in f.value.split(',')]
                    where_clauses.append(f'"{actual_field}" IN (:{param_name}_in)')
                    params[f"{param_name}_in"] = tuple(vals)
                elif f.operator == "Not In":
                    vals = [v.strip() for v in f.value.split(',')]
                    where_clauses.append(f'"{actual_field}" NOT IN (:{param_name}_in)')
                    params[f"{param_name}_in"] = tuple(vals)
                elif f.operator == "Is":
                    # E.g. Is NULL or Is NOT NULL
                    # To be safe against arbitrary input for IS, we only allow NULL/NOT NULL
                    val = f.value.strip().upper()
                    if val in ("NULL", "NOT NULL"):
                        where_clauses.append(f'"{actual_field}" IS {val}')
                    else:
                        where_clauses.append(f'"{actual_field}" = :{param_name}')
                        params[param_name] = f.value
                        
            if where_clauses:
                query_str += " WHERE " + " AND ".join(where_clauses)
                
        if payload.export_type == "5 Records":
            query_str += " LIMIT 5"
            
        try:
            # Note: For IN clauses, text() might need special binding if we pass a tuple.
            # SQLAlchemy handles tuple in named params with text() in newer versions.
            result = db.execute(text(query_str), params)
            rows = result.fetchall()
            if rows:
                df = pd.DataFrame([dict(row._mapping) for row in rows])
                
                # Fetch schema to resolve Link fields to their labels instead of UUIDs
                from app.api.doctype_schema import get_doctype_schema
                try:
                    schema = get_doctype_schema(payload.document_type, db)
                except:
                    schema = None
                    
                if schema and "fields" in schema:
                    for field in schema["fields"]:
                        if field["fieldtype"] == "Link" and field["fieldname"] in payload.fields and field["fieldname"] in df.columns:
                            try:
                                linked_doctype = field.get("options")
                                if linked_doctype:
                                    linked_table = _get_table_name_from_doctype(linked_doctype)
                                    # Fallback for uom_master because _get_table_name_from_doctype makes it uom_masters
                                    if linked_table == "uom_masters":
                                        linked_table = "uom_master"
                                        
                                    if linked_table:
                                        unique_ids = df[field["fieldname"]].dropna().unique().tolist()
                                        if unique_ids:
                                            placeholders = ", ".join(f":id_{i}" for i in range(len(unique_ids)))
                                            params_dict = {f"id_{i}": uid for i, uid in enumerate(unique_ids)}
                                            
                                            engine = db.get_bind()
                                            from sqlalchemy import inspect
                                            cols = [c['name'] for c in inspect(engine).get_columns(linked_table)]
                                            id_col = 'id' if 'id' in cols else cols[0]
                                            
                                            label_col = id_col
                                            if 'name' in cols:
                                                label_col = 'name'
                                            elif 'uom_name' in cols:
                                                label_col = 'uom_name'
                                            elif 'item_code' in cols:
                                                label_col = 'item_code'
                                            elif 'customer_name' in cols:
                                                label_col = 'customer_name'
                                            elif 'series' in cols:
                                                label_col = 'series'
                                                
                                            query = text(f'SELECT "{id_col}", "{label_col}" FROM "{linked_table}" WHERE "{id_col}" IN ({placeholders})')
                                            label_rows = db.execute(query, params_dict).fetchall()
                                            
                                            mapping = {str(row[0]): row[1] for row in label_rows}
                                            df[field["fieldname"]] = df[field["fieldname"]].astype(str).map(mapping).fillna(df[field["fieldname"]])
                            except Exception as e:
                                import logging
                                logging.getLogger(__name__).error(f"Failed to resolve Link fields for export on {field.get('fieldname')}: {e}")
            else:
                df = pd.DataFrame(columns=result.keys())

            
            # Filter to only requested fields if they exist in the DB
            available_fields = [f for f in payload.fields if f in df.columns]
            
            # If the user requested 'id', try to give them the readable 'series' or 'name' instead of the internal integer
            if 'id' in payload.fields and 'id' in df.columns:
                if 'series' in df.columns:
                    df['id'] = df['series']
                elif 'name' in df.columns:
                    df['id'] = df['name']
                    
            df = df[available_fields]
            
            # If some fields requested are not in DB, add them as empty columns
            for f in payload.fields:
                if f not in df.columns:
                    df[f] = None
                    
            # Reorder columns to match requested fields
            df = df[payload.fields]
        except Exception as e:
            # If table doesn't exist or other error, fallback to blank template
            df = pd.DataFrame(columns=payload.fields)

    stream = io.BytesIO()
    if payload.file_type.lower() == "excel":
        df.to_excel(stream, index=False)
        stream.seek(0)
        return StreamingResponse(
            stream, 
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": f"attachment; filename={payload.document_type}_Template.xlsx"}
        )
    else:
        df.to_csv(stream, index=False)
        stream.seek(0)
        return StreamingResponse(
            stream, 
            media_type="text/csv",
            headers={"Content-Disposition": f"attachment; filename={payload.document_type}_Template.csv"}
        )
