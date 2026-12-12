@echo off
rem Vollansicht "Alles in einem" im Heimnetz ausliefern. In der Aufgabenplanung beim Start oder bei Anmeldung starten.
cd /d "%~dp0"
python alles_server.py >> alles_server.log 2>&1
