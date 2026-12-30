import json,os,sys,urllib.request
sys.argv=['x','none','0','-1'];exec(open('/home/user/proc.py').read())
A="animated-flying-sword=flying-sword animated-rug-of-smothering=rug-of-smothering azer-sentinel=azer bugbear-warrior=bugbear centaur-trooper=centaur cultist-fanatic=cult-fanatic gnoll-warrior=gnoll goblin-minion=goblin goblin-warrior=goblin hobgoblin-warrior=hobgoblin kobold-warrior=kobold merfolk-skirmisher=merfolk minotaur-of-baphomet=minotaur priest-acolyte=acolyte sahuagin-warrior=sahuagin giant-seahorse=giant-sea-horse giant-venomous-snake=giant-poisonous-snake piranha=quipper seahorse=sea-horse swarm-of-piranhas=swarm-of-quippers swarm-of-venomous-snakes=swarm-of-poisonous-snakes tough=thug warrior-veteran=veteran shrieker-fungus=shrieker succubus=succubus-incubus incubus=succubus-incubus"
g=lambda p:urllib.request.urlopen(urllib.request.Request(S+"public/assets/static/"+p+"?x="+os.urandom(4).hex(),headers=UA)).read()
P=json.loads(g('data/monpics.json'));ok=[];no=[]
for x in A.split():
    a,b=x.split('=')
    f=f"/home/user/art/o/{b}.jpg"
    if not os.path.exists(f): no.append(x);continue
    put(f"art/mon/{a}.jpg",open(f,'rb').read(),"image/jpeg");P['have']=sorted(set(P['have'])|{a});P['b'].pop(a,None);ok.append(a)
print(len(ok),'MISSING',no,put('data/monpics.json',json.dumps(P,separators=(',',':')).encode(),'application/json'),'left b',list(P['b']),len(P['have']))
