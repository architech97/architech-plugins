"""Brings the ArchiTECH Platform section up to date from the Platform itself.

    python scripts/build-platform.py "E:/ArchiTECH - Platform" [YYYY-MM-DD]

Reads Platform/platform-catalog.json (apps, programs, versions, plain descriptions) and Assets/Branding (logos), and writes
src/data/platform.generated.json and public/media/suite/<key>.svg. Logos that no program uses any more are removed.
A picture of a program is public/media/suite/clips/<key>.mp4 (1280 x 800) with <key>-poster.webp; a program without one is marked
noPicture and shows its logo. So first add or remove clips, then run this, then node scripts/export-site-meta.mjs.
"""
import datetime, json, re, sys
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
TITLES = {
    'BIM & Coordination': 'BIM and coordination',
    'CAD & Civil Infrastructure': 'CAD and civil infrastructure',
    'Structural & Geotechnical': 'Structural and geotechnical',
    'Cost, Planning & Field': 'Cost, planning and field',
    'Building Physics & Energy': 'Building physics and energy',
    '3D Modeling & Surfaces': '3D modelling and surfaces',
    'PDF, Documents & Office': 'PDF, documents and office',
    'Creative, Design & Media': 'Design, photo, video and sound',
    'Finance & Accounting': 'Finance and accounting',
    'AI, Cloud & Platform': 'AI, cloud and system',
}


def slug(name):
    return re.sub(r'[^a-z0-9]+', '-', name.lower().replace('&', 'and')).strip('-')


def main(platform, updated):
    catalog = json.loads((platform / 'Platform/platform-catalog.json').read_text('utf-8-sig'))
    media = SITE / 'public/media/suite'
    clips = media / 'clips'
    logos, groups = {'platform': 'ArchiTECH - Platform'}, []

    def logo(entry):
        folder = Path(entry['iconPng'].replace('\\', '/')).parent.name
        key = slug(folder.removeprefix('ArchiTECH - '))
        logos[key] = folder
        return key

    for app in catalog['apps']:
        title = TITLES[app['workflow']]
        if not groups or groups[-1]['title'] != title:
            groups.append({'title': title, 'pillar': app['pillar'], 'apps': []})
        web = app['kind'] == 'Web'
        programs = [
            {'key': slug(p['shortName']), 'name': p['shortName'], 'use': p['role'], 'logo': logo(p),
             **({} if web else {'version': p['version']}),
             **({} if (clips / (slug(p['shortName']) + '.mp4')).exists() else {'noPicture': True})}
            for p in app.get('engines') or [app]
        ]
        # An app with one program goes by the program's name, as in the launcher.
        name = programs[0]['name'] if len(programs) == 1 else app['shortName']
        groups[-1]['apps'].append({'key': slug(name), 'name': name, 'use': app['role'], 'logo': logo(app),
                                   **({'kind': 'Web'} if web else {}), 'programs': programs})

    keys = [p['key'] for g in groups for a in g['apps'] for p in a['programs']]
    assert len(keys) == len(set(keys)), 'two programs share a key'
    assert len({g['title'] for g in groups}) == len(groups), 'a workflow is split over the catalogue'
    for old in media.glob('*.svg'):
        if old.stem not in logos:
            old.unlink()
    for key, folder in logos.items():
        art = (platform / 'Assets/Branding' / folder / 'icon.svg').read_text('utf-8')
        (media / f'{key}.svg').write_text(art, 'utf-8', newline='\n')
    data = {'updated': updated, 'groups': groups}
    (SITE / 'src/data/platform.generated.json').write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', 'utf-8', newline='\n')
    print(f"{sum(len(g['apps']) for g in groups)} apps, {len(keys)} programs, {len(logos)} logos")


if __name__ == '__main__':
    main(Path(sys.argv[1]), sys.argv[2] if len(sys.argv) > 2 else datetime.date.today().isoformat())
