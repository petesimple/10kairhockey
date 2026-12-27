"""Fetch only the published world-rank/name columns and write the verified top ten."""
import csv, io, json, datetime, pathlib, urllib.request
URL='https://docs.google.com/spreadsheets/d/e/2PACX-1vQJefhWa6HuZoYmLFDJfLy2AmluhGQ97IENWfWeN1xRZAVDF90qIdWEOl4QphuwcE138NVyGKXhV2vR/pub?gid=442929420&single=true&output=csv'
with urllib.request.urlopen(URL, timeout=25) as response:
    rows=list(csv.reader(io.StringIO(response.read().decode('utf-8-sig'))))
for i,row in enumerate(rows):
    normalized=[' '.join(x.lower().split()) for x in row]
    if 'w rank' in normalized or 'world rank' in normalized:
        col=normalized.index('w rank') if 'w rank' in normalized else normalized.index('world rank')
        assert 'name' in normalized[col+1] or 'player' in normalized[col+1]
        break
else: raise ValueError('World Rank header missing')
names={}
for row in rows[i+1:]:
    try: rank=int(row[col]); name=row[col+1].strip()
    except (ValueError, IndexError): continue
    if 1<=rank<=10 and name and len(name)<=70: names.setdefault(rank,name)
assert set(names)==set(range(1,11)) and len(set(names.values()))==10, 'Incomplete or ambiguous ranking; keeping old snapshot'
file=pathlib.Path('world-rankings.json')
old=json.loads(file.read_text())
ordered=[names[n] for n in range(1,11)]
# Update verification date as well, indicating the daily feed check succeeded.
file.write_text(json.dumps({'date':datetime.datetime.now(datetime.timezone.utc).date().isoformat(),'names':ordered},ensure_ascii=False,indent=2)+'\n')
