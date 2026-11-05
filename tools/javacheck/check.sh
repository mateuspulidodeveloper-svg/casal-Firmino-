#!/bin/bash
# Compila o código gerado (dist/CasalFirmino_onCreate.java) dentro de uma MainActivity de teste,
# usando o android.jar (Robolectric android-all) e stubs do androidx. Uso: tools/javacheck/check.sh caminho/android-all.jar
set -e
AQUI="$(cd "$(dirname "$0")" && pwd)"
RAIZ="$(cd "$AQUI/../.." && pwd)"
JAR="$1"
TMP="$(mktemp -d)"
mkdir -p "$TMP/src/com/casal/firmino" "$TMP/out"
{
  echo "package com.casal.firmino;"
  echo "public class MainActivity extends androidx.appcompat.app.AppCompatActivity {"
  echo "  static class Binding { android.webkit.WebView webview1; }"
  echo "  Binding binding = new Binding();"
  echo "  void initializeLogic() {"
  cat "$RAIZ/dist/CasalFirmino_onCreate.java"
  echo "  }"
  echo "}"
} > "$TMP/src/com/casal/firmino/MainActivity.java"
cp "$RAIZ/android/java/"*.java "$TMP/src/com/casal/firmino/"
javac -nowarn -encoding UTF-8 -source 8 -target 8 -cp "$JAR" -d "$TMP/out" \
  $(find "$AQUI/stubs" -name '*.java') $(find "$TMP/src" -name '*.java') 2>&1 | grep -v "^warning\|^Note:\|options\|^1 warning\|^3 warnings" || true
test -f "$TMP/out/com/casal/firmino/MainActivity.class" && echo "COMPILOU OK"
rm -rf "$TMP"
