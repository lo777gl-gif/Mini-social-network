// Q1 (operation 10). How is a new user registered?
db.users.deleteOne({ username: "new.student" });   // makes the script safe to rerun
printjson(db.users.insertOne({ username: "new.student", displayName: "New Student",
  email: "new.student@example.com", createdAt: new Date(),
  stats: { followers: 0, following: 0, posts: 0 } }));
