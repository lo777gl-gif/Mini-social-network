// Q9 (operation 3). A user likes a post. The like is counted only once.
const postId = ObjectId("66b300000000000000000001"), userId = ObjectId("66b100000000000000000003");
const session = db.getMongo().startSession();
try {
  session.withTransaction(() => {
    const s = session.getDatabase(db.getName());
    s.likes.insertOne({ postId, userId, createdAt: new Date() });
    s.posts.updateOne({ _id: postId }, { $inc: { "stats.likes": 1 } });
  });
  print("Liked");
} catch (e) {
  if (e.code !== 11000) throw e;
  print("Already liked");
}
printjson(db.posts.findOne({ _id: postId }, { _id: 0, "stats.likes": 1 }));
