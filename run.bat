@echo off
cd /d "%~dp0"
echo Starting FindLoop...
if not exist venv (
  py -m venv venv
)
call venv\Scripts\activate
python -m pip install -r requirements.txt
echo.
echo FindLoop will open at http://127.0.0.1:8000
echo Swagger API docs: http://127.0.0.1:8000/docs
python -m uvicorn main:app --reload
pause
