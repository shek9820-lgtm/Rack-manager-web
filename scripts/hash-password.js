const b=require('bcryptjs');const p=process.argv[2];if(!p){console.log('Usage: npm run hash -- "YourPassword"');process.exit(1)}
console.log(b.hashSync(p,12));
