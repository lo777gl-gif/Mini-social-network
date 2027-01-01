// Loads comments with insertMany. Run from the project root.
const fs = require("fs");
const docs = EJSON.parse(fs.readFileSync("data/comments.json", "utf8"));
const result = db.comments.insertMany(docs);
print("Inserted comments: " + Object.keys(result.insertedIds).length);
