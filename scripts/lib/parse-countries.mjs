function parseNumber(value, label, lineNumber) {
	const parsed = Number(value);
	if (!Number.isFinite(parsed)) {
		throw new Error(`Invalid ${label} on line ${lineNumber}: ${value}`);
	}
	return parsed;
}

function cleanPart(value) {
	return value.trim().replace(/\s+/g, " ");
}

export function parseCountries(source) {
	const countries = [];
	const cities = [];
	const nodes = [];

	for (const [index, rawLine] of source.split(/\r?\n/).entries()) {
		const lineNumber = index + 1;
		const line = rawLine.trim();
		if (!line || line.startsWith("#")) continue;

		const parts = rawLine.split("|").map(cleanPart);
		if (parts.length !== 5) {
			throw new Error(
				`Invalid format on line ${lineNumber}. Expected 5 pipe-separated fields.`,
			);
		}

		const [type, first, second, latRaw, lngRaw] = parts;
		const lat = parseNumber(latRaw, "latitude", lineNumber);
		const lng = parseNumber(lngRaw, "longitude", lineNumber);

		if (type === "country") {
			countries.push(first);
			nodes.push({ country: first, name: second, lat, lng });
		} else if (type === "city") {
			cities.push(first);
			nodes.push({ name: first, country: second, lat, lng });
		} else {
			throw new Error(
				`Invalid type on line ${lineNumber}: ${type}. Use "country" or "city".`,
			);
		}
	}

	if (countries.length === 0)
		throw new Error("countries.txt must contain at least one country");
	if (nodes.length < 2)
		throw new Error("countries.txt must contain at least two nodes");

	return { countries, cities, nodes };
}
