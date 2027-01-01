// Q6 (operation 8). Which comments come before the three already on screen?
const post = db.posts.findOne({ _id: ObjectId("66b300000000000000000001") });
const oldestShown = post.latestComments[post.latestComments.length - 1];
printjson(db.comments.find(
  { postId: post._id, createdAt: { $lte: oldestShown.createdAt }, _id: { $ne: oldestShown._id } },
  { _id: 0, "author.username": 1, text: 1, createdAt: 1 }
).sort({ createdAt: -1 }).limit(5).toArray());
