// Reference check: every number must be 0.
const orphans = (coll, field, target) => db[coll].aggregate([
  { 
    $lookup: { from: target, localField: field, foreignField: "_id", as: "ref" } 
  },
  { 
    $match: { ref: { $size: 0 } } 
  }, 
  { 
    $count: "n" 
  } ]).toArray()[0]?.n ?? 0;
  
printjson({
  postAuthor: orphans("posts", "author._id", "users"),
  commentPost: orphans("comments", "postId", "posts"),
  commentAuthor: orphans("comments", "author._id", "users"),
  likePost: orphans("likes", "postId", "posts"),
  likeUser: orphans("likes", "userId", "users"),
  follower: orphans("follows", "followerId", "users"),
  followee: orphans("follows", "followeeId", "users") });
