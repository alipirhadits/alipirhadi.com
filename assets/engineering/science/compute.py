"""Independent generic demonstrations. No owner research inputs are read.
Run from repository root with the isolated scientific Python environment.
"""
from pathlib import Path
import json,sys
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
from scipy.spatial import Delaunay
from scipy.interpolate import RegularGridInterpolator

ROOT=Path(__file__).resolve().parents[3]
OUT=ROOT/'.local/aplus-data';OUT.mkdir(parents=True,exist_ok=True)
SCI=Path(__file__).resolve().parent

def graph_solve(mask,k,left=None,right=None,bottom=None,top=None,dx=1.,dy=1.):
    ny,nx=mask.shape
    fixed=np.full(mask.shape,np.nan)
    if left is not None:fixed[:,0]=left
    if right is not None:fixed[:,-1]=right
    if bottom is not None:fixed[0,:]=bottom
    if top is not None:fixed[-1,:]=top
    fixed[~mask]=np.nan
    free=mask&np.isnan(fixed);ids=np.full(mask.shape,-1,dtype=int);ids[free]=np.arange(free.sum())
    rows=[];cols=[];vals=[];b=np.zeros(free.sum())
    for j,i in zip(*np.where(free)):
        n=ids[j,i];diag=0.
        for dj,di,c in [(0,-1,dy/dx),(0,1,dy/dx),(-1,0,dx/dy),(1,0,dx/dy)]:
            jj,ii=j+dj,i+di
            if jj<0 or ii<0 or jj>=ny or ii>=nx or not mask[jj,ii]:continue
            w=c*2*k[j,i]*k[jj,ii]/(k[j,i]+k[jj,ii]);diag+=w
            if free[jj,ii]:rows.append(n);cols.append(ids[jj,ii]);vals.append(-w)
            else:b[n]+=w*fixed[jj,ii]
        rows.append(n);cols.append(n);vals.append(diag)
    A=coo_matrix((vals,(rows,cols)),shape=(len(b),len(b))).tocsr()
    q=spsolve(A,b);out=fixed.copy();out[free]=q
    residual=np.linalg.norm(A@q-b)/max(np.linalg.norm(b),1e-30)
    return out,float(residual),int(len(b))

obstacles=np.array([[2.25,.32,.29],[3.28,-.34,.26],[4.22,.28,.23]])
def wall(x):return 1.25-.32*np.exp(-((x-3.0)/1.05)**2)
def flow(nx,ny):
    x=np.linspace(0,6,nx);y=np.linspace(-1.5,1.5,ny);X,Y=np.meshgrid(x,y);dx=x[1]-x[0];dy=y[1]-y[0]
    mask=np.abs(Y)<wall(X)
    for cx,cy,r in obstacles:mask&=(X-cx)**2+(Y-cy)**2>r*r
    phi,res,n=graph_solve(mask,np.ones_like(X),left=0.,right=1.,dx=dx,dy=dy)
    ux=np.zeros_like(X);uy=np.zeros_like(X)
    for j,i in zip(*np.where(mask)):
        il=i-1 if i>0 and mask[j,i-1] else i;ir=i+1 if i+1<nx and mask[j,i+1] else i
        jb=j-1 if j>0 and mask[j-1,i] else j;jt=j+1 if j+1<ny and mask[j+1,i] else j
        ux[j,i]=(phi[j,ir]-phi[j,il])/((ir-il)*dx) if ir!=il else 0
        uy[j,i]=(phi[jt,i]-phi[jb,i])/((jt-jb)*dy) if jt!=jb else 0
    inlet=np.where(mask[:,0]&mask[:,1])[0];outlet=np.where(mask[:,-1]&mask[:,-2])[0]
    qin=np.sum(phi[inlet,1])*dy/dx;qout=np.sum(1-phi[outlet,-2])*dy/dx
    mean=qin/(len(inlet)*dy)
    metrics={'grid':[nx,ny],'unknowns':n,'relative_linear_residual':res,'inlet_flux':float(qin),'outlet_flux':float(qout),'relative_flux_imbalance':float(abs(qin-qout)/qin),'mean_inlet_gradient':float(mean)}
    return x,y,mask,phi,ux/mean,uy/mean,metrics

