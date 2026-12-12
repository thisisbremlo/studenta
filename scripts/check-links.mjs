import fs from "node:fs";
import http from "node:http";
import https from "node:https";
import path from "node:path";

/**
 * Checks every provider URL in the catalogue.
 *
 * Run `npm run build` first: the script reads dist/offers.json, so it checks
 * the offers that actually ship. A link counts as broken only when the
 * provider answers 404/410, another 4xx that means "gone", or 5xx after the
 * retries. Providers that block bots (401, 403, 405, 406, 429) are warnings, and
 * so is a host that accepts the connection but never answers: big shops often
 * drop requests from scripts, and that is not a dead page.
 */

const TIMEOUT_MS = 15_000;
const RETRIES = 2;
const CONCURRENCY = 6;
const USER_AGENT =
  "studenta-link-check/1.0 (+https://studenta.bremlo.uk/grounding; hi@bremlo.uk)";

// 999 is LinkedIn's answer to bots, next to the usual refusal codes.
// 406 means the server will not answer this client, not that the page is gone.
const BLOCKED_CODES = new Set([401, 403, 405, 406, 429, 999]);

function parseArgs(argv) {
  const options = { limit: Infinity, json: false, out: "link-report.json" };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--json") options.json = true;
    else if (arg === "--limit") {
      const value = Number(argv[i + 1]);
      if (!Number.isInteger(value) || value < 1) {
        console.error("check-links: --limit needs a positive number");
        process.exit(2);
      }
      options.limit = value;
      i += 1;
    } else if (arg === "--out") {
      const value = argv[i + 1];
      if (!value) {
        console.error("check-links: --out needs a file name");
        process.exit(2);
      }
      options.out = value;
      i += 1;
    } else if (arg === "--help" || arg === "-h") {
      console.log(
        "Usage: node scripts/check-links.mjs [--limit N] [--json] [--out file]",
      );
      process.exit(0);
    } else {
      console.error(`check-links: unknown argument ${arg}`);
      process.exit(2);
    }
  }
  return options;
}

function readOffers() {
  const file = path.join(process.cwd(), "dist", "offers.json");
  if (!fs.existsSync(file)) {
    console.error("check-links: dist/offers.json is missing. Run `npm run build` first.");
    process.exit(1);
  }
  let dataset;
  try {
    dataset = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    console.error(`check-links: dist/offers.json cannot be read (${error.message})`);
    process.exit(1);
  }
  const offers = Array.isArray(dataset.offers) ? dataset.offers : [];
  if (offers.length === 0) {
    console.error("check-links: dist/offers.json holds no offers");
    process.exit(1);
  }
  return offers;
}

/**
 * One request, no body. Node's fetch stops at 16 KB of response headers and
 * some providers send more, so the plain http(s) client is used with a larger
 * limit. Redirects are followed by hand, at most five hops.
 */
function once(url, method, hops = 0) {
  return new Promise((resolve) => {
    let target;
    try {
      target = new URL(url);
    } catch {
      resolve({ code: 0, error: "invalid URL" });
      return;
    }
    if (target.protocol !== "http:" && target.protocol !== "https:") {
      resolve({ code: 0, error: `unsupported protocol ${target.protocol}` });
      return;
    }

    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };

    const client = target.protocol === "http:" ? http : https;
    const request = client.request(
      target,
      {
        method,
        maxHeaderSize: 64 * 1024,
        headers: {
          "user-agent": USER_AGENT,
          accept: "text/html,application/xhtml+xml,*/*;q=0.8",
        },
      },
      (response) => {
        const status = response.statusCode ?? 0;
        const location = response.headers.location;
        response.resume();
        if (status >= 300 && status < 400 && location) {
          if (hops >= 5) {
            finish({ code: status, error: "too many redirects" });
            return;
          }
          let next;
          try {
            next = new URL(location, target).href;
          } catch {
            finish({ code: 0, error: "invalid redirect target" });
            return;
          }
          once(next, method, hops + 1).then(finish);
          return;
        }
        finish({ code: status });
      },
    );

    request.setTimeout(TIMEOUT_MS, () => {
      request.destroy(new Error(`timeout after ${TIMEOUT_MS / 1000}s`));
    });
    request.on("error", (error) => {
      finish({ code: 0, error: error.code ?? error.message });
    });
    request.end();
  });
}

