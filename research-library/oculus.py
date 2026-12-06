import numpy as np, json, itertools
from pathlib import Path
from scipy.optimize import least_squares
rng=np.random.default_rng(20261206)
R=np.array([[-.4,0],[0,0],[.4,0],[0,.45],[0,-.45]])
def fit(r,z):
    A=2*(r[1:]-r[0]); b=np.sum(r[1:]**2,axis=1)-np.sum(r[0]**2)-z[1:]**2+z[0]**2
    q=np.linalg.lstsq(A,b,rcond=None)[0]
    return least_squares(lambda q: np.linalg.norm(q-r,axis=1)-z,q,max_nfev=50).x
def robust(r,z):
    candidates=[fit(r[list(i)],z[list(i)]) for i in itertools.combinations(range(len(r)),len(r)-1)]
    def score(q):return np.sum(np.sort((np.linalg.norm(q-r,axis=1)-z)**2)[:-1])
    return min(candidates,key=score)
def metrics(q,est):
    return [float(abs(np.linalg.norm(q)-np.linalg.norm(est))/2),float(np.degrees(np.arccos(np.clip(q@est/(np.linalg.norm(q)*np.linalg.norm(est)),-1,1))))]
rows=[]
for trial in range(300):
    a=rng.uniform(-np.pi,np.pi); ds=rng.uniform(.7,2.5,2)
    for wall,(d,angle) in enumerate(zip(ds,[a,a+np.pi/2])):
        q=2*d*np.array([np.cos(angle),np.sin(angle)]); z=np.linalg.norm(q-R,axis=1)+rng.normal(0,.003,len(R)); corrupt=z.copy(); idx=rng.integers(len(R));corrupt[idx]+=rng.choice([-1,1])*rng.uniform(.03,.12)
        for scenario,ranges in [('clean',z),('outlier',corrupt)]:
            for method,fn in [('ordinary',fit),('trimmed',robust)]:
                e=fn(R,ranges);distance,angle_err=metrics(q,e)
                rows.append(dict(trial=trial,wall=wall,scenario=scenario,method=method,distance_error_m=distance,angle_error_deg=angle_err))
summary={}
for sc,me in itertools.product(['clean','outlier'],['ordinary','trimmed']):
    a=np.array([[r['distance_error_m'],r['angle_error_deg']] for r in rows if r['scenario']==sc and r['method']==me]);summary[sc+'_'+me]={'n':len(a),'median_mm':float(np.median(a[:,0])*1000),'p95_mm':float(np.quantile(a[:,0],.95)*1000),'median_deg':float(np.median(a[:,1])),'p95_deg':float(np.quantile(a[:,1],.95)),'joint_success':float(np.mean((a[:,0]<=.02)&(a[:,1]<=2)))}
q=np.array([1.2,1.8]); mirror=q*np.array([1,-1]); assert np.allclose(np.linalg.norm(q-R[:3],axis=1),np.linalg.norm(mirror-R[:3],axis=1));diff=np.linalg.norm(q-R[3])-np.linalg.norm(mirror-R[3]);summary['mirror_example_range_difference_m']=float(diff)
path=Path(__file__).parent; (path/'validation.json').write_text(json.dumps({'summary':summary,'trials':rows},indent=2));print(json.dumps(summary,indent=2))
