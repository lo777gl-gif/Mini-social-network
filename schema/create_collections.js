// Run once on an empty database: mongosh "$MONGODB_URI" --file schema/create_collections.js

db.createCollection("users", {
  validationLevel: "strict",
  validationAction: "error",
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["username", "displayName", "email", "createdAt", "stats"],
      properties: {
        username: {
          bsonType: "string",
          pattern: "^[a-z0-9._]{3,30}$"
        },
        displayName: {
          bsonType: "string",
          minLength: 1,
          maxLength: 60
        },
        email: {
          bsonType: "string",
          pattern: "^[^@ ]+@[^@ ]+$"
        },
        bio: {
          bsonType: "string",
          minLength: 0,
          maxLength: 200
        },
        avatarUrl: {
          bsonType: "string"
        },
        createdAt: {
          bsonType: "date"
        },
        stats: {
          bsonType: "object",
          required: ["followers", "following", "posts"],
          properties: {
            followers: { bsonType: "number", minimum: 0 },
            following: { bsonType: "number", minimum: 0, maximum: 5000 },
            posts: { bsonType: "number", minimum: 0 }
          }
        }
      }
    }
  }
});

db.createCollection("posts", {
  validationLevel: "strict",
  validationAction: "error",
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["author", "text", "createdAt", "stats"],
      properties: {
        author: {
          bsonType: "object",
          required: ["_id", "username"],
          properties: {
            _id: { bsonType: "objectId" },
            username: { bsonType: "string", pattern: "^[a-z0-9._]{3,30}$" },
            avatarUrl: { bsonType: "string" }
          }
        },
        text: {
          bsonType: "string",
          minLength: 1,
          maxLength: 2000
        },
        createdAt: {
          bsonType: "date"
        },
        media: {
          bsonType: "array",
          maxItems: 10,
          items: {
            bsonType: "object",
            required: ["url", "type"],
            properties: {
              url: { bsonType: "string" },
              type: { enum: ["image", "video"] }
            }
          }
        },
        stats: {
          bsonType: "object",
          required: ["likes", "comments"],
          properties: {
            likes: { bsonType: "number", minimum: 0 },
            comments: { bsonType: "number", minimum: 0 }
          }
        },
        latestComments: {
          bsonType: "array",
          maxItems: 3,
          items: {
            bsonType: "object",
            required: ["_id", "author", "text", "createdAt"],
            properties: {
              _id: { bsonType: "objectId" },
              author: {
                bsonType: "object",
                required: ["_id", "username"],
                properties: {
                  _id: { bsonType: "objectId" },
                  username: { bsonType: "string", pattern: "^[a-z0-9._]{3,30}$" },
                  avatarUrl: { bsonType: "string" }
                }
              },
              text: { bsonType: "string", minLength: 1, maxLength: 500 },
              createdAt: { bsonType: "date" }
            }
          }
        }
      }
    }
  }
});

db.createCollection("comments", {
  validationLevel: "strict",
  validationAction: "error",
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["postId", "author", "text", "createdAt"],
      properties: {
        postId: { bsonType: "objectId" },
        author: {
          bsonType: "object",
          required: ["_id", "username"],
          properties: {
            _id: { bsonType: "objectId" },
            username: { bsonType: "string", pattern: "^[a-z0-9._]{3,30}$" },
            avatarUrl: { bsonType: "string" }
          }
        },
        text: { bsonType: "string", minLength: 1, maxLength: 500 },
        createdAt: { bsonType: "date" }
      }
    }
  }
});

db.createCollection("likes", {
  validationLevel: "strict",
  validationAction: "error",
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["postId", "userId", "createdAt"],
      properties: {
        postId: { bsonType: "objectId" },
        userId: { bsonType: "objectId" },
        createdAt: { bsonType: "date" }
      }
    }
  }
});

db.createCollection("follows", {
  validationLevel: "strict",
  validationAction: "error",
  validator: {
    $and: [
      {
        $jsonSchema: {
          bsonType: "object",
          required: ["followerId", "followeeId", "createdAt"],
          properties: {
            followerId: { bsonType: "objectId" },
            followeeId: { bsonType: "objectId" },
            createdAt: { bsonType: "date" }
          }
        }
      },
      {
        $expr: { $ne: ["$followerId", "$followeeId"] }
      }
    ]
  }
});

db.users.createIndex({ username: 1 }, { unique: true });
db.users.createIndex({ email: 1 }, { unique: true });
db.posts.createIndex({ "author._id": 1, createdAt: -1 });
db.comments.createIndex({ postId: 1, createdAt: -1 });
db.comments.createIndex({ "author._id": 1 });
db.likes.createIndex({ postId: 1, userId: 1 }, { unique: true });
db.follows.createIndex({ followerId: 1, followeeId: 1 }, { unique: true });
db.follows.createIndex({ followeeId: 1 });

print("Created: " + db.getCollectionNames().sort().join(", "));
