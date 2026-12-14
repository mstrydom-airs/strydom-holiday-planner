Security scans
==============

Trip workspace review, 14 December 2026
---------------------------------------

The dependency audit used the six declared runtime packages with Flask
resolved to the installed 3.1.3. The two new pins, Flask-WTF 1.3.0 and
WTForms 3.3.2, returned no advisories. The audit reported 67 for the
existing pypdf 5.1.0 pin and 42 for Pillow 12.3.0. These are package matches,
not a measure of reachable defects. Review both pins and retest PDF and
image extraction in a compatible Home Assistant environment. Use trusted
confirmation files in the meantime.

Bandit 1.9.4 scanned the application, database and service package. Existing
findings cover the network listener, OCR subprocess and place lookup. Two
were medium severity and three were low. No finding was in a new line.
The pinned Bandit version could not analyse Python 3.14 sources, so this
scan ran with an isolated newer scanner.

The integration suite exercises Flask-WTF with form and header tokens.
The deployment check submits an empty import and checks the file validation
response to verify that the proxy passes session cookies and CSRF tokens.
