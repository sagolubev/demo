import assert from "node:assert/strict";
import { test } from "node:test";
import { parseCountries } from "./parse-countries.mjs";

test("parses countries and cities into nodes", () => {
	const source = [
		"# comment",
		"",
		"country | Russia | Moscow | 55.7558 | 37.6173",
		"city | Bali | Indonesia | -8.4095 | 115.1889",
	].join("\n");

	const { countries, cities, nodes } = parseCountries(source);

	assert.deepEqual(countries, ["Russia"]);
	assert.deepEqual(cities, ["Bali"]);
	assert.equal(nodes.length, 2);
	assert.deepEqual(nodes[0], {
		country: "Russia",
		name: "Moscow",
		lat: 55.7558,
		lng: 37.6173,
	});
	assert.deepEqual(nodes[1], {
		name: "Bali",
		country: "Indonesia",
		lat: -8.4095,
		lng: 115.1889,
	});
});

test("ignores blank lines and comments, collapses inner whitespace", () => {
	const source = [
		"# header",
		"country |  North   Cyprus | North Nicosia | 35.1983 | 33.3631",
		"",
		"country | Germany | Berlin | 52.52 | 13.405",
	].join("\n");
	const { countries } = parseCountries(source);
	assert.deepEqual(countries, ["North Cyprus", "Germany"]);
});

test("handles CRLF line endings", () => {
	const source =
		"country | A | a | 1 | 2\r\ncountry | B | b | 3 | 4\r\n";
	const { nodes } = parseCountries(source);
	assert.equal(nodes.length, 2);
});

test("rejects wrong field count", () => {
	assert.throws(
		() => parseCountries("country | A | a | 1"),
		/Expected 5 pipe-separated fields/,
	);
});

test("rejects non-numeric coordinates", () => {
	assert.throws(
		() => parseCountries("country | A | a | north | 2\ncountry | B | b | 3 | 4"),
		/Invalid latitude/,
	);
});

test("accepts boundary coordinates", () => {
	const source =
		"country | North Pole | pole | 90 | 180\ncountry | South Pole | pole | -90 | -180";
	const { nodes } = parseCountries(source);
	assert.deepEqual(
		nodes.map(({ lat, lng }) => [lat, lng]),
		[
			[90, 180],
			[-90, -180],
		],
	);
});

test("rejects out-of-range coordinates", () => {
	const lines = [
		"country | A | a | 91 | 2",
		"country | A | a | -91 | 2",
		"country | A | a | 1 | 181",
		"country | A | a | 1 | -181",
		"city | A | B | 91 | 2",
	];
	for (const line of lines) {
		assert.throws(
			() => parseCountries(`${line}\ncountry | B | b | 3 | 4`),
			/Invalid (latitude|longitude)/,
		);
	}
});

test("rejects empty coordinates", () => {
	for (const line of [
		"country | A | a |  | 2",
		"country | A | a | 1 |  ",
	]) {
		assert.throws(
			() => parseCountries(`${line}\ncountry | B | b | 3 | 4`),
			/Invalid (latitude|longitude)/,
		);
	}
});

test("rejects empty labels", () => {
	const lines = [
		"country |  | a | 1 | 2",
		"country | A |  | 1 | 2",
		"city |  | A | 1 | 2",
		"city | A |  | 1 | 2",
	];
	for (const line of lines) {
		assert.throws(
			() => parseCountries(`${line}\ncountry | B | b | 3 | 4`),
			/Invalid empty label/,
		);
	}
});

test("rejects unknown type", () => {
	assert.throws(
		() => parseCountries("planet | Mars | x | 1 | 2\ncountry | B | b | 3 | 4"),
		/Invalid type/,
	);
});

test("requires at least one country", () => {
	assert.throws(
		() => parseCountries("city | A | x | 1 | 2\ncity | B | y | 3 | 4"),
		/at least one country/,
	);
});

test("requires at least two nodes", () => {
	assert.throws(
		() => parseCountries("country | A | a | 1 | 2"),
		/at least two nodes/,
	);
});
