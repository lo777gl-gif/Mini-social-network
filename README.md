# Mini social network (Midterm, topic 13)

## Tools
MongoDB Server 8.x as a replica set (or Atlas M0), mongosh 2.x, MongoDB Database Tools 100.x (mongoimport), Python 3.10+, Node.js 20+.

Transactions need a replica set. Atlas already is one. Locally, start and initiate it once(in parent directory, if you in project dir):

    mkdir ../mongo-db
    mongod --replSet rs0 --dbpath ../mongo-db --port 27018
    mongosh --port 27018 --eval "rs.initiate()"              # in a second terminal

## Rebuild (Windows PowerShell, run from the project root)

Set the connection string (keep `/social`, it is the database name):

```powershell
$env:MONGODB_URI="mongodb://127.0.0.1:27018/social?replicaSet=rs0"
```

If `mongoimport` is not found:

```powershell
$env:Path += ";C:\Program Files\MongoDB\Tools\100\bin"
```

Build the database:

```powershell
mongosh $env:MONGODB_URI --eval "db.dropDatabase()"
mongosh $env:MONGODB_URI --file schema/create_collections.js
python data/generate.py
mongoimport --uri $env:MONGODB_URI --collection users --file data/users.json --jsonArray
mongoimport --uri $env:MONGODB_URI --collection posts --file data/posts.json --jsonArray
mongoimport --uri $env:MONGODB_URI --collection likes --file data/likes.json --jsonArray
mongoimport --uri $env:MONGODB_URI --collection follows --file data/follows.json --jsonArray
mongosh $env:MONGODB_URI --file data/insert_comments.js
mongosh $env:MONGODB_URI --file queries/midterm/check_orphans.js
```

## Queries (run in order)

```powershell
mongosh $env:MONGODB_URI --file queries/midterm/q01_sign_up.js
```

Repeat for q02 to q11. `rejected_insert.js` shows the validator at work.

## Application

```powershell
cd app
npm install
node app.js
```

On macOS or Linux, use `export MONGODB_URI="..."` and write `"$MONGODB_URI"` instead of `$env:MONGODB_URI`.