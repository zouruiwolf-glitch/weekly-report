#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
VERSION="$(node -e "console.log(require(process.argv[1]).version)" "$PROJECT_DIR/package.json")"
APP_PATH="${1:-$PROJECT_DIR/src-tauri/target/universal-apple-darwin/release/bundle/macos/周报工具.app}"
OUTPUT_DIR="$PROJECT_DIR/releases/v${VERSION}-macos-universal"
BUILD_FLAVOR="${BUILD_FLAVOR:-adhoc}"
if [[ "$BUILD_FLAVOR" == "signed" ]]; then
  BASE_NAME="weekly-report-v${VERSION}-macos-universal"
else
  BASE_NAME="weekly-report-v${VERSION}-macos-universal-adhoc-unsigned"
fi

case "$OUTPUT_DIR" in
  "$PROJECT_DIR/releases"/v*-macos-universal) ;;
  *) echo "错误：输出目录不在受保护的 macOS 发布目录中：$OUTPUT_DIR" >&2; exit 1 ;;
esac

command -v ditto >/dev/null || { echo "错误：需要 macOS ditto。" >&2; exit 1; }
command -v hdiutil >/dev/null || { echo "错误：需要 macOS hdiutil。" >&2; exit 1; }
command -v lipo >/dev/null || { echo "错误：需要 macOS lipo。" >&2; exit 1; }

if [[ ! -d "$APP_PATH" ]]; then
  echo "错误：找不到应用包：$APP_PATH" >&2
  exit 1
fi

APP_BINARY="$(find "$APP_PATH/Contents/MacOS" -type f -print -quit)"
if [[ -z "$APP_BINARY" ]]; then
  echo "错误：应用包中没有可执行文件。" >&2
  exit 1
fi

ARCHES="$(lipo -archs "$APP_BINARY")"
if [[ "$ARCHES" != *arm64* || "$ARCHES" != *x86_64* ]]; then
  echo "错误：应用不是 Universal 二进制，实际架构：$ARCHES" >&2
  exit 1
fi

PLIST="$APP_PATH/Contents/Info.plist"
[[ -f "$PLIST" ]] || { echo "错误：缺少 Info.plist。" >&2; exit 1; }
PLIST_VERSION="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' "$PLIST")"
[[ "$PLIST_VERSION" == "$VERSION" ]] || {
  echo "错误：Info.plist 版本 $PLIST_VERSION 与 package.json 版本 $VERSION 不一致。" >&2
  exit 1
}

MINIMUM_OS="$(/usr/libexec/PlistBuddy -c 'Print :LSMinimumSystemVersion' "$PLIST" 2>/dev/null || true)"
if [[ -n "$MINIMUM_OS" && "$MINIMUM_OS" != "11.0" ]]; then
  echo "错误：最低系统版本应为 11.0，实际为 $MINIMUM_OS。" >&2
  exit 1
fi

rm -rf "$OUTPUT_DIR"
mkdir -p "$OUTPUT_DIR"
APP_ZIP="$OUTPUT_DIR/$BASE_NAME.app.zip"
DMG="$OUTPUT_DIR/$BASE_NAME.dmg"
STAGING_DIR="$(mktemp -d "$PROJECT_DIR/releases/.macos-dmg-staging.XXXXXX")"
trap 'rm -rf "$STAGING_DIR"' EXIT

ditto -c -k --sequesterRsrc --keepParent "$APP_PATH" "$APP_ZIP"
ditto "$APP_PATH" "$STAGING_DIR/周报工具.app"
ln -s /Applications "$STAGING_DIR/Applications"
hdiutil create -volname "周报工具 $VERSION" -srcfolder "$STAGING_DIR" -ov -format UDZO "$DMG" >/dev/null
hdiutil verify "$DMG" >/dev/null

(
  cd "$OUTPUT_DIR"
  shasum -a 256 "$(basename "$APP_ZIP")" "$(basename "$DMG")"
) > "$OUTPUT_DIR/SHA256SUMS.txt"

cat > "$OUTPUT_DIR/BUILD-METADATA.txt" <<EOF
version=$VERSION
architecture=$ARCHES
minimum_macos=${MINIMUM_OS:-11.0}
build_flavor=$BUILD_FLAVOR
app=$BASE_NAME.app.zip
dmg=$BASE_NAME.dmg
EOF

echo "macOS Universal 产物已生成：$OUTPUT_DIR"
