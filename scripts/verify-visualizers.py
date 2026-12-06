#!/usr/bin/env python3
"""Read-only replacement-media validation. Requires Python 3.10+, ffmpeg/ffprobe.

Prints JSON evidence, exits nonzero on mismatch. Does not fetch or modify assets.
Spectral tests detect the catalog components; they do not establish exact phase,
lossless fidelity, clinical effects, or a physical interpretation of the images.
"""
import array
import hashlib
import json
import math
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
TRACKS = ('g174', 'g285', 'g396', 'g417', 'g528', 'g639', 'g741', 'g852', 'g963')


def run(*args):
    return subprocess.check_output(args, stderr=subprocess.PIPE)


def git_blob(data):
    return hashlib.sha1(b'blob ' + str(len(data)).encode() + b'\0' + data).hexdigest()


def boxes(data):
    """Read top-level ISO BMFF box names to check progressive-download layout."""
    offset = 0
    result = []
    while offset + 8 <= len(data):
        size = int.from_bytes(data[offset:offset + 4], 'big')
        result.append(data[offset + 4:offset + 8].decode('ascii'))
        if size == 1:
            size = int.from_bytes(data[offset + 8:offset + 16], 'big')
        if size == 0:
            break
        assert size >= 8, 'invalid MP4 box size'
        offset += size
    return result


def inspect(track, item, entry):
    assert item['path'] == f'/media/{track}.mp4', 'unexpected media path'
    path = ROOT / item['path'].lstrip('/')
    data = path.read_bytes()
    assert len(data) == item['bytes'], 'byte count changed'
    assert git_blob(data) == item['gitBlob'], 'replacement Git blob changed'
    layout = boxes(data)
    assert layout.index('moov') < layout.index('mdat'), 'not fast-start MP4'
    info = json.loads(run('ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(path)))
    video = next(s for s in info['streams'] if s['codec_type'] == 'video')
    audio = next(s for s in info['streams'] if s['codec_type'] == 'audio')
    assert video['codec_name'] == 'h264' and video['pix_fmt'] == 'yuv420p'
    assert audio['codec_name'] == 'aac' and audio['profile'] == 'LC'
    assert abs(float(info['format']['duration']) - 20) <= .05, 'unexpected duration'

    # Decode every video frame. Exact adjacent hashes catch frozen exports.
    decoded = run('ffmpeg', '-v', 'error', '-xerror', '-i', str(path), '-map', '0:v:0', '-f', 'framemd5', '-').decode()
    hashes = [line.split(',')[-1].strip() for line in decoded.splitlines() if not line.startswith('#')]
    changes = sum(a != b for a, b in zip(hashes, hashes[1:]))
    assert len(hashes) >= 280 and changes >= .95 * (len(hashes) - 1), 'insufficient frame-to-frame motion'

    # Also decode the entire AAC stream, not only the spectral-analysis segment.
    run('ffmpeg', '-v', 'error', '-xerror', '-i', str(path), '-map', '0:a:0', '-f', 'null', '-')

    # Decode the AAC soundtrack and analyze an interior two-second Hann window.
    raw = run('ffmpeg', '-v', 'error', '-xerror', '-ss', '2', '-i', str(path), '-t', '2', '-vn', '-ac', '1', '-ar', '8000', '-f', 'f32le', '-')
    samples = array.array('f', raw)
    if sys.byteorder != 'little':
        samples.byteswap()
    assert len(samples) == 16000 and max(map(abs, samples)) > .015, 'silent or truncated soundtrack'
    window = [x * (.5 - .5 * math.cos(2 * math.pi * i / (len(samples) - 1))) for i, x in enumerate(samples)]

    def strength(frequency):
        w = 2 * math.pi * frequency / 8000
        real = sum(x * math.cos(w * i) for i, x in enumerate(window))
        imag = sum(x * math.sin(w * i) for i, x in enumerate(window))
        return math.hypot(real, imag) * 4 / len(window)

    spectrum = []
    for frequency in entry['tones']:
        candidates = [(strength(frequency + d), frequency + d) for d in (-.5, -.25, 0, .25, .5)]
        amplitude, peak = max(candidates)
        nearby = max(strength(frequency - 5), strength(frequency + 5), 1e-12)
        assert amplitude > .008 and amplitude > 3 * nearby, f'missing component {frequency} Hz'
        spectrum.append({'catalogHz': frequency, 'peakHzOnQuarterHzGrid': peak, 'amplitude': round(amplitude, 6), 'nearbyBandRatio': round(amplitude / nearby, 2)})
    duplicate = ROOT / path.name
    return {
        'id': track, 'gitBlob': item['gitBlob'], 'bytes': len(data),
        'video': {key: video[key] for key in ('codec_name', 'profile', 'pix_fmt', 'width', 'height', 'avg_frame_rate')},
        'audio': {key: audio[key] for key in ('codec_name', 'profile', 'sample_rate', 'channels')},
        'durationSeconds': float(info['format']['duration']), 'fastStart': True,
        'decodedFrames': len(hashes), 'adjacentFrameChanges': changes, 'fullAudioDecode': True,
        'soundtrackComponents': spectrum,
        'rootAsset': 'absent' if not duplicate.exists() else 'byte-identical' if duplicate.read_bytes() == data else 'unique-preserved',
    }


def main():
    manifest = json.loads((ROOT / 'media/visualizers.json').read_text())
    catalog = {e['id']: e for e in json.loads((ROOT / 'catalog.json').read_text())['entries']}
    assert set(manifest) == set(TRACKS), 'unexpected replacement manifest entries'
    results = []
    for track in TRACKS:
        try:
            results.append(inspect(track, manifest[track], catalog[track]))
        except (AssertionError, subprocess.CalledProcessError, KeyError, ValueError) as error:
            raise RuntimeError(f'{track}: {error}') from error
    print(json.dumps({'method': 'decoded-media-validation-v1', 'results': results}, indent=2))


if __name__ == '__main__':
    main()
