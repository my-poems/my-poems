import os, json

data = []

for f in os.listdir("poems"):
    name = os.path.splitext(f)[0]
    if 'index' in name:
        continue
    p = name.split(".")
    data.append({"title": p[0], "file": f"poems/{f}"})

json.dump(data, open("poems/index.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)

