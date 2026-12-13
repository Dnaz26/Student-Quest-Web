"""Pass the extracted Most-Recent-Cohorts-Institution.csv from
https://ed-public-download.scorecard.network/downloads/Most-Recent-Cohorts-Institution_11022026.zip
as the first argument. Run from the project root.
"""
import csv, json, sys
fields = dict(id='UNITID', name='INSTNM', city='CITY', state='STABBR', school_url='INSTURL',
              predominant_degree='PREDDEG', scorecard_admission_rate='ADM_RATE', sat_average='SAT_AVG',
              tuition_in_state='TUITIONFEE_IN', tuition_out_of_state='TUITIONFEE_OUT',
              student_size='UGDS', estimated_total_cost='COSTT4_A', latitude='LATITUDE', longitude='LONGITUDE')
rows = []
with open(sys.argv[1], encoding='utf-8-sig') as source:
    for s in csv.DictReader(source):
        if s['CURROPER'] != '1' or not s['INSTNM']:
            continue
        row = {k:s[v] for k,v in fields.items() if s[v] not in ('NULL','')}
        row['public_private'] = 'Public' if s['CONTROL']=='1' else 'Private'
        row['campus_setting'] = {'1':'City','2':'Suburb','3':'Town','4':'Rural'}.get(s['LOCALE'][:1])
        row['average_net_price'] = s['NPT4_PUB' if s['CONTROL']=='1' else 'NPT4_PRIV']
        for key in ['MENONLY','WOMENONLY']:
            if s[key] in ('0','1'):
                row[key.lower().replace('only','_only')] = s[key]=='1'
        rows.append(row)
print(len(rows))
with open('public/scorecard.json','w') as output:
    json.dump(rows,output,separators=(',',':'))
