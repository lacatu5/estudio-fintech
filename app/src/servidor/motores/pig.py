# Imitador reducido de Pig Latin: relaciones como listas de tuplas con esquema. No es Pig real.
import re,copy
class Bag:
    def __init__(s,names,rows): s.names,s.rows=names,rows
FN={}
def f(*n):
    def d(g):
        for k in n: FN[k]=g
        return g
    return d
col=lambda b:[r[0] for r in b.rows if r[0] is not None]
@f('SUM')
def _(b): return sum(col(b)) if col(b) else None
@f('COUNT')
def _(b): return len(col(b))
@f('COUNT_STAR')
def _(b): return len(b.rows)
@f('AVG')
def _(b): return sum(col(b))/len(col(b)) if col(b) else None
@f('MAX')
def _(b): return max(col(b))
@f('MIN')
def _(b): return min(col(b))
@f('SIZE')
def _(x): return len(x.rows) if isinstance(x,Bag) else len(x)
FN.update(LOWER=lambda s:s.lower(),UPPER=lambda s:s.upper(),TRIM=lambda s:s.strip(),SUBSTRING=lambda s,a,b:s[a:b],CONCAT=lambda *a:''.join(map(str,a)),REPLACE=lambda s,a,b:re.sub(a.replace('\\\\','\\'),b,s),ROUND=lambda x:int(x+.5),
 TOKENIZE=lambda s:Bag(['token'],[(w,) for w in re.split(r'[\s",()*]+',s) if w]))
