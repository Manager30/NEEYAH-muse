/* eslint-disable @typescript-eslint/no-require-imports */
const loadConfig = require("next/dist/server/config").default;
const path = require("path");
const dir = path.resolve(process.cwd());
try {
  const conf = loadConfig("phase-development-server", dir, {});
  console.log(JSON.stringify(conf, null, 2));
} catch (e) {
  console.error(e.stack || e);
}
