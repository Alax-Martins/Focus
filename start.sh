#!/bin/bash

echo "Instalando dependências..."
npm install

echo "Instalando dependências do front-end..."
cd front-end
npm install
cd ..

echo "Construindo front-end..."
cd front-end
npm run build
cd ..

echo "Iniciando servidor..."
node server.js

