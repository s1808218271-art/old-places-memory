import bpy, os, math
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
def material(name,color,roughness):
    m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
    bsdf=m.node_tree.nodes.get('Principled BSDF');bsdf.inputs['Base Color'].default_value=(*color,1);bsdf.inputs['Roughness'].default_value=roughness
    return m
cloth=material('CoverCloth',(0.025,0.073,0.05),0.88)
paper=material('ArchivalPaper',(0.66,0.64,0.51),0.96)
edge=material('PageEdges',(0.39,0.38,0.29),0.97)
gold=material('BindingThread',(0.49,0.36,0.15),0.75)
def cube(name,loc,scale,mat,bevel=0.01):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.data.materials.append(mat)
    if bevel:
        mod=o.modifiers.new('Soft handbound edges','BEVEL');mod.width=bevel;mod.segments=3
        o.modifiers.new('Weighted surface normals','WEIGHTED_NORMAL')
    return o
# Blender Z-up is converted to Three.js Y-up by glTF export.
cube('Cloth back board',(0,0.17,0),(3.06,.07,4.17),cloth,.025)
cube('Bound pages',(0,0,0),(2.85,.25,3.95),paper,.015)
cube('Linen spine',(-1.49,0.015,0),(.14,.38,4.17),cloth,.035)
for i in range(15):
    y=-.12+i*.017
    cube('Individual page edge %02d'%i,(1.426,y,0),(.003,.003,3.88),edge,.0005)
    cube('Lower page edge %02d'%i,(0,y,-1.976),(2.82,.003,.003),edge,.0005)
for z in [-1.6,-.8,0,.8,1.6]:cube('Stitched binding',(-1.565,0.01,z),(.008,.19,.018),gold,.003)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'assets-source','memory-book.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.join(ROOT,'dist','assets','memory-book.glb'),export_format='GLB',export_apply=True)
print('BLENDER_BOOK_EXPORTED')