coarse=flow(181,91);fine=flow(301,151)
x,y,mask,phi,ux,uy,fm=fine
fm['inlet_flux_change_from_coarse']=float(abs(fm['inlet_flux']-coarse[-1]['inlet_flux'])/fm['inlet_flux'])
U=RegularGridInterpolator((y,x),ux,bounds_error=False,fill_value=0.)
V=RegularGridInterpolator((y,x),uy,bounds_error=False,fill_value=0.)
def vel(p):return np.array([U((p[1],p[0])).item(),V((p[1],p[0])).item()])
def inside(p):
    return .015<p[0]<5.99 and abs(p[1])<wall(p[0])-.015 and all((p[0]-a)**2+(p[1]-b)**2>(r+.012)**2 for a,b,r in obstacles)
traces=[]
for seed in np.linspace(-1.1,1.1,35):
    p=np.array([.035,seed]);pts=[]
    for step in range(950):
        if not inside(p):break
        u=vel(p);pts.append([*p,float(np.linalg.norm(u))]);dt=.012
        k1=u;k2=vel(p+.5*dt*k1);k3=vel(p+.5*dt*k2);k4=vel(p+dt*k3)
        p=p+dt*(k1+2*k2+2*k3+k4)/6
    if len(pts)>15:traces.append(np.array(pts))
np.savez_compressed(OUT/'flow.npz',x=x,y=y,mask=mask,phi=phi,ux=ux,uy=uy,obstacles=obstacles,**{'trace_'+str(i):p for i,p in enumerate(traces)})

def fem(nx=90,ny=44,hole=True):
    L=.24;H=.12;r=.023;cx=.12;cy=.06;E=70e9;nu=.3;thickness=.008;traction=1e6
    xx,yy=np.meshgrid(np.linspace(0,L,nx+1),np.linspace(0,H,ny+1));points=np.c_[xx.ravel(),yy.ravel()]
    if hole:
        points=points[np.linalg.norm(points-[cx,cy],axis=1)>r*1.13]
        for scale in [1,1.13,1.35,1.65,2.05]:
            a=np.linspace(0,2*np.pi,96,endpoint=False);points=np.vstack([points,np.c_[cx+r*scale*np.cos(a),cy+r*scale*np.sin(a)]])
    tri=Delaunay(points).simplices
    if hole:tri=tri[np.linalg.norm(points[tri].mean(axis=1)-[cx,cy],axis=1)>r]
    D=E/(1-nu*nu)*np.array([[1,nu,0],[nu,1,0],[0,0,(1-nu)/2]])
    rows=[];cols=[];vals=[];Bs=[];areas=[];dofs=[]
    for el in tri:
        a,b,c=points[el];ab=b-a;ac=c-a;twice=ab[0]*ac[1]-ab[1]*ac[0];A=abs(twice)/2
        b1,b2,b3=b[1]-c[1],c[1]-a[1],a[1]-b[1];c1,c2,c3=c[0]-b[0],a[0]-c[0],b[0]-a[0]
        B=np.array([[b1,0,b2,0,b3,0],[0,c1,0,c2,0,c3],[c1,b1,c2,b2,c3,b3]])/twice
        ke=thickness*A*(B.T@D@B);dd=np.array([[2*i,2*i+1] for i in el]).ravel()
        rows.extend(np.repeat(dd,6));cols.extend(np.tile(dd,6));vals.extend(ke.ravel());Bs.append(B);areas.append(A);dofs.append(dd)
    K=coo_matrix((vals,(rows,cols)),shape=(2*len(points),)*2).tocsr();F=np.zeros(2*len(points))
    right=np.where(np.isclose(points[:,0],L))[0];right=right[np.argsort(points[right,1])]
    for a,b in zip(right[:-1],right[1:]):F[2*a]+=traction*thickness*(points[b,1]-points[a,1])/2;F[2*b]+=traction*thickness*(points[b,1]-points[a,1])/2
    fixed=np.r_[2*np.where(np.isclose(points[:,0],0))[0],2*np.argmin(np.linalg.norm(points,axis=1))+1]
    free=np.setdiff1d(np.arange(len(F)),fixed);u=np.zeros_like(F);u[free]=spsolve(K[free][:,free],F[free])
    sigma=np.array([D@B@u[dd] for B,dd in zip(Bs,dofs)])
    vm=np.sqrt(sigma[:,0]**2-sigma[:,0]*sigma[:,1]+sigma[:,1]**2+3*sigma[:,2]**2)
    residual=np.linalg.norm((K@u-F)[free])/np.linalg.norm(F[free]);reactions=(K@u-F)[fixed]
    rx=np.sum((K@u-F)[2*np.where(np.isclose(points[:,0],0))[0]])
    metrics={'nodes':len(points),'triangles':len(tri),'E_Pa':E,'nu':nu,'thickness_m':thickness,'traction_Pa':traction,'dimensions_m':[L,H],'hole_radius_m':r if hole else None,'relative_linear_residual':float(residual),'relative_force_imbalance':float(abs(rx+sum(F))/sum(F)),'max_displacement_m':float(np.linalg.norm(u.reshape(-1,2),axis=1).max()),'max_element_von_mises_Pa':float(vm.max())}
    return points,tri,u.reshape(-1,2),sigma,vm,metrics
