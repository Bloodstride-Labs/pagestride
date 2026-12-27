import sys
from pypdf import PdfReader
pdf = PdfReader(sys.argv[1], strict=True)
assert len(pdf.pages) == 3
pages = [p.extract_text() for p in pdf.pages]
assert 'Report (Q1)' in pages[0]
assert all(f'Page {i+1} of 3' in t for i,t in enumerate(pages))
assert [s for page in pages for s in page.splitlines() if s.startswith('record ')] == [f'record {i}' for i in range(95)]
print("Independent reader passed")
