import sys
from pypdf import PdfReader
pdf=PdfReader(sys.argv[1],strict=True)
assert len(pdf.pages)==1
text=pdf.pages[0].extract_text()
assert all(s in text for s in ('East','West','-3','Group report','count'))
