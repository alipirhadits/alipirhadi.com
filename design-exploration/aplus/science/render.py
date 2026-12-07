"""Offline VTK studio renders; actual fields and conceptual geometry stay separate."""
from pathlib import Path
import os,json,math
import numpy as np
import pyvista as pv
from PIL import Image
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import imageio.v2 as imageio

ROOT=Path(__file__).resolve().parents[3];DATA=ROOT/'.local/aplus-data';ASSETS=Path(__file__).resolve().parents[1]/'assets';ASSETS.mkdir(exist_ok=True)
pv.OFF_SCREEN=True
BAR=dict(color='white',title_font_size=20,label_font_size=16,width=.38,height=.065,position_x=.06,position_y=.04,n_labels=4,fmt='%.2f',vertical=False)

def studio(dark=False,size=(1800,1100)):
    p=pv.Plotter(off_screen=True,window_size=size,lighting='none')
    p.set_background('#102031' if dark else '#e8eef0')
    for pos,intensity,color in [((1,-4,8),1.1,'#fff4e5'),((-4,1,4),.55,'#bee9ff'),((3,5,7),.8,'#e2f4ff')]:
        p.add_light(pv.Light(position=pos,focal_point=(2,1,1),color=color,intensity=intensity,light_type='scene light'))
    p.enable_anti_aliasing('ssaa')
    return p

def metal(p,mesh,color='#677f8b',opacity=1,**kw):
    return p.add_mesh(mesh,color=color,pbr=True,metallic=.45,roughness=.37,smooth_shading=True,opacity=opacity,**kw)

def save(p,name):
    p.screenshot(str(ASSETS/(name+'.png')))
    im=Image.open(ASSETS/(name+'.png')).convert('RGB');im.save(ASSETS/(name+'.webp'),quality=91,method=6)
    im.resize((900,550),Image.Resampling.LANCZOS).save(ASSETS/(name+'-900.webp'),quality=85,method=6)
    p.close();print('Rendered '+name,flush=True)

def frame(p,bounds,color='#829eaf'):
    p.add_mesh(pv.Box(bounds=bounds).outline(),color=color,line_width=1.2,opacity=.55)

def flow_scene(size=(1800,1100),section=False):
    d=np.load(DATA/'flow.npz');x,y=d['x'],d['y'];X,Y=np.meshgrid(x,y);speed=np.hypot(d['ux'],d['uy']);mask=d['mask']
    p=studio(True,size)
    # A numerically solved 2D field, shown in a spanwise extrusion. Not a 3D CFD solution.
    points=np.c_[X.ravel(),np.full(X.size,2.08),Y.ravel()+1.5];cells=[];ny,nx=mask.shape
    for j in range(ny-1):
        for i in range(nx-1):
            if mask[j:j+2,i:i+2].all():cells.extend([4,j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i])
    surface=pv.PolyData(points,np.array(cells));surface['speed']=speed.ravel()
    clim=[0,float(speed[mask].max())]
    p.add_mesh(surface,scalars='speed',cmap='turbo',clim=clim,opacity=.56 if section else .14,show_scalar_bar=False,lighting=False)
    xx=np.linspace(0,6,140);span=np.linspace(0,2,20);XX,SS=np.meshgrid(xx,span,indexing='ij')
    for sign in [-1,1]:
        ZZ=1.5+sign*(1.25-.32*np.exp(-((XX-3)/1.05)**2))
        shell=pv.StructuredGrid(XX,SS,ZZ)
        metal(p,shell.extract_surface(),color='#758f9d',opacity=.17 if sign==1 else .55)
        p.add_mesh(shell.extract_surface().extract_all_edges(),color='#93b8c8',opacity=.18,line_width=.5)
    for cx,cy,r in d['obstacles']:
        metal(p,pv.Cylinder(center=(cx,1,cy+1.5),direction=(0,1,0),radius=r,height=2.0,resolution=96),color='#c1d1d8')
        for yy in [0,2]:metal(p,pv.Tube(pointa=(cx,yy-.015,cy+1.5),pointb=(cx,yy+.015,cy+1.5),radius=r*1.025,n_sides=96),color='#4d7185')
    traces=[d[k] for k in d.files if k.startswith('trace_')]
    for yy in ([.13,.75,1.4,1.93] if not section else [.1,1.93]):
        for i,tr in enumerate(traces):
            if i%2 and not section:continue
            line=pv.lines_from_points(np.c_[tr[:,0],np.full(len(tr),yy),tr[:,1]+1.5]);line['speed']=tr[:,2]
            p.add_mesh(line.tube(radius=.008 if not section else .011,n_sides=7),scalars='speed',cmap='turbo',clim=clim,show_scalar_bar=False,ambient=.3,specular=.4)
    p.add_scalar_bar(title='Speed / mean inlet speed',mapper=p.mapper,**BAR)
    frame(p,(0,6,0,2,.25,2.75))
    p.camera_position=[(9,-10,7.2),(3,.9,1.5),(0,0,1)] if not section else [(7,-10,8),(3,1,1.5),(0,0,1)]
    p.camera.zoom(1.25 if not section else 1.18)
    return p,traces

