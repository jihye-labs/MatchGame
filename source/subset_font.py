from fontTools import subset
from fontTools.ttLib import TTFont
from pathlib import Path
import sys
s=''.join(Path(i).read_text() for i in ['material.json','template.html','style.css','app.js','icons.js','show.js','industry.js','upgrade.css'])
for w,style in [(5,'Medium'),(6,'SemiBold'),(7,'Bold'),(8,'ExtraBold')]:
    f=TTFont(Path(sys.argv[1] if len(sys.argv)>1 else '/Library/Fonts')/f'Paperlogy-{w}{style}.ttf')
    o=subset.Options()
    o.name_IDs=['*']
    ss=subset.Subsetter(options=o)
    ss.populate(text=s+''.join(map(chr,range(32,256))))
    ss.subset(f)
    for n in f['name'].names:
        if n.nameID in [1,3,4,6,16,21,25]:
            n.string=(('SeedType-'+style) if n.nameID in [6,25] else 'Seed Type '+style).encode(n.getEncoding())
    f.flavor='woff2'
    f.save(f'Paperlogy-{w}00.woff2')
