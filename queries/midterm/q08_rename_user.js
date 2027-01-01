// Q8 (operation 10). A user changes username. How do all copies stay consistent?
const id = ObjectId("66b100000000000000000001"), name = "aigerim.sadyk";
const session = db.getMongo().startSession();
session.withTransaction(() => {
  const s = session.getDatabase(db.getName());
  const r = {};
  r.users = s.users.updateOne({ _id: id }, { $set: { username: name } }).modifiedCount;
  r.posts = s.posts.updateMany({ "author._id": id }, { $set: { "author.username": name } }).modifiedCount;
  r.comments = s.comments.updateMany({ "author._id": id }, { $set: { "author.username": name } }).modifiedCount;
  r.embedded = s.posts.updateMany({ "latestComments.author._id": id },
    { $set: { "latestComments.$[c].author.username": name } },
    { arrayFilters: [ { "c.author._id": id } ] }).modifiedCount;
  printjson(r);
});
