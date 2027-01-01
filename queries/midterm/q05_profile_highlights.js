// Q5 (operation 4). Which of this user's non-video posts are popular or have media?
printjson(db.posts.find(
  { $and: [
      { "author._id": ObjectId("66b100000000000000000001") },
      { createdAt: { $lte: new Date() } },
      { $or: [ { "stats.likes": { $gt: 10 } }, { "media.0": { $exists: true } } ] },
      { "media.type": { $not: { $eq: "video" } } } ] },
  { _id: 0, text: 1, createdAt: 1, "stats.likes": 1 }
).sort({ createdAt: -1 }).limit(5).toArray());
