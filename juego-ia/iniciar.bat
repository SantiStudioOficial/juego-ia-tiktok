@echo off
chcp 65001 >nul
title Juego con IA
cd /d "%~dp0"

if exist "entorno\listo.txt" goto abrir

rem Sirve Python de 3.10 a 3.14, de 64 bits. Con 3.15 la voz todavia no se puede instalar.
set "PRUEBA=import sys; sys.exit(0 if (3, 10) <= sys.version_info[:2] <= (3, 14) and sys.maxsize > 2**32 else 1)"
set "PY="
python -c "%PRUEBA%" >nul 2>nul
if not errorlevel 1 set "PY=python"
if defined PY goto instalar
for %%V in (3.14 3.13 3.12 3.11 3.10) do (
  if not defined PY py -%%V -c "%PRUEBA%" >nul 2>nul && set "PY=py -%%V"
)
if defined PY goto instalar

echo.
echo Falta Python 3.14 de 64 bits. Tu version actual, si tienes una, es esta:
python --version
echo.
echo 1. Descargalo aqui: https://www.python.org/downloads/release/python-31411/
echo    Elige "Windows installer (64-bit)".
echo 2. Al instalarlo, marca la casilla "Add python.exe to PATH".
echo 3. Cierra esta ventana y vuelve a abrir iniciar.
echo.
pause
exit /b

:instalar
echo Primera vez: preparando todo dentro de esta carpeta. Puede tardar unos minutos...
if exist "entorno" rmdir /s /q "entorno"
%PY% -m venv entorno
if errorlevel 1 goto error
"entorno\Scripts\python.exe" -m pip install --quiet --disable-pip-version-check aiohttp edge-tts kokoro-onnx==0.7.0
if errorlevel 1 goto error
echo listo> "entorno\listo.txt"

:abrir
"entorno\Scripts\python.exe" script.py
pause
exit /b

:error
echo.
echo No se pudo terminar la instalacion. Revisa tu internet y vuelve a abrir iniciar.
pause
