#!/usr/bin/env python3
"""Valida amb zipfile (lector extern) el ZIP generat per tests/zip_emit.js. Ús: jsc -m tests/zip_emit.js | python3 -I tools/verify_zip.py"""
import base64, io, sys, zipfile
linia = next(l for l in sys.stdin if l.startswith('ZIPB64:'))
z = zipfile.ZipFile(io.BytesIO(base64.b64decode(linia[7:].strip())))
assert z.testzip() is None, 'CRC incorrecte'
noms = z.namelist()
assert 'series.csv' in noms and 'LLEGEIX-ME.txt' in noms, noms
text = z.read('exercicis.csv').decode('utf-8-sig')
assert 'Dominades, ñ à·l' in text, 'UTF-8 incorrecte'
print('ZIP vàlid:', noms)
