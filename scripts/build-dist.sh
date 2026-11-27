#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "==> Building frontend..."
(cd frontend && npm run check && npm run build)

echo "==> Running Go tests..."
go test -v ./...

echo "==> Building macOS Universal binary (arm64 + amd64)..."
CGO_ENABLED=1 GOOS=darwin GOARCH=arm64 CGO_CFLAGS="-mmacosx-version-min=12.0" CGO_LDFLAGS="-mmacosx-version-min=12.0" MACOSX_DEPLOYMENT_TARGET="12.0" \
  go build -tags production -trimpath -buildvcs=false -ldflags="-w -s" -o bin/algo-play-darwin-arm64
CGO_ENABLED=1 GOOS=darwin GOARCH=amd64 CGO_CFLAGS="-mmacosx-version-min=12.0" CGO_LDFLAGS="-mmacosx-version-min=12.0" MACOSX_DEPLOYMENT_TARGET="12.0" \
  go build -tags production -trimpath -buildvcs=false -ldflags="-w -s" -o bin/algo-play-darwin-amd64
lipo -create -output bin/algo-play bin/algo-play-darwin-arm64 bin/algo-play-darwin-amd64
rm -f bin/algo-play-darwin-arm64 bin/algo-play-darwin-amd64

echo "==> Packaging macOS .app and .dmg..."
rm -rf bin/AlgoPlay.app bin/AlgoPlay-macOS-universal.dmg bin/AlgoPlay-macOS-universal.zip
mkdir -p bin/AlgoPlay.app/Contents/MacOS bin/AlgoPlay.app/Contents/Resources
cp build/darwin/icons.icns bin/AlgoPlay.app/Contents/Resources/icons.icns
cp bin/algo-play bin/AlgoPlay.app/Contents/MacOS/algo-play
cp build/darwin/Info.plist bin/AlgoPlay.app/Contents/Info.plist
xattr -cr bin/AlgoPlay.app
codesign --force --deep --sign - bin/AlgoPlay.app
if ! hdiutil create -volname "AlgoPlay" -srcfolder bin/AlgoPlay.app -ov -format UDZO bin/AlgoPlay-macOS-universal.dmg 2>/dev/null; then
  echo "    (Note: hdiutil skipped in this shell; run in normal terminal or GitHub Actions for .dmg)"
fi
(cd bin && zip -qr AlgoPlay-macOS-universal.zip AlgoPlay.app)

echo "==> Cross-compiling Windows (amd64 + arm64)..."
for ARCH in amd64 arm64; do
  (cd build && wails3 generate syso -arch "$ARCH" -icon windows/icon.ico -manifest windows/wails.exe.manifest -info windows/info.json -out "../wails_windows_${ARCH}.syso")
  GOOS=windows GOARCH="$ARCH" CGO_ENABLED=0 go build -tags production -trimpath -buildvcs=false -ldflags="-w -s -H windowsgui" -o "bin/AlgoPlay-windows-${ARCH}.exe"
  rm -f "wails_windows_${ARCH}.syso"
  (cd bin && zip -q "AlgoPlay-windows-${ARCH}.zip" "AlgoPlay-windows-${ARCH}.exe")
done

echo "==> Done! Distributables in bin/:"
ls -lh bin/AlgoPlay-*
