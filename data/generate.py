import json, random
from datetime import datetime, timedelta, timezone
from pathlib import Path

rnd = random.Random(13)
OUT = Path(__file__).parent
UTC = timezone.utc
START, LAST_POST, END = (datetime(2026, 7, 1, tzinfo=UTC), datetime(2026, 12, 27, tzinfo=UTC),
                         datetime(2026, 12, 31, tzinfo=UTC))
oid = lambda kind, n: {"$oid": f"66b{kind}{n:020x}"}
date = lambda t: {"$date": t.strftime("%Y-%m-%dT%H:%M:%SZ")}
between = lambda a, b: a + timedelta(seconds=rnd.randint(1, int((b - a).total_seconds())))

FIRST = ["Aigerim", "Daniyar", "Alina", "Arman", "Dana", "Timur", "Aruzhan", "Nursultan", "Madina", "Ilyas",
         "Kamila", "Yerlan", "Saule", "Ruslan", "Zhanel", "Askar"]
LAST = ["Sadykova", "Omarov", "Kim", "Akhmetov", "Nurlan", "Petrova", "Serikov", "Iskakov", "Bekova", "Tulegen"]
WORDS = ("coffee snow mountains exam code music book city walk team football recipe travel photo "
         "weekend morning project friends lake movie").split()
REPLIES = ["Great view!", "Love this.", "Where is it?", "So true.", "Send me the link.", "Well done!",
           "I was there too.", "Nice shot.", "Agreed.", "Tell us more."]
sentence = lambda: " ".join(rnd.sample(WORDS, rnd.randint(4, 9))).capitalize() + "."

N_USERS, N_POSTS = 200, 1000
users = []
for i in range(1, N_USERS + 1):
    first, last = rnd.choice(FIRST), rnd.choice(LAST)
    name = f"{first.lower()}.{last.lower()}{i}"
    if i == 1: first, last, name = "Aigerim", "Sadykova", "aigerim.s"
    if i == 2: first, last, name = "Daniyar", "Omarov", "daniyar.o"
    users.append({"_id": oid(1, i), "username": name, "displayName": f"{first} {last}",
                  "email": f"{name}@example.com", "bio": sentence(),
                  "avatarUrl": f"https://cdn.example.com/a/{i}.jpg",
                  "createdAt": date(between(datetime(2026, 3, 1, tzinfo=UTC), START)),
                  "stats": {"followers": 0, "following": 0, "posts": 0}})
ids = list(range(N_USERS))
popular = [1 / (i + 1) ** 0.9 for i in ids]          # few popular accounts, many quiet ones

def pick(k, weights, banned):
    chosen = set()
    while len(chosen) < k:
        x = rnd.choices(ids, weights)[0]
        if x not in banned: chosen.add(x)
    return sorted(chosen)

pairs = set()
for a in ids:
    for b in pick(rnd.randint(3, 30), popular, {a}): pairs.add((a, b))
pairs |= {(1, 0), (2, 0)}
pairs = sorted(pairs)
follows = []
for n, (a, b) in enumerate(pairs, 1):
    follows.append({"_id": oid(6, n), "followerId": users[a]["_id"], "followeeId": users[b]["_id"],
                    "createdAt": date(between(START, END))})
    users[a]["stats"]["following"] += 1
    users[b]["stats"]["followers"] += 1

posts, likes, comments = [], [], []
for p in range(1, N_POSTS + 1):
    a = 0 if p == 1 else rnd.choices(ids, popular)[0]
    at = datetime(2026, 12, 26, 10, 15, tzinfo=UTC) if p == 1 else between(START, LAST_POST)
    author = {k: users[a][k] for k in ("_id", "username", "avatarUrl")}
    post = {"_id": oid(3, p), "author": author,
            "text": "First snow at Medeu today." if p == 1 else sentence(),
            "media": [{"url": f"https://cdn.example.com/p/{p}.jpg", "type": "image"}] if p == 1 or rnd.random() < 0.6 else [],
            "createdAt": date(at), "stats": {"likes": 0, "comments": 0}, "latestComments": []}
    users[a]["stats"]["posts"] += 1
    heat = min(int(rnd.paretovariate(1.2) * 3), 120)   # long tail
    # users 3 and 4 never like post 1, so the like demos work
    for u in pick(heat, [1] * N_USERS, {2, 3} if p == 1 else set()):
        likes.append({"_id": oid(5, len(likes) + 1), "postId": post["_id"], "userId": users[u]["_id"],
                      "createdAt": date(between(at, END))})
        post["stats"]["likes"] += 1
    mine = []
    for t in sorted(between(at, END) for _ in range(8 if p == 1 else min(heat // 3, 25))):
        u = users[rnd.randrange(N_USERS)]
        mine.append({"_id": oid(4, len(comments) + len(mine) + 1), "postId": post["_id"],
                     "author": {"_id": u["_id"], "username": u["username"]},
                     "text": rnd.choice(REPLIES), "createdAt": date(t)})
    comments += mine
    post["stats"]["comments"] = len(mine)
    post["latestComments"] = [{k: c[k] for k in ("_id", "author", "text", "createdAt")}
                              for c in reversed(mine[-3:])]
    posts.append(post)

for name, rows in dict(users=users, posts=posts, comments=comments, likes=likes, follows=follows).items():
    (OUT / f"{name}.json").write_text(json.dumps(rows))
    print(f"{name}: {len(rows)}")
