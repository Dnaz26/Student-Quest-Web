"""Run python3 scripts/dream-data.py [Scorecard.zip] [admissions.json] after reviewing cycle and definitions below."""
import csv, datetime, io, json, subprocess, sys, zipfile, pathlib
score='https://ed-public-download.scorecard.network/downloads/Most-Recent-Cohorts-Institution_11022026.zip'
ipeds='https://educationdata.urban.org/api/v1/college-university/ipeds/admissions-enrollment/2024/?sex=99'
def read(n,url):
    return pathlib.Path(sys.argv[n]).read_bytes() if len(sys.argv)>n else subprocess.check_output(['curl','-fsSL','--retry','2',url])
counts={}
for row in json.loads(read(2,ipeds))['results']:
    a,b=row['number_applied'],row['number_admitted']
    if row['year']==2024 and row['sex']==99 and a and b is not None and 0<=b<=a:
        counts[str(row['unitid'])]=dict(applications=a,admitted=b)
def number(row,key,lo,hi):
    val=row[key]
    if val.isdigit() and lo<=int(val)<=hi:return int(val)
schools=[]
archive=zipfile.ZipFile(io.BytesIO(read(1,score)))
for row in csv.DictReader(io.TextIOWrapper(archive.open('Most-Recent-Cohorts-Institution.csv'),encoding='utf-8-sig')):
    if row['CURROPER']!='1' or not row['INSTNM']:continue
    uid=row['UNITID']
    item=dict(id=uid,name=row['INSTNM'],city=row['CITY'],state=row['STABBR'],website=row['INSTURL'],control={'1':'Public','2':'Private','3':'Private'}.get(row['CONTROL']),**counts.get(uid,{}))
    sat=number(row,'SAT_AVG',400,1600)
    low,high=number(row,'ACTCM25',1,36),number(row,'ACTCM75',1,36)
    if sat:item['SAT']=[sat]
    if low and high and low<=high:item['ACT']=[low,high]
    if row['ADMCON7']=='3':item['blind']=True
    schools.append(item)
assert len(counts)>1500 and len(schools)>4500
data=dict(updated=datetime.date.today().isoformat(),year=2024,counts=ipeds,scores=score,
    population='First-time undergraduate degree/certificate seekers, all sexes, fall intake',
    definitions=dict(applications='Total applicants',admitted='Offered admission',rate='100 × admitted / applications',SAT='Scorecard SAT_AVG, SAT-equivalent average',ACT='ACT composite, enrolled score submitters, middle 50%'),schools=schools)
pathlib.Path('src/lib/dream-data.json').write_text(json.dumps(data,separators=(',',':')))
print(len(schools),len(counts))
