"""Local 10K HOURS server and Linux joystick bridge. Python 3 standard library."""
import os, json, struct, glob, fcntl, array, pathlib, http.server
ROOT=pathlib.Path(__file__).resolve().parents[1]
devices={}
def mapping(fd,code,fmt,count):
    buf=array.array(fmt,[0]*count)
    try: fcntl.ioctl(fd,code,buf,True)
    except OSError: return []
    return list(buf)
def scan():
    paths=sorted(glob.glob('/dev/input/js[0-9]*'))[:4]
    for path in list(devices):
        if path not in paths: os.close(devices.pop(path)['fd'])
    result=[]
    for path in paths:
        if path not in devices:
            try: fd=os.open(path,os.O_RDONLY|os.O_NONBLOCK)
            except OSError: continue
            idx=int(path.split('js')[-1])
            buttons=mapping(fd,0x84006a34,'H',512)
            axes=mapping(fd,0x80406a32,'B',64)
            namebuf=bytearray(128)
            try: fcntl.ioctl(fd,0x80806a13,namebuf,True); name=namebuf.split(b'\0',1)[0].decode('utf-8','replace')
            except OSError: name='Linux joystick'
            devices[path]=dict(fd=fd,idx=idx,name=name,buttons=buttons,axes=axes,pressed={},values={})
        d=devices[path]
        try:
            while True:
                raw=os.read(d['fd'],8)
                if len(raw)!=8: raise OSError('unplugged')
                _,v,kind,i=struct.unpack('=IhBB',raw)
                if kind&1:d['pressed'][i]=bool(v)
                if kind&2:d['values'][i]=v/32768
        except BlockingIOError:pass
        except OSError:
            os.close(devices.pop(path)['fd']);continue
        result.append(convert(d))
    return result
def convert(d):
    b=[False]*17
    codes={304:0,305:1,307:2,308:3,310:4,311:5,312:6,313:7,314:8,315:9,317:10,318:11,544:12,545:13,546:14,547:15,316:16}
    cfg=ROOT/'RetroPie'/'mapping.json'
    custom={}
    if cfg.exists():
        try:custom=json.loads(cfg.read_text()).get(str(d['idx']),{})
        except (ValueError,OSError):pass
    rawmap=[custom.get(str(i),codes.get(d['buttons'][i] if i<len(d['buttons']) else 0,i)) for i in range(64)]
    for i,down in d['pressed'].items():
        code=d['buttons'][i] if i<len(d['buttons']) else 0
        slot=custom.get(str(i),codes.get(code,i))
        if isinstance(slot,int) and 0<=slot<len(b):b[slot]|=down
    a={d['axes'][i] if i<len(d['axes']) else i:v for i,v in d['values'].items()}
    x,y=a.get(0,0),a.get(1,0)
    for j,v in enumerate([a.get(17,0)<-.5,a.get(17,0)>.5,a.get(16,0)<-.5,a.get(16,0)>.5]):b[12+j]|=v
    return dict(index=d['idx'],id='RetroPie JS'+str(d['idx']),name=d.get('name','Linux joystick'),axes=[x,y],buttons=[dict(pressed=v) for v in b],
        rawButtons=[dict(pressed=d['pressed'].get(i,False)) for i in range(64)],rawButtonMap=rawmap,
        rawAxes=[d['values'].get(i,0) for i in range(max(8,max(d['values'],default=0)+1))])
class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.headers.get('Host')!='127.0.0.1:8765':return self.send_error(403)
        if self.path=='/pads':
            data=json.dumps(scan()).encode()
            self.send_response(200);self.send_header('Content-Type','application/json');self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data);return
        if self.path.split('?')[0] not in ['/']+['/'+p.name for p in ROOT.iterdir() if p.suffix in ('.html','.js','.png')]:return self.send_error(404)
        super().do_GET()
    def do_HEAD(self):self.send_error(405)
    def log_message(self,*args):pass
if __name__=='__main__':
    os.chdir(ROOT)
    http.server.HTTPServer(('127.0.0.1',8765),Handler).serve_forever()
