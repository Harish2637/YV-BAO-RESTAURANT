import { hashOwnerPassword } from "./ownerAuth";
import { resetOwnerAccount } from "./menuDb";

const args = process.argv.slice(2);
function value(name: string) {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : undefined;
}

const username = value("username");
const password = value("password");

if (!username || !password || password.length < 8) {
  console.error("Usage: npm run owner:reset -- --username NewName --password NewPassword");
  console.error("The new password must be at least 8 characters long.");
  process.exit(1);
}

void (async () => {
  await resetOwnerAccount(username.trim(), hashOwnerPassword(password));
  console.log(`Owner credentials reset for ${username.trim()}. Menu data was preserved.`);
})();
