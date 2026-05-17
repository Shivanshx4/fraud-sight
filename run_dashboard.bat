@echo off
echo Starting FraudSight Dashboard...
cd dashboard
start http://localhost:8080
python -m http.server 8080
pause
