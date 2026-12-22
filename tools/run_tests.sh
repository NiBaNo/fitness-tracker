#!/bin/sh
# Executa les proves locals de la lògica (sense Node: JavaScriptCore de macOS).
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
cd "$(dirname "$0")/.." || exit 1
"$JSC" -m tests/lib.test.js || exit 1
"$JSC" -m tests/intel.test.js || exit 1
"$JSC" -m tests/trend.test.js || exit 1
"$JSC" -m tests/anim.test.js || exit 1
"$JSC" -m tests/generator.test.js || exit 1
[ -d backups/20261221 ] && "$JSC" -m tests/historic.check.js
[ -d backups/20261221 ] && "$JSC" -m tests/intel.historic.check.js
"$JSC" -m tests/zip_emit.js | python3 -I tools/verify_zip.py
