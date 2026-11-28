function parseNumber(value, label, lineNumber, min, max) {
	const parsed = Number(value);
	if (!value || !Number.isFinite(parsed) || parsed < min || parsed > max) {
		throw new Error(
			`Invalid ${label} on line ${lineNumber}: ${value}. Expected a number from ${min} to ${max}.`,
		);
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
		if (type !== "country" && type !== "city") {
			throw new Error(
				`Invalid type on line ${lineNumber}: ${type}. Use "country" or "city".`,
			);
		}
		if (!first || !second) {
			throw new Error(`Invalid empty label on line ${lineNumber}`);
		}

		const lat = parseNumber(latRaw, "latitude", lineNumber, -90, 90);
		const lng = parseNumber(lngRaw, "longitude", lineNumber, -180, 180);

		if (type === "country") {
			countries.push(first);
			nodes.push({ country: first, name: second, lat, lng });
		} else {
			cities.push(first);
			nodes.push({ name: first, country: second, lat, lng });
		}
	}

	if (countries.length === 0)
		throw new Error("countries.txt must contain at least one country");
	if (nodes.length < 2)
		throw new Error("countries.txt must contain at least two nodes");

	return { countries, cities, nodes };
}
