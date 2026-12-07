"""Build a compact original glTF 2 binary dumbbell. Python standard library only.
The local GLB and the Three.js procedural fallback share the same construction.
"""
import json
import math
import struct
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
data = bytearray()
views, accessors, meshes, nodes = [], [], [], []
mesh_cache = {}


def accessor(values, component, kind, bounds=False):
    while len(data) % 4:
        data.append(0)
    offset = len(data)
    flat = [v for value in values for v in value] if kind == 'VEC3' else values
    fmt = 'f' if component == 5126 else 'H'
    data.extend(struct.pack('<' + fmt * len(flat), *flat))
    views.append({'buffer': 0, 'byteOffset': offset, 'byteLength': len(data) - offset})
    result = {'bufferView': len(views) - 1, 'componentType': component, 'count': len(values), 'type': kind}
    if bounds:
        result['min'] = [min(v[i] for v in values) for i in range(3)]
        result['max'] = [max(v[i] for v in values) for i in range(3)]
    accessors.append(result)
    return len(accessors) - 1


def cylinder(radius, length, segments=48):
    positions, normals, indices = [], [], []
    for i in range(segments + 1):
        angle = i * 2 * math.pi / segments
        y, z = math.cos(angle), math.sin(angle)
        for x in [-length / 2, length / 2]:
            positions.append([x, radius * y, radius * z])
            normals.append([0, y, z])
    for i in range(segments):
        a = i * 2
        indices.extend([a, a + 2, a + 1, a + 1, a + 2, a + 3])
    for sign in [-1, 1]:
        base = len(positions)
        positions.append([sign * length / 2, 0, 0])
        normals.append([sign, 0, 0])
        for i in range(segments + 1):
            angle = i * 2 * math.pi / segments
            positions.append([sign * length / 2, radius * math.cos(angle), radius * math.sin(angle)])
            normals.append([sign, 0, 0])
        for i in range(segments):
            tri = [base, base + i + 1, base + i + 2]
            indices.extend(tri if sign == 1 else tri[::-1])
    return positions, normals, indices


def part(name, radius, length, x, material):
    key = (round(radius, 5), length, material)
    if key not in mesh_cache:
        positions, normals, indices = cylinder(radius, length)
        meshes.append({'name': name, 'primitives': [{'attributes': {'POSITION': accessor(positions, 5126, 'VEC3', True), 'NORMAL': accessor(normals, 5126, 'VEC3')}, 'indices': accessor(indices, 5123, 'SCALAR'), 'material': material}]})
        mesh_cache[key] = len(meshes) - 1
    nodes.append({'name': name, 'mesh': mesh_cache[key], 'translation': [x, 0, 0]})


part('Chrome handle', .15, 3.7, 0, 0)
for sign in [-1, 1]:
    for i in range(3):
        part('Titan weight plate', .88 - i * .06, .22, sign * (1.05 + i * .25), 1)
        part('Polished edge', .885 - i * .06, .018, sign * (1.155 + i * .25), 0)
    part('Orange end cap', .25, .12, sign * 1.83, 2)
for i in range(18):
    part('Grip knurl', .156, .018, -.55 + i * .065, 1)

document = {
    'asset': {'version': '2.0', 'generator': 'TITAN procedural model builder — original CC0 asset'},
    'scene': 0, 'scenes': [{'nodes': list(range(len(nodes)))}], 'nodes': nodes, 'meshes': meshes,
    'materials': [
        {'name': 'Brushed metal', 'pbrMetallicRoughness': {'baseColorFactor': [.52, .54, .58, 1], 'metallicFactor': .95, 'roughnessFactor': .24}},
        {'name': 'Graphite plates', 'pbrMetallicRoughness': {'baseColorFactor': [.045, .045, .045, 1], 'metallicFactor': .65, 'roughnessFactor': .3}},
        {'name': 'Titan orange', 'pbrMetallicRoughness': {'baseColorFactor': [1, .23, 0, 1], 'metallicFactor': .5, 'roughnessFactor': .28}},
    ],
    'buffers': [{'byteLength': len(data)}], 'bufferViews': views, 'accessors': accessors,
}
json_bytes = json.dumps(document, separators=(',', ':')).encode()
json_bytes += b' ' * (-len(json_bytes) % 4)
data += b'\0' * (-len(data) % 4)
glb = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(json_bytes) + 8 + len(data))
glb += struct.pack('<II', len(json_bytes), 0x4E4F534A) + json_bytes
glb += struct.pack('<II', len(data), 0x004E4942) + data
target = ROOT / 'assets' / 'models' / 'titan-dumbbell.glb'
target.write_bytes(glb)
print(f'{target.name}: {len(glb):,} bytes, {len(nodes)} meshes')
