// Q7 (operation 9). Who liked this post (excluding the author and newcomers)?
const likes = db.likes.find({ postId: ObjectId("66b300000000000000000001") },
  { _id: 0, userId: 1 }).sort({ createdAt: -1 }).limit(10).toArray();
printjson(db.users.find(                      // second query follows the reference
  { _id: { $in: likes.map(l => l.userId) },
    $nor: [ { username: "aigerim.s" }, { "stats.posts": 0 } ] },
  { _id: 0, username: 1, displayName: 1 }).toArray());
