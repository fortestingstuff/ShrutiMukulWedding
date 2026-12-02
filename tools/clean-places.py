"""One-off edit: new Seattle photos on SHAADIFLIX and MS Code, and no
Patiala / Charkhi Dadri / Punjab / Haryana / Haryanvi text on the site.
Every replacement must match exactly once (or the listed count), or the script stops.
"""
import os

ROOT = os.path.join(os.path.dirname(__file__), "..")

EDITS = {
    "config.js": [
        ('groomHome: "Patiala, Punjab"', 'groomHome: "Seattle, WA"'),
        ('brideHome: "Charkhi Dadri, Haryana"', 'brideHome: "Seattle, WA"'),
        ('"87 Milestone, Jaipur - Delhi Expy, Kathuwas, Haryana 123401, India"', '"87 Milestone, Jaipur - Delhi Expy, Kathuwas 123401, India"'),
        ('{ tag: "#PatialaWedsDadri", why: "A Punjabi munda and a Haryanvi chhori." }', '{ tag: "#HydToForever", why: "It all started in Hyderabad." }'),
        ('{ season: "Season 3", place: "Seattle", title: "A new home", photo: "6993",', '{ season: "Season 3", place: "Seattle", title: "A new home", photo: "sea-13",'),
        ('{ season: "Season 4", place: "Patiala ♥ Charkhi Dadri", title: "The roka", photo: "6955",', '{ season: "Season 4", place: "Home", title: "The roka", photo: "6955",'),
        ('note: "Bhangra meets Haryanvi beats. Bring your dancing shoes."', 'note: "Bhangra, Bollywood and you. Bring your dancing shoes."'),
        ('  gallery: [\n', '''  gallery: [
    { id: "sea-33", alt: "Mukul and Shruti, foreheads touching under an orange maple" },
    { id: "sea-21", alt: "Mukul lifting Shruti in a hug below the Space Needle" },
    { id: "sea-23", alt: "Shruti twirling with Mukul at the Space Needle" },
    { id: "sea-13", alt: "Walking hand in hand below the Space Needle" },
    { id: "sea-37", alt: "A warm hug under the autumn maple" },
    { id: "sea-50", alt: "Holding hands at sunset in Seattle" },
    { id: "sea-31", alt: "An embrace on the lawn by the Space Needle" },
    { id: "sea-47", alt: "A hug on a path of fallen autumn leaves" },
    { id: "sea-0", alt: "Sitting together by a mountain lake" },
    { id: "sea-4", alt: "Mukul and Shruti at Haystack Rock" },
    { id: "sea-16", alt: "Strolling on the grass at Seattle Center" },
    { id: "sea-28", alt: "A quiet moment under the Space Needle" },
    { id: "sea-35", alt: "Laughing together under the maple" },
    { id: "sea-55", alt: "Smiling together among autumn trees" },
'''),
    ],
    "shaadiflix.html": [
        ("11–12 Feb 2027 · Haryana.", "11–12 Feb 2027 · India."),
    ],
    "devmode.html": [
        ("11–12 Feb 2027 · Haryana.", "11–12 Feb 2027 · India."),
    ],
    "shaadiflix.js": [
        ('{ id: "dadri", name: "Shruti\'s Family", sub: "Charkhi Dadri", color: "#e50914", face: 0,\n      greet: "Ram Ram ji! 🙏", line: "Mhari chhori ka byah sai. Aana pakka hai!", hero: ["6955", "ig-s-lehenga", "6965", "6884"] },',
         '{ id: "bride", name: "Shruti\'s Family", sub: "Bride\'s side", color: "#e50914", face: 0,\n      greet: "Namaste ji! 🙏", line: "Hamari beti ki shaadi hai. Zaroor aana!", hero: ["sea-33", "ig-s-lehenga", "sea-23", "6955"] },'),
        ('{ id: "patiala", name: "Mukul\'s Family", sub: "Patiala", color: "#2f7cf6", face: 1,', '{ id: "groom", name: "Mukul\'s Family", sub: "Groom\'s side", color: "#2f7cf6", face: 1,'),
        ('hero: ["6979", "ig-m-bandhgala", "6845", "6969"] },', 'hero: ["sea-21", "ig-m-bandhgala", "sea-37", "6845"] },'),
        ('hero: ["6993", "ig-m-bike", "6972", "ig-s-uw", "6995"] },', 'hero: ["sea-13", "sea-50", "ig-m-bike", "sea-31", "ig-s-uw"] },'),
        ('hero: ["6987", "6977", "6962"] }', 'hero: ["sea-33", "sea-47", "sea-16", "6987"] }'),
        ("A Punjabi boy from Patiala and a Haryanvi girl from Charkhi Dadri meet at Amazon Hyderabad, move to Seattle, and come home for the biggest finale of their lives.",
         "Two engineers meet at Amazon Hyderabad, move to Seattle, and come home for the biggest finale of their lives."),
        ('"Top 10 Moments in Patiala &amp; Charkhi Dadri Today"', '"Top 10 Moments in Seattle Today"'),
        ('{ season: "Season 5", place: "Haryana", title: "The Wedding", photo: "6979",', '{ season: "Season 5", place: "India", title: "The Wedding", photo: "sea-33",'),
        ('bio: "Punjabi at heart, engineer by trade. Gamer, cyclist and the self-declared badminton champion." }', 'bio: "Engineer by trade, foodie at heart. Gamer, cyclist and the self-declared badminton champion." }'),
        ('bio: "Haryanvi grace with an engineer\'s brain. Painter, cyclist and the real badminton champion." }', 'bio: "An artist with an engineer\'s brain. Painter, cyclist and the real badminton champion." }'),
        ('{ p: "6993", t: "Then came Seattle…" },', '{ p: "sea-13", t: "Then came Seattle…" },\n    { p: "sea-33", t: "Autumn in Seattle. Still falling for each other." },\n    { p: "sea-21", t: "He picked her up. Literally." },'),
        ('{ p: "6955", t: "Patiala ♥ Charkhi Dadri" },', '{ p: "sea-50", t: "From Hyderabad, to Seattle, to forever." },'),
        ("// ?p=dadri | patiala | friends | guest", "// ?p=bride | groom | friends | guest"),
    ],
    "devmode.js": [
        ("Two software engineers from <b>${esc(C.groomHome)}</b> and <b>${esc(C.brideHome)}</b> met at <b>Amazon Hyderabad</b>",
         "Two software engineers met at <b>Amazon Hyderabad</b>"),
        ('<img src="photos/6987.jpg" alt="Mukul and Shruti smiling side by side">', '<img src="photos/sea-33.jpg" alt="Mukul and Shruti under an orange maple in Seattle">'),
        ('T("cm", "; ladkiwale · Charkhi Dadri")', 'T("cm", "; ladkiwale · bride\'s side")'),
        ('T("cm", "; ladkewale · Patiala")', 'T("cm", "; ladkewale · groom\'s side")'),
        ('m: "init: born in Patiala, Punjab"', 'm: "init: hello world 👶"'),
        ('m: "init: born in Charkhi Dadri, Haryana"', 'm: "init: hello world 👶"'),
        ('${T("key", "roots")}: [${T("str", \'"Patiala"\')}, ${T("str", \'"Charkhi Dadri"\')}]', '${T("key", "since")}: ${T("str", \'"Hyderabad"\')}'),
        ('["out", "> merge --families patiala,charkhi-dadri"]', '["out", "> merge --families mukul,shruti"]'),
    ],
    "lib/extras.js": [
        ('${C.venueName ? ", Haryana" : ""}', '${C.venueName ? ", Kathuwas" : ""}'),
        ('line: "Haryana ki shaan", from: "Charkhi Dadri"', 'line: "Shruti\'s squad", from: "Bride\'s side"'),
        ('line: "Patiala shahi swag", from: "Patiala"', 'line: "Mukul\'s crew", from: "Groom\'s side"'),
    ],
    "lib/logo.js": [
        ("Hyderabad -> Seattle flight, Patiala ♥ Charkhi Dadri ring.", "Hyderabad -> Seattle flight, Mukul ♥ Shruti ring."),
        ('text-anchor="middle">PATIALA &#9829; CHARKHI DADRI</textPath>', 'text-anchor="middle">MUKUL &#9829; SHRUTI</textPath>'),
        ('${L("Patiala &#9829; Charkhi Dadri", 400, 22,', '${L("Mukul &#9829; Shruti", 400, 22,'),
    ],
    "README.md": [
        ("`?p=dadri`, `?p=patiala`", "`?p=bride`, `?p=groom`"),
    ],
}

DONE = set(os.environ.get('SKIP', '').split(','))
for rel, pairs in EDITS.items():
    if rel in DONE:
        continue
    path = os.path.join(ROOT, rel)
    s = open(path, encoding="utf-8").read()
    for old, new in pairs:
        n = s.count(old)
        if n != 1:
            raise SystemExit(f"{rel}: expected 1 match, found {n}: {old[:70]!r}")
        s = s.replace(old, new)
    open(path, "w", encoding="utf-8").write(s)
    print(f"{rel}: {len(pairs)} edits")
