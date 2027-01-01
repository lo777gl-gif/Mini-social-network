// Demonstration: the validator rejects a post with an unknown media type.
try {
  db.posts.insertOne({ author: { _id: ObjectId("66b100000000000000000001"), username: "aigerim.s" },
    text: "Voice note", media: [ { url: "https://cdn.example.com/x.mp3", type: "audio" } ],
    createdAt: new Date(), stats: { likes: 0, comments: 0 } });
} catch (e) {
  print(e.message);
  printjson(e.errInfo.details.schemaRulesNotSatisfied);
}
