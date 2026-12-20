import json
def _opts(opts):
    out=[]
    for i,o in enumerate(opts):
        text,flag=o[0],o[1]; fb=o[2] if len(o)>2 else None
        d={"id":"abcdefgh"[i],"text":text}
        if flag is True: d["correct"]=True
        elif flag: d["errorType"]=flag
        if fb: d["feedback"]=fb
        out.append(d)
    return out
def base(id,skill,dims,d,prompt,hints,sol,qc=None,figure=None):
    if isinstance(hints,str): hints=[hints]
    assert any(h for h in hints), id
    x={"id":id,"skill":skill,"dims":dims,"difficulty":d,"prompt":prompt,"hints":hints,"solution":sol}
    if qc: x["qc"]=[{"expr":a,"equals":b} for a,b in qc]
    if figure: x["figure"]=figure
    return x
def mc(id,skill,dims,d,prompt,opts,hints,sol,qc=None,figure=None):
    x=base(id,skill,dims,d,prompt,hints,sol,qc,figure); x["type"]="mc"; x["options"]=_opts(opts); return x
def inp(id,skill,dims,d,prompt,answer,hints,sol,traps=(),simplest=False,alg=False,form=None,unit=None,qc=None,figure=None):
    x=base(id,skill,dims,d,prompt,hints,sol,qc,figure); x["type"]="input"; x["answer"]=answer
    if traps: x["traps"]=[{"answer":a,"errorType":e,"feedback":f} for a,e,f in traps]
    if simplest: x["requireSimplest"]=True
    if alg: x["answerKind"]="alg"
    if form: x["form"]=form
    if unit: x["unit"]=unit
    return x
def btw(id,skill,dims,d,prompt,radicand,hints,sol):
    x=base(id,skill,dims,d,prompt,hints,sol); x["type"]="between"; x["radicand"]=radicand; return x
def fs(id,skill,d,prompt,given,asked,concept,opts,hints,sol,noise=None,figure=None):
    x=base(id,skill,["ilkAdim"],d,prompt,hints,sol,None,figure); x["type"]="firststep"
    x.update(given=given,asked=asked,concept=concept,options=_opts(opts))
    if noise: x["noise"]=noise
    return x
def det(id,skill,d,prompt,steps,wrong,et,expl,fixed,hints,sol,figure=None):
    x=base(id,skill,["hataFark"],d,prompt,hints,sol,None,figure); x["type"]="detective"
    x.update(steps=steps,wrongStep=wrong,errorType=et,explanation=expl,fixed=fixed); return x
def why(id,rule,title,need,logic,visual,check,when,whenNot,recognize,mis,tool=None):
    x=dict(id=id,rule=rule,title=title,need=need,logic=logic,visual=visual,check=check,when=when,whenNot=whenNot,recognize=recognize,misconceptions=mis)
    if tool: x["tool"]=tool
    return x
def skill(id,unit,title,short,kaz,text,requires=(),note=None,why=None):
    x=dict(id=id,unit=unit,title=title,short=short,kazanim=kaz,kazanimText=text,requires=list(requires))
    if note: x["note"]=note
    if why: x["whyCards"]=why
    return x
def W(do,why_): return {"do":do,"why":why_}
def lesson(id,skill_,title,hook,recall,rule_why,summary,worked,independent,detective,transfer,alternatives,firstStep,explore=None,together=None,minutes="3 parça × 5–10 dk"):
    x=dict(id=id,skill=skill_,title=title,minutes=minutes,hook=hook,recall=recall,rule={"whyCard":rule_why,"summary":summary},
           worked=worked,firstStep=firstStep,independent=independent,detective=detective,transfer=transfer,alternatives=alternatives)
    if explore: x["explore"]=explore
    if together: x["together"]=together
    return x
def alt(mode,title,body,tool=None):
    x={"mode":mode,"title":title,"body":body}
    if tool: x["tool"]=tool
    return x
def write(unit,skills,whys,lessons,items):
    json.dump({"unit":unit,"skills":skills,"whyCards":whys,"lessons":lessons,"items":items},open(f"/home/claude/ela-atolye/src/content/units/{unit['order']:02d}-{unit['id']}.json","w"),ensure_ascii=False,indent=1)

# ---------- sözel dersler için kısa yardımcılar ----------
def _wr(w):
    if isinstance(w,str): return (w,"kavramsal")
    return w
def q(id,skill,d,prompt,right,wrongs,hint,sol,dims=("kavram",),figure=None,rfb=None):
    """Tek doğru cevaplı çoktan seçmeli. wrongs: 'metin' ya da (metin, hataTürü, geribildirim)."""
    opts=[(right,True,rfb)]+[_wr(w) for w in wrongs]
    hints=hint if isinstance(hint,list) else [hint]
    return mc(id,skill,list(dims),d,prompt,opts,hints,sol,figure=figure)
def ordr(id,skill,d,prompt,values,hint,sol,label=None):
    hints=hint if isinstance(hint,list) else [hint]
    x=base(id,skill,["kavram","gerekce"],d,prompt,hints,sol); x["type"]="order"; x["values"]=values; x["textual"]=True
    if label: x["orderLabel"]=label
    return x
def txt(id,skill,d,prompt,answer,hint,sol,accept=(),traps=(),dims=("islem",)):
    hints=hint if isinstance(hint,list) else [hint]
    x=base(id,skill,list(dims),d,prompt,hints,sol); x["type"]="input"; x["answer"]=answer; x["answerKind"]="text"
    if accept: x["accept"]=list(accept)
    if traps: x["traps"]=[{"answer":a,"errorType":e,"feedback":f} for a,e,f in traps]
    return x
def U(id,title,short,code,order,subject): return {"id":id,"title":title,"short":short,"code":code,"order":order,"subject":subject}
def P(*pairs): return [{"a":a,"b":b} for a,b in pairs]
def vlesson(id,skill_,title,hook,recall,rule_why,summary,worked,independent,detective,transfer,alternatives,firstStep):
    return lesson(id,skill_,title,hook,recall,rule_why,summary,worked,independent,detective,transfer,alternatives,firstStep,minutes="2–3 parça × 5–10 dk")
def write2(unit,skills,whys,lessons,items,pairs=()):
    import os
    d=f"/home/claude/ela-atolye/src/content/units"
    json.dump({"unit":unit,"skills":skills,"whyCards":whys,"lessons":lessons,"items":items,"pairs":list(pairs)},open(f"{d}/{unit['subject']}-{unit['order']:02d}-{unit['id']}.json","w"),ensure_ascii=False,indent=1)
