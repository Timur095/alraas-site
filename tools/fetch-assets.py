"""Downloads CC0 source assets from Poly Haven into tools/raw/ (not committed)."""
import json,os,urllib.request,concurrent.futures as cf
RAW=os.path.join(os.path.dirname(os.path.abspath(__file__)),'raw'); os.makedirs(RAW,exist_ok=True)
def get(u):
    return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'asset-fetch/1.0'}),timeout=60).read()
jobs=[]
for m in ['moon_rock_01','moon_rock_03','moon_rock_05','Barrel_01','chemistry_set']:
    g=json.loads(get(f'https://api.polyhaven.com/files/{m}'))['gltf']['1k']['gltf']
    d=f'{RAW}/{m}'; jobs.append((g['url'],f'{d}/{m}.gltf'))
    for p,f in g['include'].items(): jobs.append((f['url'],f'{d}/{p}'))
for t in ['concrete_floor_worn_001','rock_face_03','gravel_floor_02','metal_plate']:
    f=json.loads(get(f'https://api.polyhaven.com/files/{t}'))
    for k in ['Diffuse','nor_gl','Rough']:
        jobs.append((f[k]['1k']['jpg']['url'],f'{RAW}/tex/{t}_{k}.jpg'))
def run(j):
    os.makedirs(os.path.dirname(j[1]),exist_ok=True); open(j[1],'wb').write(get(j[0]))
list(cf.ThreadPoolExecutor(12).map(run,jobs)); print(len(jobs),'files')
