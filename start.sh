#!/bin/bash
cd "$(dirname "$0")"
osascript -e 'tell application "Terminal"
    activate
    do script "cd \"'"$(pwd)"'\" && npm run dev"
end tell'
sleep 3
open http://localhost:3000
