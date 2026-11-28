"""Keep the original site's editorial copy in structured, reviewable form."""

from html.parser import HTMLParser
from pathlib import Path
import json
import re


class Element:
    def __init__(self, tag="", attrs=()):
        self.tag = tag
        self.attrs = dict(attrs)
        self.children = []

    def all(self, tag=None, cls=None, id=None):
        results = []
        for child in self.children:
            if not isinstance(child, Element):
                continue
            if ((tag is None or child.tag == tag)
                and (cls is None or cls in child.attrs.get("class", "").split())
                and (id is None or child.attrs.get("id") == id)):
                results.append(child)
            results.extend(child.all(tag, cls, id))
        return results

    def first(self, **kwargs):
        return self.all(**kwargs)[0]

    def text(self):
        if self.tag == "br":
            return " "
        if self.tag == "wbr":
            return ""
        return re.sub(r"\s+", " ", "".join(
            child.text() if isinstance(child, Element) else child
            for child in self.children
        )).strip()


class Document(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.root = Element()
        self.stack = [self.root]
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        node = Element(tag, attrs)
        self.stack[-1].children.append(node)
        if tag in ("br", "wbr"):
            node.children.append(" ")
        if tag not in ("area", "base", "br", "col", "embed", "hr", "img", "input",
                       "link", "meta", "param", "source", "track", "wbr"):
            self.stack.append(node)

    def handle_endtag(self, tag):
        for index in range(len(self.stack) - 1, 0, -1):
            if self.stack[index].tag == tag:
                self.stack = self.stack[:index]
                break

    def handle_data(self, data):
        self.stack[-1].children.append(data)


ROOT = Path(__file__).resolve().parents[1]
doc = Document((ROOT / "original/index.html").read_text()).root
hero = doc.first(cls="hero-copy")
content = {
    "hero": {
        "eyebrow": hero.first(cls="pill").text(),
        "title": hero.first(tag="h1").text(),
        "description": hero.first(cls="sub").text(),
    },
    "chapters": [],
}
for chapter in doc.all(cls="chapter"):
    head = chapter.first(cls="chapter-head")
    feature = chapter.first(cls="feat-copy")
    video = chapter.first(tag="video")
    main = {
        "title": feature.first(tag="h3").text(),
        "description": feature.first(cls="muted").text(),
        "bullets": [li.text() for li in feature.all(tag="li")],
        "clip": video.attrs["data-clip"],
        "label": video.attrs["aria-label"],
    }
    content["chapters"].append({
        "id": chapter.attrs["id"],
        "eyebrow": head.first(cls="eyebrow").text(),
        "title": head.first(tag="h2").text(),
        "description": head.first(cls="lead").text(),
        "featureEyebrow": feature.first(cls="eyebrow").text(),
        "main": main,
        "demos": [main] + [{
            "title": mini.first(tag="h4").text(),
            "clip": mini.first(tag="video").attrs["data-clip"],
            "label": mini.first(tag="video").attrs["aria-label"],
        } for mini in chapter.all(cls="mini")],
    })
content["comparison"] = [{
    "title": card.first(tag="h3").text(),
    "items": [li.text() for li in card.all(tag="li")],
} for card in doc.first(cls="split").all(cls="card")]
for key, cls in [("steps", "step"), ("details", "tile")]:
    content[key] = [{
        "title": item.first(tag="h3").text(),
        "description": item.first(tag="p").text(),
    } for item in doc.all(cls=cls)]
content["faq"] = [{
    "question": item.first(tag="summary").text(),
    "answer": item.first(tag="p").text(),
} for item in doc.all(cls="qa")]
content["vision"] = {
    "title": doc.first(cls="vision").first(tag="h2").text(),
    "description": doc.first(cls="vision").first(cls="muted").text(),
}
content["statement"] = doc.first(cls="tagline").first(tag="p").text()
(ROOT / "content.json").write_text(json.dumps(content, ensure_ascii=False, indent=2) + "\n")
print(f"Extracted {len(content['chapters'])} chapters, "
      f"{sum(len(c['demos']) for c in content['chapters'])} demos, "
      f"{len(content['faq'])} FAQs directly from the original HTML.")
