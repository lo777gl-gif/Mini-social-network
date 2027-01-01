// Q10 (operation 6). A user comments on a post. It must be visible at once.
const postId = ObjectId("66b300000000000000000001");
const comment = { _id: new ObjectId(), author: { _id: ObjectId("66b100000000000000000002"),
  username: "daniyar.o" }, text: "Happy New Year!", createdAt: new Date() };
const session = db.getMongo().startSession();
session.withTransaction(() => {
  const s = session.getDatabase(db.getName());
  s.comments.insertOne({ ...comment, postId });
  s.posts.updateOne({ _id: postId }, { $inc: { "stats.comments": 1 },
    $push: { latestComments: { $each: [comment], $position: 0, $slice: 3 } } });
});
printjson(db.posts.findOne({ _id: postId },
  { _id: 0, "stats.comments": 1, "latestComments.text": 1 }));
