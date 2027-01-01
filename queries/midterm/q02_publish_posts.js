// Q2 (operation 5). A user publishes two posts. How are they saved and counted?
const u = db.users.findOne({ _id: ObjectId("66b100000000000000000001") });
const author = { _id: u._id, username: u.username, avatarUrl: u.avatarUrl };
const post = (text) => ({ author, text, media: [], createdAt: new Date(),
  stats: { likes: 0, comments: 0 }, latestComments: [] });
const session = db.getMongo().startSession();
session.withTransaction(() => {
  const s = session.getDatabase(db.getName());
  printjson(s.posts.insertMany([post("Holiday plans?"), post("Happy New Year!")]));
  s.users.updateOne({ _id: u._id }, { $inc: { "stats.posts": 2 } });
});
