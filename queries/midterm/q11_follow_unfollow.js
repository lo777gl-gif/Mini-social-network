// Q11 (operation 7). A user follows an account and later unfollows it.
const followerId = ObjectId("66b100000000000000000001");
const followeeId = db.users.findOne({ username: "new.student" })._id;
const change = (n) => {
  db.users.updateOne({ _id: followerId }, { $inc: { "stats.following": n } });
  db.users.updateOne({ _id: followeeId }, { $inc: { "stats.followers": n } });
};
const run = (work) => {
  const session = db.getMongo().startSession(), original = db;
  session.withTransaction(() => { db = session.getDatabase(original.getName());
    try { work(); } finally { db = original; } });
};
run(() => { db.follows.insertOne({ followerId, followeeId, createdAt: new Date() }); change(1); });
print("Followed");
run(() => { const r = db.follows.deleteOne({ followerId, followeeId });
  if (r.deletedCount === 1) change(-1); printjson(r); });
