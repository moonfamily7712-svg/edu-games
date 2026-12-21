"""Reproducible contrast calculations for exact opaque source color pairs.
These checks do not inspect rendered pages, cascading rules, or all color states.
"""
import json

def luminance(h):
    channels=[int(h[i:i+2],16)/255 for i in (1,3,5)]
    channels=[v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4 for v in channels]
    return sum(c*w for c,w in zip(channels,[.2126,.7152,.0722]))

pairs=[
    ('Silly Story Builder .muted on white panel', '#858096', '#ffffff'),
    ('Silly Story Builder .field small on white panel', '#938b9d', '#ffffff'),
    ('Sentence Bridge .levelCards p on article', '#73806f', '#fffdf8'),
]
for label,fg,bg in pairs:
    lo,hi=sorted([luminance(fg),luminance(bg)])
    ratio=(hi+.05)/(lo+.05)
    print(json.dumps({'label':label,'foreground':fg,'background':bg,'ratio':round(ratio,3),'normal_text_AA':ratio>=4.5}))
