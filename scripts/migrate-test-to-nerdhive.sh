#!/bin/bash

# MongoDB Atlas Database Migration Script
# Moves collections from 'test' database to 'nerdhive' database

MONGODB_URI="mongodb+srv://techbite88:cT8kcCeJOxSse56U@nodecourse.7lthm.mongodb.net/"

echo "🔍 Checking collections in 'test' database..."

# Check if there are NerdHive collections in test database
COLLECTIONS=$(mongosh "$MONGODB_URI" --quiet --eval "use test; db.getCollectionNames().filter(c => c.match(/^(users|projects|connections|messages)$/)).join(',')")

if [ -z "$COLLECTIONS" ]; then
  echo "✅ No NerdHive data found in 'test' database. You're good to go!"
  echo "📝 New data will be saved to 'nerdhive' database."
  exit 0
fi

echo "📦 Found collections in 'test' database: $COLLECTIONS"
echo ""
echo "🔄 Migrating data from 'test' to 'nerdhive'..."

# Migrate each collection
for collection in $(echo $COLLECTIONS | tr ',' ' '); do
  echo "  → Migrating $collection..."
  
  # Copy collection from test to nerdhive
  mongosh "$MONGODB_URI" --quiet --eval "
    use test;
    var data = db.$collection.find().toArray();
    use nerdhive;
    if (data.length > 0) {
      db.$collection.insertMany(data);
      print('    ✅ Migrated ' + data.length + ' documents');
    } else {
      print('    ℹ️  No documents to migrate');
    }
  "
done

echo ""
echo "✅ Migration complete!"
echo ""
echo "📝 Next steps:"
echo "   1. Restart your NestJS application"
echo "   2. Verify data at: mongodb+srv://...@cluster.mongodb.net/nerdhive"
echo "   3. Use MongoDB Compass: mongodb+srv://techbite88:***@nodecourse.7lthm.mongodb.net/nerdhive"
echo ""
echo "⚠️  Old data in 'test' database is still there. Delete manually after verifying."
