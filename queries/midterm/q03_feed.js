// Q3 (operation 1). What are the newest posts from people this user follows?
printjson(db.follows.aggregate([
  { $match: { followerId: ObjectId("66b100000000000000000002") } },
  { $lookup: { from: "posts", localField: "followeeId", foreignField: "author._id",
      pipeline: [{ $sort: { createdAt: -1 } }, { $limit: 5 }], as: "post" } },
  { $unwind: "$post" },
  { $replaceRoot: { newRoot: "$post" } },
  { $sort: { createdAt: -1 } },
  { $limit: 5 },
  { $project: { _id: 0, "author.username": 1, text: 1, createdAt: 1, "stats.likes": 1 } }
]).toArray());
