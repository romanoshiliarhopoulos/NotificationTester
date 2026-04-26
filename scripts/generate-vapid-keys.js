const webpush = require("web-push");
const keys = webpush.generateVAPIDKeys();
console.log("\nAdd these to your .env.local file:\n");
console.log(`VAPID_PUBLIC_KEY=${keys.publicKey}`);
console.log(`VAPID_PRIVATE_KEY=${keys.privateKey}`);
console.log(`VAPID_EMAIL=mailto:you@example.com`);
console.log(`ADMIN_PASSWORD=yourpassword\n`);
