"""Build index.html (one self-contained page) from the files in src/.

Usage:  python3 continuity-editing/src/build.py
"""
from pathlib import Path

SRC = Path(__file__).resolve().parent
OUT = SRC.parent / 'index.html'
JS = ['core.js', 'scene.js', 'story.js', 'sections.js']


def read(name):
    return (SRC / name).read_text(encoding='utf-8')


def main():
    page = (read('head.html') + '<style>\n' + read('page.css') +
            '</style>\n</head>\n<body>\n' + read('page.html') +
            '<script>\n{\n' + ''.join(read(n) for n in JS) +
            '}\n</script>\n</body>\n</html>\n')
    OUT.write_text(page, encoding='utf-8')
    print(f'wrote {OUT} ({len(page.encode("utf-8")):,} bytes)')


if __name__ == '__main__':
    main()
