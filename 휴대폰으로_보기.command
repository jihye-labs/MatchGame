#!/bin/zsh
cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null; then
 echo "이 Mac에서 Node.js를 찾지 못했습니다."
 read -k 1
 exit 1
fi
echo "같은 네트워크에서 QR 주소를 아는 기기에 게임 HTML 하나만 제공합니다. 종료는 Control + C입니다."
node phone/serve.cjs