scene,traces=flow_scene();save(scene,'flow-hero')
scene,_=flow_scene(section=True);save(scene,'flow-section')

# 2D plane-stress CST solution, extruded through the declared thickness for display.
d=np.load(DATA/'fem.npz');points=d['points'];tri=d['triangles'];u=d['displacement'];vm=d['von_mises']/1e6
scale=25.;deformation=2000.;p=studio(False)
original=np.c_[points*scale,np.zeros(len(points))];deformed=np.c_[(points+deformation*u)*scale,np.full(len(points),.22)]
mesh=pv.PolyData(deformed,np.c_[np.full(len(tri),3),tri].ravel());mesh.cell_data['vm']=vm
side=mesh.extrude((0,0,-.22),capping=False);metal(p,side.extract_surface(),color='#507083')
p.add_mesh(mesh,scalars='vm',cmap='plasma',show_edges=True,edge_color='#44526d',line_width=.3,show_scalar_bar=True,scalar_bar_args={**BAR,'color':'#18313c','title':'Element von Mises stress [MPa]'},smooth_shading=False)
ghost=pv.PolyData(original,np.c_[np.full(len(tri),3),tri].ravel());p.add_mesh(ghost.extract_feature_edges(boundary_edges=True,feature_edges=False,manifold_edges=False),color='#5e7c8b',line_width=1.1)
metal(p,pv.Box(bounds=(-.18,-.03,-.08,3.08,-.12,.38)),color='#526977')
p.add_text('Independent plane-stress FEM demo | deformation x2000',position=(55,1020),font_size=15,color='#284554')
p.camera_position=[(8,-6,8),(3,1.5,0),(0,1,0)];p.camera.zoom(1.05);save(p,'fem-stress')

# Layered steady conduction, numerically solved in 2D and extruded for viewing.
d=np.load(DATA/'thermal.npz');x,z,T=d['x'],d['z'],d['T'];X,Z=np.meshgrid(x,z,indexing='ij');p=studio(True)
for yy in [0,.8]:
    mesh=pv.StructuredGrid(X,np.full_like(X,yy),Z);mesh['T']=T.T.ravel(order='F')
    p.add_mesh(mesh,scalars='T',cmap='inferno',clim=[0,1],lighting=False,show_scalar_bar=False)
for zz in [0,.3,.65,1]:
    ix=np.linspace(0,3,181);ss=np.linspace(0,.8,20);XX,SS=np.meshgrid(ix,ss,indexing='ij');tt=np.array([np.interp(zz,z,T[:,i]) for i in range(len(ix))]);mesh=pv.StructuredGrid(XX,SS,np.full_like(XX,zz));mesh['T']=np.repeat(tt[:,None],len(ss),axis=1).ravel(order='F')
    p.add_mesh(mesh,scalars='T',cmap='inferno',clim=[0,1],show_scalar_bar=False,opacity=1 if zz==1 else .55)
    frame(p,(0,3,0,.8,zz-.001,zz+.001),color='#b1a9bf')
p.add_scalar_bar(title='Dimensionless temperature T*',mapper=p.mapper,**BAR)
p.camera_position=[(5,-4,3.6),(1.5,.35,.5),(0,0,1)];p.camera.zoom(1.35);save(p,'thermal-field')

