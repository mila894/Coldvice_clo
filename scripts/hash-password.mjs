// Usage: npm run hash-password -- 'YourStrongPasswordHere'
// Prints a bcrypt hash to paste into ADMIN_PASSWORD_HASH. Never commit the
// plain password anywhere.
//
// IMPORTANT — escaping: a bcrypt hash starts with `$2b$12$...`. Next.js's
// .env loader treats `$...` as a variable reference and will MANGLE the hash
// when it reads .env.local (it silently truncates it, so login always fails
// with "Wrong email or password"). In .env.local you MUST escape every `$`
// as `\$`. The script prints BOTH forms: the raw hash (for Vercel's
// dashboard, where no expansion happens) and the escaped form (for
// .env.local). Quoting the value ('...' or "...") does NOT protect it.
import bcrypt from 'bcryptjs';

const password = process.argv[2];
if (!password || password.length < 10) {
  console.error("Usage: npm run hash-password -- 'YourStrongPasswordHere' (10+ characters)");
  process.exit(1);
}

const hash = await bcrypt.hash(password, 12);
const escaped = hash.replace(/\$/g, '\\$');
console.log('\nFor Vercel dashboard (paste as-is, no escaping):\n');
console.log(hash);
console.log('\nFor .env.local (escape every $ as \\$):\n');
console.log(escaped);
console.log('');