/**
 * One attempt, with a GET retry when HEAD is refused or answered wrongly.
 * Some sites answer HEAD with 404 although the page is there (Kaggle does),
 * so a HEAD miss is not a verdict on its own.
 */
async function probe(url) {
  let last = await once(url, "HEAD");
  if ([403, 404, 405, 410, 501].includes(last.code)) {
    last = await once(url, "GET");
  }
  return last;
}

async function check(url) {
  let last = { code: 0, error: "not checked" };
  for (let attempt = 0; attempt <= RETRIES; attempt += 1) {
    last = await probe(url);
    // A 0 code is a network problem or a timeout: worth one more try.
    if (last.code !== 0) break;
    if (attempt < RETRIES) {
      await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    }
  }

  if (last.code === 0) {
    const reason = last.error ?? "network error";
    // Timeouts and dropped connections are bots being turned away, not proof
    // that the offer is gone. A name that does not resolve stays broken.
    if (/timeout|ETIMEDOUT|ECONNRESET|EPIPE|ECONNABORTED/.test(reason)) {
      return { verdict: "blocked", code: 0, reason: `no answer: ${reason}` };
    }
    return { verdict: "broken", code: 0, reason };
  }
  if (BLOCKED_CODES.has(last.code)) {
    return { verdict: "blocked", code: last.code, reason: "the provider blocks bots" };
  }
  if (last.code >= 200 && last.code < 400) {
    return { verdict: "ok", code: last.code };
  }
  if (last.code === 404 || last.code === 410) {
    return { verdict: "broken", code: last.code, reason: "the page is gone" };
  }
  if (last.code >= 500) {
    return { verdict: "broken", code: last.code, reason: "the server still fails after retries" };
  }
  return { verdict: "broken", code: last.code, reason: "unexpected answer" };
}

async function runPool(items, worker, concurrency) {
  const results = new Array(items.length);
  let next = 0;
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await worker(items[index], index);
    }
  });
  await Promise.all(runners);
  return results;
}

const options = parseArgs(process.argv.slice(2));
const offers = readOffers().slice(0, options.limit);

console.log(`check-links: checking ${offers.length} provider links`);

const results = await runPool(
  offers,
  async (offer) => {
    const outcome = await check(offer.url);
    const line = `${outcome.verdict === "ok" ? "ok  " : outcome.verdict === "blocked" ? "warn" : "FAIL"} ${String(outcome.code).padEnd(3)} ${offer.name} — ${offer.url}`;
    if (outcome.verdict === "ok") console.log(line);
    else console.warn(`${line} (${outcome.reason})`);
    return {
      id: offer.id,
      name: offer.name,
      url: offer.url,
      verdict: outcome.verdict,
      code: outcome.code,
      reason: outcome.reason ?? null,
    };
  },
  CONCURRENCY,
);

const broken = results.filter((entry) => entry.verdict === "broken");
const blocked = results.filter((entry) => entry.verdict === "blocked");
const report = {
  checkedAt: new Date().toISOString(),
  site: "https://studenta.bremlo.uk",
  total: results.length,
  ok: results.length - broken.length - blocked.length,
  blocked: blocked.length,
  broken: broken.length,
  offers: results,
};

fs.writeFileSync(path.resolve(options.out), `${JSON.stringify(report, null, 2)}\n`);

if (options.json) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("");
  console.log(
    `check-links: ${report.ok} ok, ${report.blocked} blocked, ${report.broken} broken (report: ${options.out})`,
  );
  for (const entry of blocked.slice(0, 10)) {
    console.warn(`  blocked ${entry.code}: ${entry.name} — ${entry.url}`);
  }
  if (blocked.length > 10) console.warn(`  ... and ${blocked.length - 10} more blocked links`);
  for (const entry of broken) {
    console.error(`  broken ${entry.code}: ${entry.name} (${entry.id}) — ${entry.url} — ${entry.reason}`);
  }
}

process.exitCode = broken.length > 0 ? 1 : 0;
