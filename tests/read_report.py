import sys
from pypdf import PdfReader
pdf=PdfReader(sys.argv[1],strict=True)
assert len(pdf.pages)==1
text=pdf.pages[0].extract_text()
assert all(s in text for s in ('East','West','-3','Group report','count'))

from io import BytesIO
from pathlib import Path
import json
import subprocess

def render(payload):
    root = Path(__file__).resolve().parents[1]
    script = """
    import {run} from './tools/report.mjs'
    import {readFileSync} from 'node:fs'
    process.stdout.write(run(JSON.parse(readFileSync(0,'utf8'))))
    """
    return BytesIO(subprocess.check_output(['node', '--input-type=module', '-e', script],
                                            cwd=root, input=json.dumps(payload).encode()))


for count in (43, 44):
    rows = [{'code': f'R{i:03d}'} for i in range(count)]
    pages = PdfReader(render(rows), strict=True).pages
    assert len(pages) == (1 if count == 43 else 2)
    texts = [p.extract_text() for p in pages]
    assert all('Record report' in t and 'code' in t for t in texts)
    assert all(' '.join(texts).count(r['code']) == 1 for r in rows)
rows = [{'code': f'R{i:03d}', 'note': 'short'} for i in range(42)]
rows.append({'code': 'NEXT', 'note': 'abcdefghij'})
first, last = [p.extract_text() for p in PdfReader(render({
    'groups': rows, 'layout': {'note': {'width': 5}}}), strict=True).pages]
assert 'R041' in first and 'NEXT' not in first and 'abcde' not in first
assert all(token in last for token in ['code', 'note', 'NEXT', 'abcde', 'fghij'])

titles = ['Costs (USD) \\ Q1', 'Details', 'Details']
book = PdfReader(render({'sections': [
    {'title': titles[0], 'groups': [{'row': str(i)} for i in range(44)]},
    {'title': titles[1], 'groups': [{'region': 'North'}]},
    {'title': titles[2], 'groups': [{'region': 'South'}]}
]}), strict=True)
assert [b.title for b in book.outline] == titles
assert [book.get_destination_page_number(b) for b in book.outline] == [0, 2, 3]
assert 'South' in book.pages[3].extract_text()

for count in (40, 41, 81):
    doc = PdfReader(render({'paper': 'Letter', 'sections': [
        {'title': 'Rows', 'groups': [{'item': str(x)} for x in range(count)]},
        {'title': 'Footer', 'groups': [{'ok': True}]}
    ]}), strict=True)
    assert len(doc.pages) == (count+39)//40 + 1
    assert all(tuple(p.mediabox[2:]) == (612, 792) for p in doc.pages)
    assert doc.get_destination_page_number(doc.outline[1]) == len(doc.pages)-1
    assert 'Footer' in doc.pages[-1].extract_text()

source = {'fields': [{'key': 'id', 'label': 'Order'}, {'key': 'qty', 'label': 'Units', 'optional': True}],
          'groups': [{'secret': 'omit-this', 'qty': 0, 'id': '001'}, {'id': '002', 'secret': 'omit-this'}]}

selected = PdfReader(render({**source, 'layout': {'Units': {'width': 8}}}), strict=True)
content = selected.pages[0].extract_text()
assert content.index('Order') < content.index('Units')
assert '001' in content and '002' in content and 'omit-this' not in content

rows = [{'id': f'ID{i:03}', 'quantity': i, 'location': f'Bay{i:03}', 'omit':'private'} for i in range(45)]
book = PdfReader(render({'groups': rows, 'repeat': [{'key':'id','label':'Ref'}],
    'panels': [{'title':'Items', 'fields':[{'key':'quantity'}]},
               {'title':'Storage', 'fields':[{'key':'location'}]}]}), strict=True)
assert [book.get_destination_page_number(m) for m in book.outline] == [0, 2]
pages = [p.extract_text() for p in book.pages]
assert len(pages) == 4 and all('Ref' in t and 'private' not in t for t in pages)
assert all('location' not in t for t in pages[:2]) and all('quantity' not in t for t in pages[2:])
for row in rows:
    assert ''.join(pages[:2]).count(row['id']) == ''.join(pages[2:]).count(row['id']) == 1

payload = {'groupBy':'area','sum':'units','groups':[
    {'area':'East','units':'9007199254740993'}, {'area':'West','units':None},
    {'area':'East','units':2}, {'area':'North','units':-1}, {'area':'North','units':1}]}
book = PdfReader(render(payload),strict=True)
assert [b.title for b in book.outline] == ['Summary','Group 1','Group 2','Group 3']
assert '9007199254740995' in book.pages[0].extract_text()
assert 'East' in book.pages[1].extract_text() and 'West' in book.pages[2].extract_text()
assert len(book.pages)==4