# Conceptual civil assembly: new generic geometry, no field or pavement performance claim.
rng=np.random.default_rng(42);p=studio(False)
layers=[(0,.35,'#a7aaa2'),(.38,.78,'#84735f'),(.81,1.06,'#3b4853'),(1.09,1.24,'#182b3a')]
for a,b,color in layers:metal(p,pv.Box(bounds=(0,6,0,3,a,b)),color=color)
for i in range(240):
    xx=rng.uniform(.06,5.94);zz=rng.uniform(.42,.74);r=rng.uniform(.025,.055)
    grain=pv.Icosphere(radius=r,nsub=1,center=(xx,-.012,zz));p.add_mesh(grain,color=rng.choice(['#c3b3a1','#675f54','#9c9587']),smooth_shading=False)
for xx in np.linspace(0,6,55):p.add_mesh(pv.Line((xx,0,1.248),(xx,3,1.248)),color='#58bfc9',line_width=.65,opacity=.65)
for yy in np.linspace(0,3,29):p.add_mesh(pv.Line((0,yy,1.249),(6,yy,1.249)),color='#58bfc9',line_width=.65,opacity=.65)
for yy in [1.1,1.85]:
    metal(p,pv.Cylinder(center=(3.1,yy,1.71),direction=(0,1,0),radius=.45,height=.42,resolution=96),color='#1f2b33')
    metal(p,pv.Cylinder(center=(3.1,yy-.22,1.71),direction=(0,1,0),radius=.22,height=.03,resolution=64),color='#b4c2c8')
p.camera_position=[(8,-7,6),(3,1.4,.8),(0,0,1)];p.camera.zoom(1.3);save(p,'pavement-assembly')

# New procedural irregular grains; no stored-product data or physical packing result.
p=studio(True);centers=[]
for trial in range(45000):
    r=rng.uniform(.15,.23);c=rng.uniform([r,r,r],[3-r,2.4-r,2.65-r])
    if not centers or np.all(np.linalg.norm(np.array([a for a,ar in centers])-c,axis=1)>r+np.array([ar for a,ar in centers])+.004):centers.append((c,r))
    if len(centers)>=220:break
for i,(c,r) in enumerate(centers):
    grain=pv.Icosphere(radius=r,nsub=2).scale(rng.uniform(.75,1.,3),inplace=False).rotate_x(rng.uniform(0,180),inplace=False).rotate_y(rng.uniform(0,180),inplace=False).translate(c,inplace=False)
    grain.points=c+(grain.points-c)*(.9+.065*np.sin((grain.points[:,0:1]-c[0])*29+i)*np.cos((grain.points[:,2:3]-c[2])*23));p.add_mesh(grain,color=['#b5cbd0','#6d9ba6','#d0bd90','#7a9aa8'][i%4],pbr=True,metallic=.05,roughness=.7,smooth_shading=True,specular=.12)
    if i%12==0:p.add_mesh(grain.extract_all_edges(),color='#9ee1df',opacity=.65,line_width=.45)
metal(p,pv.Box(bounds=(-.08,3.08,-.08,2.48,-.15,-.02)),color='#405d6f');frame(p,(0,3,0,2.4,0,2.65))
p.camera_position=[(5,-5,4.4),(1.5,1.2,1.2),(0,0,1)];p.camera.zoom(1.05);save(p,'porous-geometry')

# Conceptual test fixture, independently constructed for discipline illustration.
p=studio(False);metal(p,pv.Box(bounds=(-1.4,1.4,-.9,.9,0,.12)),color='#596f7c')
metal(p,pv.Cylinder(center=(0,0,1.45),direction=(0,0,1),radius=.57,height=2.4,resolution=96),color='#a5c6d2',opacity=.22)
for zz in [.23,2.65]:
    metal(p,pv.Cylinder(center=(0,0,zz),direction=(0,0,1),radius=.75,height=.12,resolution=96),color='#758c99')
    for a in np.linspace(0,2*np.pi,8,endpoint=False):metal(p,pv.Cylinder(center=(.63*np.cos(a),.63*np.sin(a),zz+.09),direction=(0,0,1),radius=.045,height=.07,resolution=6),color='#c1cbd0')
for xx,yy in [(-.84,-.6),(.84,-.6),(-.84,.6),(.84,.6)]:metal(p,pv.Cylinder(center=(xx,yy,1.5),direction=(0,0,1),radius=.045,height=2.7,resolution=24),color='#859ba6')
for zz in [.65,1.2,1.8,2.3]:
    metal(p,pv.Cylinder(center=(.69,0,zz),direction=(1,0,0),radius=.055,height=.32,resolution=24),color='#a79873')
    metal(p,pv.Box(bounds=(.86,1.12,-.1,.1,zz-.09,zz+.09)),color='#243d50')
