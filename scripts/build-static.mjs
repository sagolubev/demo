import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseCountries } from "./lib/parse-countries.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");

const assets = ["CNAME", "favicon.svg", "css", "fonts", "js"];

function escapeHtml(value) {
	return value
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;");
}

function renderCountryList(countries) {
	return countries
		.map((country, index) => {
			const number = String(index + 1).padStart(2, "0");
			return `<li><span>${number}</span>${escapeHtml(country)}</li>`;
		})
		.join("");
}

function renderCityLine(cities) {
	if (cities.length === 0) return "";
	const labels = cities.map((city) => {
		const label = escapeHtml(city);
		return city === "Yuzhno-Sakhalinsk"
			? `<a href="https://city.n1o.ru/">${label}</a>`
			: label;
	});
	return `<span>+ ${labels.join(" + ")}</span>`;
}

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

for (const entry of assets) {
	await cp(path.join(root, entry), path.join(dist, entry), {
		recursive: true,
		force: true,
	});
}

const source = await readFile(path.join(root, "countries.txt"), "utf8");
const { countries, cities } = parseCountries(source);

const html = await readFile(path.join(root, "index.html"), "utf8");
const rendered = html
	.replace("<!--COUNTRY_LIST-->", renderCountryList(countries))
	.replace("<!--CITY_LIST-->", renderCityLine(cities));

await writeFile(path.join(dist, "index.html"), rendered, "utf8");

console.log(
	`Built static site in ${path.relative(root, dist)}/ (${countries.length} countries pre-rendered)`,
);
