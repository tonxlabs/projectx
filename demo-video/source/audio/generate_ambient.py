"""Original, sample-free ambient score for the Project X concept demo.

Uses only Python's standard library. A slow original chord sequence, softened
plucks, restrained stereo echoes, and long fades leave space for narration.
"""
from array import array
from pathlib import Path
import json
import math
import wave

ROOT = Path(__file__).resolve().parent
RATE = 32000
DURATION = 87.0
COUNT = int(RATE * DURATION)
TAU = math.tau
TABLE_SIZE = 32768
MASK = TABLE_SIZE - 1

# A mellow periodic waveform: no samples, noise bursts, or sharp attacks.
pad_table = array('f', (
    .80 * math.sin(TAU*i/TABLE_SIZE)
    + .14 * math.sin(2*TAU*i/TABLE_SIZE + .07)
    + .045 * math.sin(3*TAU*i/TABLE_SIZE + .13)
    + .015 * math.sin(4*TAU*i/TABLE_SIZE + .19)
    for i in range(TABLE_SIZE)
))
pluck_table = array('f', (
    .85 * math.sin(TAU*i/TABLE_SIZE)
    + .115 * math.sin(2*TAU*i/TABLE_SIZE)
    + .035 * math.sin(3*TAU*i/TABLE_SIZE)
    for i in range(TABLE_SIZE)
))
left = array('f', [0.0]) * COUNT
right = array('f', [0.0]) * COUNT

def hz(midi):
    return 440.0 * 2**((midi-69)/12)

def smooth(x):
    x=max(0.0,min(1.0,x))
    return x*x*(3.0-2.0*x)

def add_pad(start, length, notes, chord_index):
    offset=int(start*RATE)
    size=min(int(length*RATE),COUNT-offset)
    envelope=array('f', (
        smooth((i/RATE)/3.4)*smooth((length-i/RATE)/3.8)
        *(.92+.08*math.sin(TAU*.073*i/RATE+chord_index*.7))
        for i in range(size)
    ))
    for note_index,note in enumerate(notes):
        phase_a=(note_index*.173+chord_index*.213)*TABLE_SIZE
        phase_b=phase_a+.19*TABLE_SIZE
        step_a=hz(note)*.99915*TABLE_SIZE/RATE
        step_b=hz(note)*1.00085*TABLE_SIZE/RATE
        pan=(note_index-(len(notes)-1)/2)*.11
        gain_l=.020*math.sqrt((1-pan)/2)
        gain_r=.020*math.sqrt((1+pan)/2)
        for i in range(size):
            a=pad_table[int(phase_a)&MASK]
            b=pad_table[int(phase_b)&MASK]
            env=envelope[i]
            left[offset+i]+=env*gain_l*(.74*a+.26*b)
            right[offset+i]+=env*gain_r*(.26*a+.74*b)
            phase_a+=step_a
            phase_b+=step_b

def add_pluck(start,note,pan,amplitude):
    length=4.8
    offset=int(start*RATE)
    size=min(int(length*RATE),COUNT-offset)
    phase=0.0
    phase2=.04*TABLE_SIZE
    step=hz(note)*TABLE_SIZE/RATE
    gain_l=amplitude*math.sqrt((1-pan)/2)
    gain_r=amplitude*math.sqrt((1+pan)/2)
    for i in range(size):
        t=i/RATE
        env=(1-math.exp(-t/0.035))*math.exp(-t/1.10)*smooth((length-t)/.6)
        v=(.78*pluck_table[int(phase)&MASK]+.22*pluck_table[int(phase2)&MASK])*env
        left[offset+i]+=v*gain_l
        right[offset+i]+=v*gain_r
        phase+=step
        phase2+=step*1.0011

# Dmaj9, Bm11, Gmaj9, Asus4(add9). Voices remain mostly below speech presence.
chords=[
    [50,57,61,64,66],
    [47,54,57,62,64],
    [43,50,54,57,59],
    [45,52,55,59,62],
    [50,57,61,64,66],
    [47,54,57,62,64],
    [43,50,54,57,59],
    [45,52,57,59,62],
    [50,57,61,64,66],
]
motifs=[[74,69,76],[71,66,74],[71,69,66],[69,71,74]]
for c,notes in enumerate(chords):
    start=c*10.0-2.0 if c else 0.0
    add_pad(start,14.0,notes,c)
    if c<8:
        for k,(delay,note) in enumerate(zip([2.7,6.2,8.1],motifs[c%4])):
            when=c*10+delay
            pan=[-.34,.30,-.10][k]
            add_pluck(when,note,pan,.015)
            add_pluck(when+.43,note,-pan,.0034)
            add_pluck(when+.91,note,pan,.0018)
    print('Rendered chord',c+1,flush=True)

# Normalization deliberately targets a quiet score, independent of narration.
squares=0.0
peak=0.0
for i in range(COUNT):
    t=i/RATE
    fade=smooth(t/2.8)*smooth((DURATION-t)/4.5)
    left[i]*=fade
    right[i]*=fade
    squares+=left[i]*left[i]+right[i]*right[i]
    peak=max(peak,abs(left[i]),abs(right[i]))
raw_rms=math.sqrt(squares/(2*COUNT))
gain=min(.019/raw_rms,.084/peak)
pcm=array('h')
for i in range(COUNT):
    pcm.append(round(left[i]*gain*32767))
    pcm.append(round(right[i]*gain*32767))
with wave.open(str(ROOT/'ambient.wav'),'wb') as out:
    out.setnchannels(2)
    out.setsampwidth(2)
    out.setframerate(RATE)
    out.writeframes(pcm.tobytes())
stats={
    'file':str(ROOT/'ambient.wav'),
    'duration':DURATION,
    'sample_rate':RATE,
    'channels':2,
    'rms':raw_rms*gain,
    'peak':peak*gain,
    'description':'Original synthesized warm pads and sparse soft plucks; no samples or vocals.',
    'mix_note':'Already mastered quietly for narration. Suggested composition volume 1.0; lower further if needed.',
}
(ROOT/'ambient-info.json').write_text(json.dumps(stats,indent=2)+'\n')
print(json.dumps(stats,indent=2))