patch=fem(16,8,False)
patch_error=float(np.max(np.abs(patch[3]-[1e6,0,0]))/1e6)
fp,ft,fu,fs,fvm,fem_metrics=fem()
fem_metrics['uniform_tension_patch_relative_stress_error']=patch_error
np.savez_compressed(OUT/'fem.npz',points=fp,triangles=ft,displacement=fu,stress=fs,von_mises=fvm)

def thermal(nx,ny,uniform=False):
    x=np.linspace(0,3,nx);z=np.linspace(0,1,ny);X,Z=np.meshgrid(x,z);k=np.where(Z<.3,.6,np.where(Z<.65,3.,1.))
    top=np.ones(nx) if uniform else .12+.88*np.exp(-((x-1.5)/.42)**2)
    T,res,n=graph_solve(np.ones_like(X,dtype=bool),k,bottom=0.,top=top,dx=x[1]-x[0],dy=z[1]-z[0])
    dz=z[1]-z[0];dx=x[1]-x[0]
    kb=2*k[0]*k[1]/(k[0]+k[1]);kt=2*k[-1]*k[-2]/(k[-1]+k[-2]);qb=np.sum(kb*(T[1]-T[0]))*dx/dz;qt=np.sum(kt*(T[-1]-T[-2]))*dx/dz
    analytical=(np.minimum(z,.3)/.6+np.clip(z-.3,0,.35)/3+np.clip(z-.65,0,.35))/(.3/.6+.35/3+.35)
    met={'grid':[nx,ny],'unknowns':n,'relative_linear_residual':res,'relative_heat_balance_error':float(abs(qb-qt)/qt)}
    if uniform:met['relative_L2_error_1D_solution']=float(np.linalg.norm(T[:,nx//2]-analytical)/np.linalg.norm(analytical))
    return x,z,T,k,analytical,met
bench=[thermal(2,n,True) for n in [31,61,121,241]]
tx,tz,T,k,analytical,tm=thermal(181,101)
np.savez_compressed(OUT/'thermal.npz',x=tx,z=tz,T=T,k=k)
np.savez_compressed(OUT/'verification.npz',z=bench[-1][1],numerical=bench[-1][2][:,0],analytical=bench[-1][4],grid_sizes=[31,61,121,241],errors=[b[-1]['relative_L2_error_1D_solution'] for b in bench])

assert fm['relative_flux_imbalance']<1e-8 and fm['relative_linear_residual']<1e-8
assert fem_metrics['relative_force_imbalance']<1e-7 and patch_error<1e-7
assert tm['relative_heat_balance_error']<1e-8
assert bench[-1][-1]['relative_L2_error_1D_solution']<bench[0][-1]['relative_L2_error_1D_solution']
metrics={'flow':fm,'fem':fem_metrics,'thermal':tm,'thermal_1D_checks':[b[-1] for b in bench],'tracer_count':len(traces),'software':{'python':sys.version.split()[0],'numpy':np.__version__}}
import scipy
metrics['software']['scipy']=scipy.__version__
(SCI/'verification.json').write_text(json.dumps(metrics,indent=2)+'\n',encoding='utf-8')
print(json.dumps(metrics,indent=2))
