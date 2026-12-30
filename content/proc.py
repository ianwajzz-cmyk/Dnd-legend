import sys,os,json,urllib.request,concurrent.futures as cf
from PIL import Image,ImageDraw
W='/home/user/art';os.makedirs(W+'/o',exist_ok=True)
K=json.load(open('/home/user/keys.json'));T=dict(l.strip().split('\t') for l in open('/home/user/hf2.tsv') if '\t' in l)
S="https://qdllpxoywrkrihrzwxmz.supabase.co/storage/v1/object/";KEY="sb_publishable_-l-7WUWcb13WhqUXUUK9nQ_Hmd7S2-f";UA={"User-Agent":"Mozilla/5.0"}
def one(n):
    k=K[int(n)];f=f"{W}/o/{k}.jpg"
    if os.path.exists(f+'.'+n): return
    import io
    im=Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(T[n],headers=UA),timeout=60).read())).convert('RGB');w,h=im.size;c=int(w/.8);im.crop((0,(h-c)//2,w,(h-c)//2+c)).resize((480,600),Image.LANCZOS).save(f,quality=80,optimize=True);open(f+'.'+n,'w')
def put(p,b,ct): return urllib.request.urlopen(urllib.request.Request(S+"assets/static/"+p,data=b,method="POST",headers={**UA,"apikey":KEY,"Authorization":"Bearer "+KEY,"x-upsert":"true","Content-Type":ct}),timeout=60).status
cmd=sys.argv[1];a,b=int(sys.argv[2]),int(sys.argv[3]);N=[str(i) for i in range(a,b+1) if str(i) in T]
with cf.ThreadPoolExecutor(8) as ex: list(ex.map(one,N))
if cmd=='sheet':
    c=10;w,h=128,160;o=Image.new('RGB',(c*w,-(-len(N)//c)*(h+13)),'white');d=ImageDraw.Draw(o)
    for i,n in enumerate(N):
        x,y=i%c*w,i//c*(h+13);o.paste(Image.open(f"{W}/o/{K[int(n)]}.jpg").resize((w,h)),(x,y+13));d.text((x+1,y+1),n+' '+K[int(n)][:18],fill='black')
    o.save('/home/user/sheet.jpg',quality=72);print(len(N),os.path.getsize('/home/user/sheet.jpg'))
if cmd=='up':
    skip=set(sys.argv[4].split(',')) if len(sys.argv)>4 else set()
    P=json.loads(urllib.request.urlopen(urllib.request.Request(S+"public/assets/static/data/monpics.json?x="+os.urandom(4).hex(),headers=UA)).read());ok=0
    def u(n):
        k=K[int(n)];cl=k.split('-')[0] in('class','race','bg') and int(n)>=265
        return k,cl,put(("art/c2-" if cl else "art/mon/")+k+".jpg",open(f"{W}/o/{k}.jpg",'rb').read(),"image/jpeg")
    with cf.ThreadPoolExecutor(6) as ex: R=list(ex.map(u,[n for n in N if n not in skip]))
    for k,cl,s in R:
        if not cl: P['have']=sorted(set(P['have'])|{k});P['b'].pop(k,None)
    print(len(R),put('data/monpics.json',json.dumps(P,separators=(',',':')).encode(),'application/json'),len(P['b']))
