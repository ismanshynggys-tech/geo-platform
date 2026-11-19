# Post-process Piper narration chunks: trim, Praat pitch rise on questions, emphasis on answers,
# assemble per-scene WAVs with the pauses from script.json and write timings.json.
# Run from a folder holding script.json, with raw chunks in ../piper/raw/ (see voice_piper.py).
import json, numpy as np, soundfile as sf, parselmouth
from parselmouth.praat import call
FS=22050
d=json.load(open("script.json"))
def trim(x, thr_db=-42):
    env=np.convolve(np.abs(x), np.ones(220)/220, mode="same")
    ref=env.max(); thr=ref*10**(thr_db/20)
    idx=np.where(env>thr)[0]
    a=max(idx[0]-int(0.03*FS),0); b=min(idx[-1]+int(0.06*FS),len(x))
    return x[a:b]
def manip(x, kind):
    snd=parselmouth.Sound(x, FS)
    m=call(snd,"To Manipulation",0.01,70,300)
    pt=call(m,"Extract pitch tier")
    dur=snd.get_total_duration()
    if kind=="question":
        n=int(call(pt,"Get number of points"))
        tend=call(pt,"Get time from index",n)
        t0=max(tend-0.7,0)
        f_start=call(pt,"Get value at time",t0)
        med=call(pt,"Get mean (points)",0,dur)
        base=max(f_start, med*0.95)
        call(pt,"Remove points between",t0+0.001,dur)
        for k in range(1,9):
            tt=t0+0.7*k/8
            call(pt,"Add point",tt, base*(1+0.28*(k/8)**1.3))
    elif kind=="answer":
        call(pt,"Multiply frequencies", 0, dur, 1.07)
        dt=call("Create DurationTier","d",0,dur); call(dt,"Add point",0,1.06); call(dt,"Add point",dur,1.06)
        call([m,dt],"Replace duration tier")
    call([m,pt],"Replace pitch tier")
    out=call(m,"Get resynthesis (overlap-add)")
    return out.values[0]
timings={}
for scene, items in d.items():
    buf=[]; t=0.0; tl=[]
    for it in items:
        if "pause" in it:
            n=int(it["pause"]*FS); buf.append(np.zeros(n)); t+=n/FS; continue
        x,_=sf.read(f"../piper/raw/{it['id']}.wav"); x=trim(x.astype(np.float64))
        x=x/ (np.sqrt(np.mean(x**2))+1e-9) * 10**(-22/20)   # level match each chunk
        if it["kind"] in ("question","answer"): x=manip(x,it["kind"])
        if it["kind"]=="answer": x*=10**(1.5/20)
        tl.append({"id":it["id"],"start":round(t,3),"end":round(t+len(x)/FS,3),"sub":it["sub"],"kind":it["kind"],"say":it["say"]})
        buf.append(x); t+=len(x)/FS
    y=np.concatenate(buf); y=y/np.abs(y).max()*0.89
    sf.write(f"out_piper/vo_{scene}.wav", y, FS)
    timings[scene]={"duration":round(len(y)/FS,3),"chunks":tl}
    print(scene, round(len(y)/FS,2))
json.dump(timings, open("out_piper/timings.json","w"), ensure_ascii=False, indent=1)
