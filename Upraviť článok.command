#!/bin/bash
# Dvojklikom spustí úpravu článku: zapne lokálny server a otvorí článok v prehliadači.
# Server vypneš zatvorením tohto okna Terminálu (alebo klávesmi Ctrl+C).

cd "$(dirname "$0")" || exit 1
PORT=8766
URL="http://localhost:$PORT"

# Server už beží (napríklad ho spustil Claude)? Tak len otvor článok.
if curl -s -o /dev/null --max-time 2 "$URL/__edit"; then
  echo "Server už beží, otváram článok: $URL"
  open "$URL"
  exit 0
fi

if ! command -v python3 >/dev/null 2>&1; then
  echo "Chýba python3. Nainštaluj ho príkazom:  xcode-select --install"
  read -r -p "Stlač Enter na zatvorenie okna…"
  exit 1
fi

# Otvor prehliadač o chvíľu, keď server nabehne.
( sleep 1; open "$URL" ) &

echo "Úprava článku beží na $URL"
echo "Toto okno nechaj otvorené, kým upravuješ. Keď skončíš, zatvor ho."
echo
python3 serve.py "$PORT"
