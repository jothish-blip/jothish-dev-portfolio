import assert from "node:assert/strict";

const base = process.argv[2] || "http://localhost:3000";
const origin = "https://www.webjothishanalyst.site";
const main = ["/", "/about", "/resume", "/contact", "/skills"];
const policies = ["/privacy-policy", "/terms-and-conditions", "/security-policy", "/cookie-policy", "/responsible-disclosure"];

async function read(path) {
  const response = await fetch(new URL(path, base), {
    redirect: "manual", headers: { "user-agent": "Googlebot" },
  });
  assert.equal(response.status, 200, path + " HTTP " + response.status);
  assert.doesNotMatch(response.headers.get("x-robots-tag") || "", /noindex/i);
  return response.text();
}

const robots = await read("/robots.txt");
assert(robots.includes("Sitemap: " + origin + "/sitemap.xml"));
const sitemap = await read("/sitemap.xml");
const paths = Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), ([, url]) => {
  assert.equal(new URL(url).origin, origin);
  return new URL(url).pathname;
});
for (const path of main) assert(paths.includes(path), path + " missing from sitemap");
for (const path of policies) assert(!paths.includes(path), path + " listed in sitemap");

const titles = new Set();
const descriptions = new Set();
for (const path of [...paths, ...policies]) {
  const html = await read(path);
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
  assert.equal(canonical && new URL(canonical).href, origin + path, path + " canonical");
  assert.doesNotMatch(html, /<meta name="(?:robots|googlebot)" content="[^"]*noindex|YOUR_GOOGLE_VERIFICATION_CODE_HERE/i);
  if (main.includes(path)) {
    const title = html.match(/<title>(.*?)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
    assert(title?.includes("Jothish Gandham") && description, path + " metadata");
    titles.add(title);
    descriptions.add(description);
    assert.match(html, /<h1[ >]/);
    const graphs = Array.from(html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g), m => JSON.parse(m[1]));
    assert(graphs.some(g => g["@graph"]?.some(node => node["@type"] === "Person")), path + " identity");
    if (path === "/") {
      for (const link of main.slice(1)) assert(html.includes('href="' + link + '"'), "missing link " + link);
    }
  }
  console.log("OK", path);
}
assert.equal(titles.size, main.length);
assert.equal(descriptions.size, main.length);
