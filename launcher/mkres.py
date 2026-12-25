#!/usr/bin/env python3
"""Erzeugt rsrc_windows_amd64.syso (COFF-Objekt mit .rsrc-Abschnitt) für den Go-Linker:
Icon, Versionsinfo und Manifest. Aufruf: mkres.py <ziel.syso> <version a.b.c.d> <icon.ico> <Beschreibung> <Dateiname>"""
import struct, sys

def u16z(s): return s.encode('utf-16-le') + b'\0\0'
def pad4(b): return b + b'\0' * (-len(b) % 4)

def vnode(key, value=b'', wtype=1, children=(), vlen=None):
    if vlen is None: vlen = len(value) // 2 if wtype == 1 else len(value)
    head = pad4(struct.pack('<HHH', 0, vlen, wtype) + u16z(key))
    body = head + pad4(value) if value else head
    for c in children: body = pad4(body) + c
    return struct.pack('<H', len(body)) + body[2:]

def version_info(ver, strings):
    v = [int(x) for x in ver.split('.')]
    ms, ls = (v[0] << 16) | v[1], (v[2] << 16) | v[3]
    fixed = struct.pack('<13I', 0xFEEF04BD, 0x00010000, ms, ls, ms, ls, 0x3F, 0, 0x40004, 1, 0, 0, 0)
    table = vnode('040704B0', b'', 1, [vnode(k, u16z(val), 1) for k, val in strings], vlen=0)
    sfi = vnode('StringFileInfo', b'', 1, [table], vlen=0)
    vfi = vnode('VarFileInfo', b'', 1, [vnode('Translation', struct.pack('<HH', 0x0407, 0x04B0), 0)], vlen=0)
    return vnode('VS_VERSION_INFO', fixed, 0, [sfi, vfi])

MANIFEST = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<assembly xmlns="urn:schemas-microsoft-com:asm.v1" manifestVersion="1.0">
  <assemblyIdentity type="win32" name="RiftCity.NAME" version="VERSION4" processorArchitecture="amd64"/>
  <description>DESC</description>
  <trustInfo xmlns="urn:schemas-microsoft-com:asm.v3">
    <security><requestedPrivileges><requestedExecutionLevel level="asInvoker" uiAccess="false"/></requestedPrivileges></security>
  </trustInfo>
  <compatibility xmlns="urn:schemas-microsoft-com:compatibility.v1">
    <application><supportedOS Id="{8e0f7a12-bfb3-4fe8-b9a5-48fd50a15a9a}"/></application>
  </compatibility>
</assembly>
'''

def icon_resources(path):
    d = open(path, 'rb').read()
    _, typ, n = struct.unpack_from('<HHH', d, 0)
    assert typ == 1 and n > 0, 'keine gültige ICO-Datei'
    icons, grp = [], struct.pack('<HHH', 0, 1, n)
    for i in range(n):
        w, h, cc, r, planes, bits, size, off = struct.unpack_from('<BBBBHHII', d, 6 + 16 * i)
        icons.append((i + 1, d[off:off + size]))
        grp += struct.pack('<BBBBHHIH', w, h, cc, r, planes, bits, size, i + 1)
    return icons, grp

def build(resources):
    LANG = 0x0407
    types = sorted(resources)
    off = 16 + 8 * len(types); type_dirs = []
    for t in types: type_dirs.append(off); off += 16 + 8 * len(resources[t])
    name_dirs = {}
    for t in types:
        for i in sorted(resources[t]): name_dirs[(t, i)] = off; off += 16 + 8
    data_entries = {}
    for t in types:
        for i in sorted(resources[t]): data_entries[(t, i)] = off; off += 16
    data_off, blob = {}, b''
    for t in types:
        for i in sorted(resources[t]):
            blob = pad4(blob) if blob else blob
            data_off[(t, i)] = off + len(blob); blob += resources[t][i]
    sec = bytearray(); hdr = lambda n: struct.pack('<IIHHHH', 0, 0, 0, 0, 0, n)
    sec += hdr(len(types))
    for t, o in zip(types, type_dirs): sec += struct.pack('<II', t, 0x80000000 | o)
    for t in types:
        ids = sorted(resources[t]); sec += hdr(len(ids))
        for i in ids: sec += struct.pack('<II', i, 0x80000000 | name_dirs[(t, i)])
    for t in types:
        for i in sorted(resources[t]): sec += hdr(1) + struct.pack('<II', LANG, data_entries[(t, i)])
    relocs = []
    for t in types:
        for i in sorted(resources[t]):
            relocs.append(len(sec)); sec += struct.pack('<IIII', data_off[(t, i)], len(resources[t][i]), 0, 0)
    sec += blob
    return bytes(pad4(bytes(sec))), relocs

def coff(sec, relocs):
    p_raw = 20 + 40; p_rel = p_raw + len(sec); p_sym = p_rel + 10 * len(relocs)
    out = struct.pack('<HHIIIHH', 0x8664, 1, 0, p_sym, 1, 0, 0)
    out += struct.pack('<8sIIIIIIHHI', b'.rsrc', 0, 0, len(sec), p_raw, p_rel, 0, len(relocs), 0, 0x40000040)
    out += sec
    for r in relocs: out += struct.pack('<IIH', r, 0, 3)   # IMAGE_REL_AMD64_ADDR32NB
    out += struct.pack('<8sIhHBB', b'.rsrc', 0, 1, 0, 3, 0)
    out += struct.pack('<I', 4)
    return out

if __name__ == '__main__':
    dst, ver, ico, desc, fname = sys.argv[1:6]
    v4 = '.'.join(ver.split('.')[:3]) + '.0'
    res = {16: {1: version_info(ver, [('CompanyName', 'Michael Nowak (privat)'), ('FileDescription', desc), ('FileVersion', ver),
                                     ('InternalName', fname.replace('.exe', '')), ('LegalCopyright', 'Privates Fan-Spiel'),
                                     ('OriginalFilename', fname), ('ProductName', 'Rift City'), ('ProductVersion', ver)])},
           24: {1: MANIFEST.replace('VERSION4', v4).replace('DESC', desc).replace('NAME', fname.replace(' ', '').replace('.exe', '')).encode()}}
    icons, grp = icon_resources(ico); res[3] = dict(icons); res[14] = {1: grp}
    open(dst, 'wb').write(coff(*build(res)))
    print('ok', dst)
