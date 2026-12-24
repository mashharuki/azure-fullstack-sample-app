// Static Web Apps のセキュリティヘッダーを書き出す。API の URL はデプロイするまで決まらない。
import { writeFileSync } from "node:fs";

const apiOrigin = new URL(process.argv[2]).origin;
const config = {
  globalHeaders: {
    "Content-Security-Policy": `default-src 'self'; connect-src 'self' ${apiOrigin}; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'`,
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
  },
};
writeFileSync(
  new URL("../apps/web/dist/staticwebapp.config.json", import.meta.url),
  `${JSON.stringify(config, null, 2)}\n`,
);