for zz in np.linspace(.38,2.45,22):metal(p,pv.Cylinder(center=(0,0,zz),direction=(0,0,1),radius=.44,height=.018,resolution=48),color='#547d8d',opacity=.55)
p.camera_position=[(4,-5,3.7),(0,0,1.35),(0,0,1)];p.camera.zoom(.95);save(p,'experimental-fixture')

# Meaningful scientific plot: computed 1D conduction verification, not measurements.
d=np.load(DATA/'verification.npz');plt.rcParams.update({'font.family':'DejaVu Sans','font.size':13,'axes.spines.top':False,'axes.spines.right':False})
fig,ax=plt.subplots(1,2,figsize=(14.4,8.8),dpi=125);fig.patch.set_facecolor('#f3f6f5')
for a in ax:a.set_facecolor('#f3f6f5');a.grid(color='#d9e2e3',lw=.6);a.tick_params(colors='#344e60');a.spines['left'].set_color('#94a9b1');a.spines['bottom'].set_color('#94a9b1')
ax[0].plot(d['analytical'],d['z'],color='#163f59',lw=2.7,label='Series-resistance solution')
ax[0].plot(d['numerical'][::8],d['z'][::8],'o',ms=5,mfc='#efc173',mec='#946734',label='Discrete conduction solution')
ax[0].set(xlabel='Dimensionless temperature T*',ylabel='Normalized thickness z',title='Benchmark agreement')
ax[0].legend(frameon=False,fontsize=10,loc='lower right')
ax[1].loglog(d['grid_sizes'],d['errors'],'o-',color='#137c87',lw=2.4,ms=8)
ax[1].set(xlabel='Grid nodes through thickness',ylabel='Relative L2 error',title='Grid refinement check')
fig.suptitle('INDEPENDENT NUMERICAL VERIFICATION',x=.07,y=.95,ha='left',fontsize=14,color='#137c87',fontweight='bold');fig.text(.07,.04,'Analytical benchmark and independently computed values. No experimental observations are plotted.',fontsize=10,color='#4f6570')
fig.subplots_adjust(left=.08,right=.96,bottom=.15,top=.82,wspace=.31);fig.savefig(ASSETS/'verification-plot.png');plt.close(fig)
im=Image.open(ASSETS/'verification-plot.png').convert('RGB')
im.save(ASSETS/'verification-plot.webp',quality=93);im.resize((900,550),Image.Resampling.LANCZOS).save(ASSETS/'verification-plot-900.webp',quality=87)
print('Rendered verification-plot',flush=True)

if os.environ.get('MAKE_VIDEO','1')=='1':
    p,traces=flow_scene(size=(1280,720));selected=traces[::3];positions=[]
    for i,tr in enumerate(selected):
        for yy in [.15,.8,1.45,1.9]:positions.append([*tr[(i*47)%len(tr),:1],yy,tr[(i*47)%len(tr),1]+1.5])
    cloud=pv.PolyData(np.array(positions));p.add_mesh(cloud,color='#ffffff',point_size=7,render_points_as_spheres=True,ambient=1)
    writer=imageio.get_writer(ASSETS/'flow-tracers.mp4',fps=12,codec='libx264',quality=7,macro_block_size=8,output_params=['-movflags','+faststart','-pix_fmt','yuv420p'])
    try:
        for frame_index in range(60):
            pts=[]
            for i,tr in enumerate(selected):
                for yy in [.15,.8,1.45,1.9]:
                    j=(i*47+frame_index*7)%len(tr);pts.append([tr[j,0],yy,tr[j,1]+1.5])
            cloud.points=np.array(pts);p.render();writer.append_data(p.screenshot(return_img=True))
    finally:writer.close();p.close()
    print('Rendered 5-second computed steady-field tracer animation',flush=True)

(ASSETS/'renderer.json').write_text(json.dumps({'pyvista':pv.__version__,'matplotlib':matplotlib.__version__,'renderSize':[1800,1100],'animation':[1280,720,12,60]},indent=2)+'\n')

