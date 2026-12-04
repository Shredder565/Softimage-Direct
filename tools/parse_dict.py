"""Parse Softimage *.dict localisation files.

Layout: BE uint32 0, BE uint32 record count, then per record
[BE uint32 id][UTF-16LE string][u16 0 terminator][zero padding to the next 4-byte file offset].
The padding of the last record may be cut off at end of file. (TOOL-01: the padding was
previously not skipped, so roughly every other record was lost or read misaligned.)
"""
import struct, sys, json, glob, os
def parse(path):
    d = open(path, 'rb').read(); n = struct.unpack_from('>I', d, 4)[0]; pos = 8; out = {}
    for _ in range(n):
        if pos + 4 > len(d): break
        sid = struct.unpack_from('>I', d, pos)[0]; pos += 4; s = pos
        while pos + 1 < len(d) and d[pos:pos + 2] != b'\x00\x00': pos += 2
        out[sid] = d[s:pos].decode('utf-16le', 'replace').replace('\ufffd', ''); pos += 2
        pos = (pos + 3) & ~3  # records are 4-byte aligned
    if len(out) != n: print(f'warning: {path}: {len(out)} of {n} records', file=sys.stderr)
    return out
if __name__ == '__main__':
    res = {}
    for p in sorted(glob.glob(sys.argv[1] + '/*.dict')):
        res[os.path.basename(p)[:-5]] = parse(p)
    json.dump(res, open(sys.argv[2], 'w'), indent=0, ensure_ascii=False)
    print({k: len(v) for k, v in res.items()})
