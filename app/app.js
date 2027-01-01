// Reads the feed (operation 1) and likes the newest post in it (operation 3).
const { MongoClient, ObjectId } = require("mongodb");

const VIEWER = new ObjectId("66b100000000000000000002");

const getFeed = (db, userId) => db.collection("follows").aggregate([
  { $match: { followerId: userId } },
  { $lookup: { from: "posts", localField: "followeeId", foreignField: "author._id",
      pipeline: [{ $sort: { createdAt: -1 } }, { $limit: 5 }], as: "post" } },
  { $unwind: "$post" },
  { $replaceRoot: { newRoot: "$post" } },
  { $sort: { createdAt: -1 } },
  { $limit: 5 },
]).toArray();

async function likePost(client, postId, userId) {
  const db = client.db();
  try {
    await client.withSession((session) => session.withTransaction(async () => {
      await db.collection("likes").insertOne({ postId, userId, createdAt: new Date() }, { session });
      await db.collection("posts").updateOne({ _id: postId }, { $inc: { "stats.likes": 1 } }, { session });
    }));
    return "Liked";
  } catch (error) {
    if (error.code === 11000) return "Already liked";
    throw error;
  }
}

async function main() {
  if (!process.env.MONGODB_URI) throw new Error("Set MONGODB_URI first (see .env.example)");
  const client = new MongoClient(process.env.MONGODB_URI);
  try {
    const feed = await getFeed(client.db(), VIEWER);
    for (const p of feed) console.log(`@${p.author.username}: ${p.text} (likes: ${p.stats.likes})`);
    if (feed.length) console.log(await likePost(client, feed[0]._id, VIEWER));
  } finally {
    await client.close();
  }
}

main().catch((error) => { console.error(error.message); process.exitCode = 1; });