def div(a,b): return None if a is None or b is None else (a//b if isinstance(a,int) and isinstance(b,int) else a/b)
class N:  # número con división de Pig
    pass
def look(env,name):
    names,row=env
    if name.startswith('$'): return row[int(name[1:])]
    if name in names: return row[names.index(name)]
    c=[i for i,x in enumerate(names) if x.split('::')[-1]==name]
    if len(c)==1: return row[c[0]]
    raise Exception(f'Invalid field projection. Projected field [{name}] does not exist in schema: {names}' if not c else f'campo ambiguo {name}: {names}')
def proj(b,n):
    if not isinstance(b,Bag): raise Exception('no es una bolsa: .'+n)
    return Bag([n],[(look((b.names,r),n),) for r in b.rows])
TK=re.compile(r"\s*(?:(?P<s>'(?:[^'\\]|\\.)*')|(?P<n>\d+\.\d+|\d+)|(?P<c>\((?:int|long|float|double|chararray)\))|(?P<id>\$\d+|[A-Za-z_]\w*(?:::\w+)*)|(?P<o>==|!=|<=|>=|[-+*/%<>().,?:=]))")
def toks(s):
    i=0;o=[]
    s=s.strip()
    while i<len(s):
        m=TK.match(s,i)
        if not m: raise Exception('sintaxis: '+s[i:i+30])
        k=m.lastgroup;o.append((k,m.group(k)));i=m.end()
    return o
class P:
    def __init__(s,t,env): s.t,s.i,s.e=t,0,env
    def pk(s,j=0): return s.t[s.i+j] if s.i+j<len(s.t) else (None,None)
    def up(s): return (s.pk()[1] or '').upper()
    def eat(s,v):
        if s.up()!=v: raise Exception(f'se esperaba {v}, hay {s.pk()[1]}')
        s.i+=1
    def tern(s):
        a=s.orr()
        if s.pk()[1]=='?': s.i+=1;b=s.tern();s.eat(':');c=s.tern();return b if a else c
        return a
    def orr(s):
        a=s.andd()
        while s.up()=='OR': s.i+=1;b=s.andd();a=a or b
        return a
    def andd(s):
        a=s.nott()
        while s.up()=='AND': s.i+=1;b=s.nott();a=a and b
        return a
    def nott(s):
        if s.up()=='NOT': s.i+=1;return not s.nott()
        return s.cmp()
    def cmp(s):
        a=s.add();o=s.pk()[1]
        if s.up()=='IS':
            s.i+=1;n=False
            if s.up()=='NOT': n=True;s.i+=1
            s.eat('NULL');return (a is None)!=n
        if s.up()=='MATCHES':
            s.i+=1;b=s.add();return re.fullmatch(b.replace('\\\\','\\'),a) is not None
        if o=='=': raise Exception("mismatched input '='")
        if o in('==','!=','<','>','<=','>='):
            s.i+=1;b=s.add()
            if a is None or b is None: return False
            return {'==':a==b,'!=':a!=b,'<':a<b,'>':a>b,'<=':a<=b,'>=':a>=b}[o] if o in('==','!=') else eval('a'+o+'b')
        return a
    def add(s):
        a=s.mul()
        while s.pk()[1] in('+','-') and s.pk()[0]=='o': o=s.pk()[1];s.i+=1;b=s.mul();a=a+b if o=='+' else a-b
        return a
    def mul(s):
        a=s.un()
        while s.pk()[0]=='o' and s.pk()[1] in('*','/','%'):
            o=s.pk()[1];s.i+=1;b=s.un();a=a*b if o=='*' else div(a,b) if o=='/' else a%b
        return a
    def un(s):
        k,v=s.pk()
        if k=='c':
            s.i+=1;x=s.un();return {'int':int,'long':int,'float':float,'double':float,'chararray':str}[v[1:-1]](x)
        if v=='-' and k=='o': s.i+=1;return -s.un()
        return s.prim()
    def prim(s):
        k,v=s.pk();s.i+=1
        if k=='s': return v[1:-1]
        if k=='n': return float(v) if '.' in v else int(v)
        if v=='(': x=s.tern();s.eat(')');return x
        if k!='id': raise Exception('sintaxis en '+str(v))
        if s.pk()[1]=='(':
            s.i+=1;a=[]
            while s.pk()[1]!=')':
                a.append(s.tern())
                if s.pk()[1]==',': s.i+=1
            s.i+=1
            if v.upper()=='FLATTEN': return ('FLAT',a[0])
            if v not in FN: raise Exception('Could not resolve '+v)
            if v in('SUM','AVG','COUNT','MAX','MIN') and not isinstance(a[0],Bag): raise Exception(f'Could not infer the matching function for {v}')
            return FN[v](*a)
        if v.upper()=='NULL': return None
        x=look(s.e,v)
        if s.pk()[1]=='.': s.i+=1;n=s.pk()[1];s.i+=1;x=proj(x,n)
        return x
def ev(src,env):
    p=P(toks(src),env);r=p.tern()
    if p.i<len(p.t): raise Exception('sobra: '+str(p.t[p.i:]))
    return r
def split(s,sep=','):
    o=[];d=0;q=False;c=''
    for ch in s:
        if ch=="'": q=not q
        if not q: d+=ch in'({';d-=ch in')}'
        if ch==sep and d==0 and not q: o.append(c);c=''
        else: c+=ch
    return o+[c] if c.strip() else o
def gen(names,rows,exprs,setup=None):
    outn=None;out=[]
    for r in rows:
        nn=list(names);rr=list(r)
        if setup: setup(nn,rr)
        combos=[()];cn=[]
        for e in split(exprs):
            m=re.match(r'(.*?)\s+AS\s+([\w:]+)\s*$',e,re.I|re.S);al=None
            if m: e,al=m.group(1),m.group(2).split(':')[0]
            v=ev(e,(nn,rr))
            if isinstance(v,tuple) and v and isinstance(v[0],str) and v[0]=='FLAT':
                v=v[1]
                if isinstance(v,Bag): cn+=[al] if al else [n for n in v.names];combos=[c+x for c in combos for x in v.rows]
                else: g=v if isinstance(v,tuple) else (v,);cn+=[al] if al else (r_group_names if False else [f'c{i}' for i in range(len(g))]);combos=[c+tuple(g) for c in combos]
            else: cn.append(al or e.strip().split('.')[-1].split('::')[-1]);combos=[c+(v,) for c in combos]
        outn=cn;out+=combos
    return outn or [],out
def run(code,files):
    R={};dump=[]
    code=re.sub(r'--[^\n]*','',code)
    for st in split(code,';'):
        st=st.strip()
        if not st: continue
        m=re.match(r'DUMP\s+(\w+)$',st,re.I)
        if m:
            if m.group(1) not in R: raise Exception('Undefined alias: '+m.group(1))
            dump+=[t for t in R[m.group(1)][1]];continue
        m=re.match(r'DESCRIBE\s+(\w+)$',st,re.I)
        if m:
            N,rs=R[m.group(1)];d=[]
            for i,n in enumerate(N):
                b=next((r[i] for r in rs if isinstance(r[i],Bag)),None);d.append(f"{n}: {{({', '.join(b.names)})}}" if b else n)
            dump.append(f"{m.group(1)}: {{{', '.join(d)}}}");continue
        m=re.match(r"STORE\s+(\w+)\s+INTO\s+'.*",st,re.I|re.S)
        if m:
            if m.group(1) not in R: raise Exception('Undefined alias: '+m.group(1))
            dump+=[t for t in R[m.group(1)][1]];continue
        m=re.match(r'(\w+)\s*=\s*(.*)$',st,re.S)
        if not m: raise Exception('sintaxis: '+st)
        n,b=m.groups();u=b.split()[0].upper()
        def rel(x):
            if x not in R: raise Exception('Undefined alias: '+x)
            return R[x]
        if u=='LOAD':
            p=re.search(r"'([^']*)'",b).group(1);a=re.search(r'\bAS\s*\((.*)\)\s*$',b,re.S|re.I);sep=re.search(r"PigStorage\('(.)",b)
            sep=sep.group(1) if sep else '\t'
            fl=[x.strip().split(':') for x in a.group(1).split(',')] if a else None;rows=[]
            for l in files[p]:
                v=l.split(sep) if 'TextLoader' not in b else [l]
                if fl:
                    v=(v+[None]*len(fl))[:len(fl)];o=[]
                    for x,(k,*t) in zip(v,fl):
                        t=t[0].strip() if t else 'chararray'
                        try: o.append(None if x in(None,'') else int(x) if t in('int','long') else float(x) if t in('float','double') else x)
                        except ValueError: o.append(None)
                    v=o
                rows.append(tuple(v))
            R[n]=([k[0].strip() for k in fl] if fl else [],rows)
        elif u=='FILTER':
            m=re.match(r'FILTER\s+(\w+)\s+BY\s+(.*)',b,re.S|re.I);N,rs=rel(m.group(1));R[n]=(N,[r for r in rs if ev(m.group(2),(N,r))])
        elif u=='FOREACH':
            m=re.match(r'FOREACH\s+(\w+)\s+GENERATE\s+(.*)',b,re.S|re.I)
            if m: N,rs=rel(m.group(1));R[n]=gen(N,rs,m.group(2))
            else:
                m=re.match(r'FOREACH\s+(\w+)\s*\{(.*)\}\s*$',b,re.S|re.I);N,rs=rel(m.group(1));pp=[x.strip() for x in m.group(2).split(';') if x.strip()]
                def setup(nn,rr,pp=pp):
                    for l in pp[:-1]:
                        k,e=re.match(r'(\w+)\s*=\s*(.*)',l,re.S).groups();w=e.split()
                        if w[0].upper()=='DISTINCT':
                            v=ev(e[len(w[0]):],(nn,rr));o=[]
                            for x in v.rows:
                                if x not in o:o.append(x)
                            v=Bag(v.names,o)
                        elif w[0].upper()=='FILTER':
                            g=re.match(r'FILTER\s+(\w+)\s+BY\s+(.*)',e,re.S|re.I);v=look((nn,rr),g.group(1));v=Bag(v.names,[x for x in v.rows if ev(g.group(2),(v.names,x))])
                        else: v=ev(e,(nn,rr))
                        nn.append(k);rr.append(v)
                R[n]=gen(N,rs,re.sub(r'^GENERATE\s+','',pp[-1],flags=re.I),setup)
        elif u=='GROUP':
            m=re.match(r'GROUP\s+(\w+)\s+(?:BY\s+(.*)|ALL)',b,re.S|re.I);N,rs=rel(m.group(1));k=re.sub(r'\s+PARALLEL\s+\d+','',m.group(2) or "'all'");d={}
            mul=k.strip().startswith('(') and len(split(k.strip()[1:-1]))>1
            for r in rs:
                g=tuple(ev(x,(N,r)) for x in split(k.strip()[1:-1])) if mul else ev(k,(N,r));d.setdefault(g,[]).append(r)
            R[n]=(['group',m.group(1)],[(g,Bag(N,v)) for g,v in sorted(d.items(),key=lambda x:str(x[0]))])
        elif u=='JOIN':
            m=re.match(r'JOIN\s+(\w+)\s+BY\s+(\w+)(\s+LEFT(?:\s+OUTER)?)?\s*,\s*(\w+)\s+BY\s+(\w+)',b,re.I);a,ka,lf,c,kc=m.groups();NA,ra=rel(a);NC,rc=rel(c);o=[]
            for r in ra:
                h=[s for s in rc if look((NA,r),ka) is not None and look((NA,r),ka)==look((NC,s),kc)]
                o+=[r+s for s in h] or ([r+(None,)*len(NC)] if lf else [])
            R[n]=([a+'::'+x for x in NA]+[c+'::'+x for x in NC],o)
        elif u=='ORDER':
            m=re.match(r'ORDER\s+(\w+)\s+BY\s+(.*)',b,re.S|re.I);N,rs=rel(m.group(1));rs=list(rs)
            for k in reversed(split(m.group(2))): w=k.split();rs.sort(key=lambda r:look((N,r),w[0]),reverse=len(w)>1 and w[1].upper()=='DESC')
            R[n]=(N,rs)
        elif u=='DISTINCT':
            N,rs=rel(b.split()[1]);o=[]
            for r in rs:
                if r not in o:o.append(r)
            R[n]=(N,sorted(o,key=str))
        elif u=='LIMIT': w=b.split();N,rs=rel(w[1]);R[n]=(N,rs[:int(w[2])])
        elif u=='UNION': w=[x.strip() for x in b[5:].split(',')];R[n]=(rel(w[0])[0],[r for x in w for r in rel(x)[1]])
        else: raise Exception('sintaxis: '+st)
    def s(v):
        if v is None: return ''
        if isinstance(v,Bag): return '{'+','.join(s(r) for r in v.rows)+'}'
        if isinstance(v,tuple): return '('+','.join(map(s,v))+')'
        return str(v)
    return '\n'.join(s(t) for t in dump)

if __name__=='__main__':
    import sys,json
    e=json.load(sys.stdin)
    try: print(run(e['codigo'],e['ficheros']))
    except Exception as x: print(x,file=sys.stderr);sys.exit(1)
