#!/bin/sh
# Acha variável usada sem declarar: no node os outros testes deixam passar, no celular a luta não abre. Rodar sempre antes de atualizar a página.
# uso: sh testes/variaveis.sh   (baixa o eslint 8 na primeira vez)
cd "$(dirname "$0")/.." && C=$(mktemp -d) && echo '{"root":true,"env":{"browser":true,"es2022":true},"parserOptions":{"ecmaVersion":2022,"sourceType":"script"},"globals":{"module":"writable"},"rules":{"no-undef":"error","no-const-assign":"error","no-redeclare":"error","no-dupe-keys":"error"}}' > "$C/regras.json" && npx --yes eslint@8 --no-eslintrc -c "$C/regras.json" js motor roteiros arte/*.js && echo "nenhuma variável solta"
