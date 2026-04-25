@echo off
echo Instalando dependencias...
call npm install
echo.
echo Instalando dependencias do front-end...
cd front-end
call npm install
cd ..
echo.
echo Construindo front-end...
cd front-end
call npm run build
cd ..
echo.
echo Iniciando servidor...
node server.js

