// Fills the load test database with 1,000 links: load000, load001 ... load999.
// Safe to run again: it deletes nothing and keeps links that already exist.
// Run it with: npm run load:fill
import mongoose from 'mongoose';

// Written here and not read from .env, so it can never touch another database.
const DATABASE = 'mongodb://127.0.0.1:27017/url-shortener-load';
const LINK_COUNT = 1000; // load/redirect.js uses the same number

const links = Array.from({ length: LINK_COUNT }, (_, i) => {
  const number = String(i).padStart(3, '0');
  return {
    code: `load${number}`,
    url: `https://example.com/load/${number}`,
    createdAt: new Date(),
  };
});

await mongoose.connect(DATABASE, { serverSelectionTimeoutMS: 5000 });
try {
  const collection = mongoose.connection.collection('links');
  const result = await collection.bulkWrite(
    links.map((link) => ({
      updateOne: {
        filter: { code: link.code },
        update: { $setOnInsert: link },
        upsert: true,
      },
    })),
  );
  const total = await collection.countDocuments();
  console.log(
    `${mongoose.connection.name}: added ${result.upsertedCount}, total ${total} links`,
  );
} finally {
  await mongoose.disconnect();
}
