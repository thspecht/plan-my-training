#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

JLINK_MODULES="java.base,java.compiler,java.desktop,java.instrument,java.logging,java.management,java.management.rmi,java.naming,java.net.http,java.prefs,java.rmi,java.scripting,java.security.jgss,java.security.sasl,java.sql,java.sql.rowset,java.transaction.xa,java.xml,java.xml.crypto,jdk.unsupported,jdk.crypto.ec"

echo "=== Building Backend JAR ==="
cd "$SCRIPT_DIR/backend"
./gradlew bootJar -x test

echo ""
echo "=== Creating Minimal JRE (jlink) ==="
JAVA_HOME=$(dirname "$(dirname "$(which java)")")
rm -rf "$SCRIPT_DIR/backend/runtime"
jlink \
  --module-path "$JAVA_HOME/jmods" \
  --add-modules "$JLINK_MODULES" \
  --strip-debug \
  --no-man-pages \
  --no-header-files \
  --compress zip-6 \
  --output "$SCRIPT_DIR/backend/runtime"
echo "JRE size: $(du -sh "$SCRIPT_DIR/backend/runtime" | cut -f1)"

echo ""
echo "=== Building Frontend ==="
cd "$SCRIPT_DIR/frontend"
npm run build

echo ""
echo "=== Packaging Electron App ==="
cd "$SCRIPT_DIR/electron"
npm run build

echo ""
echo "=== Done! ==="
echo "Output: electron/dist/"
