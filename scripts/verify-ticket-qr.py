"""Checks that ticket QR codes decode to the ticket code they carry.

Usage (needs OpenCV: pip install opencv-python-headless numpy):
  node --experimental-strip-types scripts/print-ticket-qr.ts LL-ABCD-2345-EFGH-6789 > matrix.json
  python3 scripts/verify-ticket-qr.py matrix.json

An independent decoder reads the image back. If the text it returns is not the ticket code,
the QR is wrong and must not be printed on tickets.
"""
import json
import sys

import cv2
import numpy as np

with open(sys.argv[1]) as fh:
    data = json.load(fh)
m = np.array(data["rows"], dtype=np.uint8)
scale, quiet = 10, 4
img = np.full(((m.shape[0] + 2 * quiet) * scale,) * 2, 255, dtype=np.uint8)
for r in range(m.shape[0]):
    for c in range(m.shape[1]):
        if m[r, c]:
            img[(r + quiet) * scale:(r + quiet + 1) * scale, (c + quiet) * scale:(c + quiet + 1) * scale] = 0
value, _, _ = cv2.QRCodeDetector().detectAndDecode(img)
print("decoded:", repr(value))
print("matches:", value == data["text"])
sys.exit(0 if value == data["text"] else 1)
