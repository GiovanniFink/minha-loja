#!/usr/bin/env bash
# Publica a loja no GitHub com um comando.
# Uso:  bash publicar.sh            (pergunta o que mudou)
#       bash publicar.sh "mensagem" (usa a mensagem informada)
set -e
cd "$(dirname "$0")"

if [ ! -d .git ]; then
  echo "Esta pasta não é um repositório git. Veja o README.md."
  exit 1
fi

if [ -z "$(git status --porcelain)" ]; then
  echo "Nada para publicar: não há alterações desde a última publicação."
  exit 0
fi

echo "Arquivos alterados:"
git status --short
echo

msg="$*"
if [ -z "$msg" ]; then
  read -r -p "Descreva o que mudou (Enter para usar a data): " msg
fi
[ -z "$msg" ] && msg="Atualização da loja em $(date '+%d/%m/%Y %H:%M')"

git add -A
git commit -m "$msg"

if ! git push; then
  echo
  echo "Não foi possível enviar. Confira a internet e o token do GitHub (senha do git)."
  echo "Dica para não digitar o token toda hora: git config --global credential.helper 'cache --timeout=28800'"
  exit 1
fi

echo
echo "Publicado! O site atualiza em 1 a 2 minutos (use Ctrl+F5 para ver a versão nova)."
