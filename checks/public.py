import concurrent.futures,hashlib,json,sys,time,urllib.request
base=sys.argv[1].rstrip('/')+'/'
files=json.load(open('manifest.json'))
def check(f):
    path=f['path']
    for attempt in range(4):
        try:
            uri=base+('' if path=='index.html' else path)
            with urllib.request.urlopen(uri,timeout=40) as r:
                assert r.status==200
                body=r.read()
                assert len(body)==f['size']
                assert hashlib.sha1(('blob %d\0'%len(body)).encode()+body).hexdigest()==f['sha']
                if path.endswith('.mp4'): assert r.headers.get_content_type()=='video/mp4'
            if path.endswith('.mp4'):
                with urllib.request.urlopen(urllib.request.Request(uri,headers={'Range':'bytes=-128'}),timeout=25) as r:
                    assert r.status==206 and r.read()==body[-128:]
            return True
        except Exception as err:
            if attempt==3:
                print("Failed",path,str(err))
                return False
            time.sleep(4+attempt*2)
assert check(files[0])
with concurrent.futures.ThreadPoolExecutor(5) as ex:
    results=list(ex.map(check,files))
print('Public verification at',base,'matching files',sum(results),'of',len(results))
assert all(results)
