// Q4 (operation 2). What does the post page show?
printjson(db.posts.findOne({ _id: ObjectId("66b300000000000000000001") },
  { _id: 0, "author.username": 1, text: 1, stats: 1,
    "latestComments.author.username": 1, "latestComments.text": 1 }));
