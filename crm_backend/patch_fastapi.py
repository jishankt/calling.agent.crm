import os
import re

main_path = "main.py"
with open(main_path, "r") as f:
    content = f.read()

if "RequestValidationError" not in content:
    patch = """
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi import Request

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    with open("error_log.txt", "a") as f:
        f.write("422 VALIDATION ERROR:\\n")
        f.write(str(exc.errors()) + "\\n")
        f.write(str(exc.body) + "\\n")
    return JSONResponse(
        status_code=422,
        content={"detail": exc.errors()}
    )
"""
    # Insert before the app = FastAPI() or after?
    # actually let's just insert it before if __name__ == "__main__":
    content = content.replace('if __name__ == "__main__":', patch + '\nif __name__ == "__main__":')
    with open(main_path, "w") as f:
        f.write(content)
    print("Patched main.py")
else:
    print("Already patched")
