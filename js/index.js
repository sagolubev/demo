(() => {
	const root = document.getElementById("globe");
	const pre = document.getElementById("ascii-globe");
	const svg = document.getElementById("route-layer");
	const fieldCanvas = document.getElementById("ascii-field");
	const animationToggle = document.getElementById("animation-toggle");

	let paused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	const TAU = Math.PI * 2;
	const COLS = 100;
	const ROWS = 60;
	const TEX_W = 300;
	const TEX_H = 75;
	const ROTATION_MS = 18000;
	const MAX_BETA = Math.PI / 2 - 0.2;
	const GLOBE_FRAME_MS = 1000 / 30;
	const FIELD_FRAME_MS = 1000 / 45;
	const LAND = new Set(["g", "@", "H", "#", "O", "W", "V", "X", "L", "Y"]);
	const FIELD_CHARS = "+=*.#|/\\<>{}[]():;-_01XOABCDEFHTMLJSONMD";

	const countryData = window.N1O_COUNTRY_DATA || {
		countries: [],
		cities: [],
		nodes: [],
	};
	const nodes = Array.isArray(countryData.nodes) ? countryData.nodes : [];

	function renderCountryPanel() {
		const list = document.getElementById("country-list");
		const cityList = document.getElementById("city-list");
		if (list) {
			list.replaceChildren(
				...(countryData.countries || []).map((country, index) => {
					const item = document.createElement("li");
					const number = document.createElement("span");
					number.textContent = String(index + 1).padStart(2, "0");
					item.append(number, country);
					return item;
				}),
			);
		}
		if (cityList && !cityList.textContent.trim()) {
			const cities = countryData.cities || [];
			cityList.textContent = cities.length ? `+ ${cities.join(" + ")}` : "";
		}
	}

	const WORLD_TEXTURE =
		`............................................................................................................................................................................................................................................................................................................
............................................................................................................................................................................................................................................................................................................
...........................................................................................................................................................................HHHHHHHHHHHHHHHH..........................H......................................................................................
.....................................................................HHHH.......................HHHHH.HHH..HHHHH................................................HH......ggg@@@@@@@@@@@@@@@@@@gggggggggg...gggggg@@@@@@@@@ggggg...HHHHH......................................................................
..............................................................HH..H..g...H..........................HHHH....HHH................HH...ggggg.g.........................H..g@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@g.......g@@@@@@@g@gg@g@g.g.HHHHH.H...HHH........................................................
...............................HHHH....................HH.....ggggHHHHHHH....................HHHHHHH..............................HHH.H...H............................g@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@gggggggg.H....H.ggggggg..g.H..HH...HHHHHHHH........H................................................
........................HHHH.H.....HH........HH.....HHH.ggggg@@@@@@@@@@@@gggggHHHHH...............HH.gg.H............................................................H.g@@@@@@@@@@@@@@@@@@@@@@@@@@@@g.H...............HH.ggg.ggg.gg.ggH.g.H.HH..HH...........H..............................................
H......................HH....gggg.HHHHHH..g@@@@gggg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@ggg.g.HgH.gggH........Hg@gH.............................................................g@g@@@@@@@@@@@@@@@@@@@@@@@@g.............HHH.g@ggg@@gg@@g.H.gg.gg.HH.g@g.ggggg@@g.ggggH.........................H.................HH
HH......H........gggggg@@@@@@@@@@@@@@@@@gg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@..@@@gHHH....HHHHH..HH.........HHH..ggggggggg..HHH..............................H..g@@@@@@@@@@@@@@@@@@@@ggg............gg@@@@g....g@@...HH.ggg..HHHgggg@@@@@ggg.HH......g....HHHHH.......ggggggg@gggg.HH...........H
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@.g@@@g@@@@@@g@ggg@ggggH.gHHH.ggggg@@@@@@@@@@@@@@@g.........................H..........HHH.g@@@@@@@@@@@@@@@g......H..gg@@@@g...H...g@@g.g@@@@@g@@ggggg@@@gggggg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@gg.H...HHHHgggg
.g@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@g@gg....@@@@@@@@g.Hg@@@@@@g.H...................Hggggggg...........HHHg@@@@@@@@@.H.......H...@@@@g.H....HH.gg.gg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@gggg.H..H.gg.HHH
H..ggg@@@@@@@gg@@gg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@ggHH.g@@@@@@gg.H.........H........HHH.................Hg@@@@@gH..........H..gg..H.H..HH.H.HH...H.g@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@ggg.H..HH.......
......H.....ggg....H.g@@ggggggg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@ggggggH.Hg@@@@@@@@@g.......................................Hg..HH.............H..Hgg@@@@g.............H@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@ggggg...ggggg@@@@@@@gg.H...........
.............Hg@gg.H..HH.......H.gg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@g....HH@@@g.....H.....H.g...............................................Hg@@ggg@@@@@@..........HHH.g@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@gH...........H.g.gg.HH...............
..............Hg@@@@H.............H.g@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@gHHH..gg.ggH........@gg.H.........................................HH.@@@@@@@@@@@@@.HH.HHH..gg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@gg.H...............H..HH.HHH.............
................H.@g..........H..gggg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@g@ggggg@@g..H...g@g.Hg@gH.....................................Hg@@@@@@@@@@@@@@@@@g.Hg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@g.H............................HHH.........
..................H.H.........ggH@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@gg.g.gg.H.HHH......................................g..gggggg@@@@@@@@@@gg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@gg...........................................
..............................Hg.g@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@ggg.H.........................................ggggH.HHHgggg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@gg.H............................................
..............................H...Hg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@g.H..g@@@@@@@g.g@g..g@@@@@@@@@@@@gg@@@@@@@@@@@...........................................HHH......g@g@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@...............................................
...........................HH.ggH...Hgggg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@g....@@@@gg.H.HHH..Hg@@@@@@@@gg..g@...ggg@@@@.HH...H............................................HH.HH.g@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@...............................................
..............................HHgH.......Hg@@@@@gg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@g.H.Hg@@@@@gHHH.ggg....@ggg@@gHH....H.g......g@@@@@@@...................................................H.gg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@...............................................
...............................Hg.........Hg@gHH.HHg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@...H@@@@@@@@@@@@@@@@@@g.Hg@gH.HgHH........H..g@@@@@@g.....................................................Hg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@gH..............................................
.................................@ggHHH...g@gH..H.g@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@...g@@@@@@@@@@@.gg..g.HHH..H....HH..gg......HH...g.HH.......................................................g@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@g................................................
.................................HH.g.gg.H.......Hg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@..H.................Hg@@@@@@@@@ggg@.H........................................................H.g@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@g...................................................
.......................................H........H@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@HHHHHHHH.gggH.HHggg@@@@@@@@@@@@@@@@@g..........................................................H.@@@@@@@@@@@@@@@@@@@@@@@@@@gg@.....................................................
.................................................@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@gH.@@@@@@@@@@@@@@@@@@@@@@@gg@@@@@@@@@@@@@@@@@@@@@@@.H..........................................................@..HHH.g...gg@@@@@@@@@@@@g.gH.....................................................
..................................................@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@ggggHHHg@@@@@@@@@g..@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@g.......................................................H@g...........H@@@@@@@@@@gH.gH......................................................
................................................HHHg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@g.HHH.HHHHg.HHg@@@@@@@@@@gHH@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@....................................................H................g@@@@@@@gHH..........................................................
....................................................H..ggg@g@@@@@@@@@@@@@gggg@@@@@@@@@@@@g@g.........g@@@@@@@@@@@@@@@...g@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@g..................................................H...HHH..........g@@@@@@...H..........................................................
.........................................................HgHHg@@@@@@@@@@.....Hgg@@@@@@@@@.HH..........@@@@@@@@@@@@@@...@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@g............................................H..HH..H.......@@......@@@@@@g..........................................H...................
................................................g.........HHHg@@@@@@@g@........H.g@@@@@@@H............H.gg@@@@@@@@gH.Hg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@.......................................H.HH.HH.HH..H........g@@gggg@@@g..H...............................................................
.................................................g..........@@@@@@@@..HH..........H@@@@@..................H.g@@@@@.H.g@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@gH....H...............................H.................Hgggg@@@.HHHH....................................................................
.............................................H............H@@@@@gg.@H...H..........g@@@g.....................HHH.g.@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@g............................................HH..........@@g.HH..........................................................................
...............................................gH.H........H.@g....gH...............@@g.....................ggg...@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@g.H....................................H...H..gg.@g........@...............................................................................
............................................Hg.....HH.........H....gH.............g.H.H.....................g@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@g.......................................g@@@@@@@@g@@@gg..g..................................................................................
............................................H.H.H.H.g............g..HHH............H.........................g@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@gHH..g@ggg@@g.H..................................H...g@@@@@@@@@@@@@@@......................................................................................
...................................................H@@@.H......H@gH.g..........................................g@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@HHH...........H....................................@@@@@@@@@@@@@@@@@@@@@g.....................................................................................
..........................................Hg..HHHH..@@@@@ggH...ggg@gH...........................................Hg@@@@@@@@@@@@@@@@@@@@@@@@@@@@H................................................H@@@@@@@@@@@@@@@@@@@@@@@gH...................................................................................
...........................H......HHH..g.H...HH......@@@@@g..HHg@@.H..............................................Hg@@@@@@@@@@@@@@@@@@@@@@@@@@.............................................H.gg@g@@@@@@@@@@@@@@@@@@@@@@@@H.......HH.........................................................................
......................H......H.g@@@@g.gH.HHHH..Hg.g......H..H.@@gHH.................................................H@@@@@@@@@@@@@@@@@@@@@@@gH.......................................H.ggg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@H..................................................................................
....................H..H.HH.g@@@@@gH.HH........HHHH....HHHHH...H.....................................................g@@@@@@@@@@@@@@@@@@@@@g.......................................gg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@...................................................................................
...............HHHHH....H..g.Hggg.......H...H.HHHHHHHHH...HHH........................................................@@@@@@@@@@@@@@@@@@@@@@H.......................................g@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@gH...................................................................................
...............HH.......HHH............HHH....HH.HH..................................................................@@@@@@@@@@@@@@@@@@@@@g..........................................@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@g.....................................................................................
...............................@....gg@@g...H.......................................................................g@@@@@@@@@@@@@@@@@@@@@gH.........................................Hg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@g......................................................................................
H........HH.................Hg@@H..H.@@@@@gg@gH.............................................................g@g.H...g@@@@@@@@@@@@@@@@@@@@@@g...........................................@@@@@@@@@@@@@@@@@@@@@@@@@@@@g........................................................................................
H........H..................g@@@ggg@@@@@@@@@@@@gH...........................................................H@@@@H...H.g@@@@@@@@@@@@@@@@@@@@H.........................................H@@@@@@@@@@@@@@@@@@@@@@@@@g.H.........................................................................................
............H............H.g@@@@@@@@@@@@@@@@@@@@@g..HH.......................................................g@@@H......H@@@@@@@@@@@@@@@@@gH............................................@@@@@@@@@@@@@@@@@@@@@@@@............................................................................................
...........H.............g@@@@@@@@@@@@@@@@@@@@@@@@@@@@gH......................................................g@@g.......@@@@@@@@@@@@@@@@@H..............................................ggg@@@@@@@@@@@@@@@@@@@@g...........................................................................................
......................Hg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@.......................................................HggH......H.g@@@@@@@@@@@@@@g..................................................H.g@@@@@@@@@@@@@@@@@g...........................................................................................
......................g@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@H..................................................................H@@@@@@@@@@@@@gH.....................................................@@@@@@@@@@@@@@@@@@H..........................................................................................
......................g@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@H....................................................................Hg@@@@@@@@@@gH.......................................................@@@@@@@@@@@@@@@@@...........................................................................................
......................Hg@@@@@@@@@@@@@@g.HH..ggg@@@@@@g........................................................................g@@@@@@@@H........................................................Hg@@@@@@@@@@@@@@@g..........................................................................................
.....H.................Hg@@@@@@@@@gg..........HHHH.gg..........................................................................HH....g............................................................Hgggg@@@@@@@@@@@H.........................................................................................
.HH..H..................Hgg@@@@@@..H..................................................................................................................................................................@@@@@@@@@@@@gH........................................................................................
.H.@......................HH.H.HH.....................................................................................................................................................................H...@@@@@@@@@H........................................................................................
....H.gH...................ggH..............................................................................................................................................................................g@@@@@g.........................................................................................
.....H.gg.H...............H.H..............................................................................................................................................................................Hgg@@@@g.........................................................................................
.......H.g....................................................................................................................................................................................................g@@@@@........................................................................................
............................................................................................H.................................................................................................................g@@@@@g.......................................................................................
......................................................................................................................................................................................................HHH.....Hg@@@@g.......................................................................................
.......................................................................................................................................................................................................H.....H.@ggg.H.......................................................................................
.............................................................................................................................................................................................................H..HH..........................................................................................
............................................................................................................................................................................................................................................................................................................
............................................................................................................................................................................................................................................................................................................
....................................................................................................................................................................................................HHHHH...................................................................................................
.......................................................HHH.....HHHH....................................HHHH..........................................................................................HHHH.g.H...............................................................................................
.....................H..H..H..gggggg@@@@@@ggggggggggggg@@@gggg@@@@gggggggggggggg..HHH.......H........gg@@@@@g...HHH.......................................................................................H.gg.H............................................................................................
..........HHHHHH.gggg@gg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@gg..HH.gg@@@@@@@@@@@@@@@@@@@@@@g....gg.HHHHHHHHH.HH.HHHHHHHHHHH....H..H............................................H.g@@@..ggHHH.......................................................................................
.........gg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@g...@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@ggg@gg@gg@g.HH......................................@@@@@.ggg...H..H......HHHHHHH....HH................................................................
...........H..g@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@g.HHH................................H.gg@@@@@@@@@gg@@@ggg@@@@@@@@@@@@g..HHHHHH...g.g.g.g..gg........HHH..H.H............................
.........HHH.Hg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@gggg...H.........HH...............HHH...g.g@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@ggg..HH...H..................
...........HHHH.g@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@ggggg...H.....g@@@@g.H......HH..HH.H.H..HHggggg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@gg....H..HH.H.............
............HH..@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@gggggg.HHH......HH...H....gggg@ggg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@ggg.HH...HH..............
.....ggggg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@ggg@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@ggggggg........HH...
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@`.split(
			/\r?\n/,
		);

	let texture = WORLD_TEXTURE;
	let frame = 0;
	let globeLastRender = 0;
	let resumeField = () => {};
	let pauseField = () => {};

	const state = {
		startedAt: performance.now(),
		angleOffset: 5.5,
		beta: -0.08,
		active: 0,
		lastActiveAt: 0,
		dragging: false,
		grab: {
			x: 0,
			y: 0,
			angleOffset: 0,
			beta: 0,
			timeAtGrab: 0,
		},
	};

	function hash(x, y) {
		const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
		return n - Math.floor(n);
	}

	function camera(alpha, beta) {
		const sinA = Math.sin(alpha);
		const cosA = Math.cos(alpha);
		const sinB = Math.sin(beta);
		const cosB = Math.cos(beta);
		const cx = 2 * cosA * cosB;
		const cy = 2 * sinA * cosB;
		const cz = 2 * sinB;
		return {
			m: [
				-sinA,
				cosA,
				0,
				0,
				cosA * sinB,
				sinA * sinB,
				-cosB,
				0,
				cosA * cosB,
				sinA * cosB,
				sinB,
				0,
				cx,
				cy,
				cz,
				1,
			],
			cx,
			cy,
			cz,
		};
	}

	function currentAngle(now) {
		if (paused) return state.angleOffset;
		if (state.dragging) {
			return (
				(((state.grab.timeAtGrab - state.startedAt) % ROTATION_MS) /
					ROTATION_MS) *
					TAU +
				state.angleOffset
			);
		}
		return (
			(((now - state.startedAt) % ROTATION_MS) / ROTATION_MS) * TAU +
			state.angleOffset
		);
	}

	function fieldChar() {
		return FIELD_CHARS[Math.floor(Math.random() * FIELD_CHARS.length)];
	}

	function initAsciiField() {
		if (!fieldCanvas) return;
		const ctx = fieldCanvas.getContext("2d");
		if (!ctx) return;

		const mouse = { x: -1000, y: -1000, active: false };
		const cellW = 7.2;
		const cellH = 16;
		const radiusPx = 130;
		let width = 0;
		let height = 0;
		let columns = 0;
		let rows = 0;
		let cells = [];
		let heat = [];
		const sweeps = [];
		let tick = 0;
		let fieldFrame = 0;
		let fieldLastDrawAt = 0;

		function rebuild() {
			const rect = fieldCanvas.getBoundingClientRect();
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			width = Math.max(1, rect.width);
			height = Math.max(1, rect.height);
			fieldCanvas.width = Math.round(width * dpr);
			fieldCanvas.height = Math.round(height * dpr);
			fieldCanvas.style.width = `${width}px`;
			fieldCanvas.style.height = `${height}px`;
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			fieldLastDrawAt = 0;

			columns = Math.ceil(width / cellW);
			rows = Math.ceil(height / cellH);
			cells = Array.from({ length: rows }, (_, row) =>
				Array.from({ length: columns }, (_, col) => {
					const x = col / Math.max(1, columns - 1);
					const y = row / Math.max(1, rows - 1);
					const baseDensity =
						x < 0.42 ? 0.15 + 0.55 * x : 0.4 + (x - 0.42) * 0.95;
					const verticalFade =
						y < 0.08 ? y / 0.08 : y > 0.92 ? (1 - y) / 0.08 : 1;
					const present =
						hash(col * 11 + row, row * 17 + col) < baseDensity * verticalFade;
					return {
						char: present ? fieldChar() : " ",
						baseOpacity: present
							? (0.018 + 0.18 * hash(col, row)) * verticalFade
							: 0,
						morphRate: hash(row * 3, col * 5),
					};
				}),
			);
			heat = Array.from({ length: rows }, () =>
				Array.from({ length: columns }, () => 0),
			);
			draw();
		}

		function trackMouse(event) {
			const rect = fieldCanvas.getBoundingClientRect();
			const x = event.clientX - rect.left;
			const y = event.clientY - rect.top;
			mouse.active = x >= 0 && y >= 0 && x < rect.width && y < rect.height;
			if (mouse.active) {
				mouse.x = x;
				mouse.y = y;
			}
		}

		function draw(step = 1) {
			tick += step;
			ctx.clearRect(0, 0, width, height);

			const scanColumn = ((0.55 * tick) % (columns + 42)) - 14;
			if (tick % 46 === 0 && sweeps.length < 4) {
				const row = Math.floor(hash(tick, columns) * rows);
				const startMin = Math.floor(0.35 * columns);
				const startCol =
					startMin +
					Math.floor(hash(row, tick) * Math.max(1, (columns - startMin) * 0.5));
				const length = Math.min(
					columns - startCol,
					10 + Math.floor(30 * hash(tick, row)),
				);
				sweeps.push({
					row,
					startCol,
					length,
					progress: 0,
					speed: 0.55 + 0.65 * hash(row + tick, length),
				});
			}

			for (let i = sweeps.length - 1; i >= 0; i -= 1) {
				sweeps[i].progress += sweeps[i].speed;
				if (sweeps[i].progress > sweeps[i].length + 18) sweeps.splice(i, 1);
			}

			if (mouse.active) {
				const centerCol = Math.floor(mouse.x / cellW);
				const centerRow = Math.floor(mouse.y / cellH);
				const colRadius = Math.ceil(radiusPx / cellW);
				const rowRadius = Math.ceil(radiusPx / cellH);
				const rowStart = Math.max(0, centerRow - rowRadius);
				const rowEnd = Math.min(rows - 1, centerRow + rowRadius);
				const colStart = Math.max(0, centerCol - colRadius);
				const colEnd = Math.min(columns - 1, centerCol + colRadius);

				for (let row = rowStart; row <= rowEnd; row += 1) {
					for (let col = colStart; col <= colEnd; col += 1) {
						const dx = (col - centerCol) * cellW;
						const dy = (row - centerRow) * cellH;
						const distance = Math.sqrt(dx * dx + dy * dy);
						if (distance < radiusPx) {
							heat[row][col] = Math.max(
								heat[row][col],
								(1 - distance / radiusPx) ** 1.5,
							);
						}
					}
				}
			}

			ctx.font =
				"12px Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace";
			ctx.textBaseline = "top";

			for (let row = 0; row < rows; row += 1) {
				for (let col = 0; col < columns; col += 1) {
					heat[row][col] *= 0.88;
					const cell = cells[row][col];
					const h = heat[row][col];
					const morphBoost = h > 0.3 ? 0.12 * h : 0;
					if (
						cell.baseOpacity > 0 &&
						hash(row + tick, col * 13) < 0.035 * cell.morphRate + morphBoost
					) {
						cell.char = hash(col + tick, row) > 0.08 ? fieldChar() : " ";
					}

					let opacity = cell.baseOpacity;
					const scanDistance = Math.abs(col - scanColumn);
					if (scanDistance < 14)
						opacity +=
							0.2 * (0.5 * Math.cos((scanDistance / 14) * Math.PI) + 0.5);

					for (const sweep of sweeps) {
						if (
							row === sweep.row &&
							col >= sweep.startCol &&
							col < sweep.startCol + sweep.length
						) {
							const offset = col - sweep.startCol;
							if (offset <= sweep.progress) {
								opacity = Math.max(
									opacity,
									0.4 * Math.max(0, 1 - (sweep.progress - offset) / 12),
								);
								if (Math.abs(offset - sweep.progress) < 1)
									opacity = Math.max(opacity, 0.55);
							}
						}
					}

					if (h > 0.01) opacity += 0.45 * h;

					if (cell.char !== " ") {
						ctx.fillStyle = `rgba(33, 37, 41, ${Math.min(opacity, 0.65)})`;
						ctx.fillText(cell.char, cellW * col, cellH * row);
					} else if (h > 0.3) {
						ctx.fillStyle = `rgba(33, 37, 41, ${0.35 * h})`;
						ctx.fillText(fieldChar(), cellW * col, cellH * row);
					}
				}
			}
		}

		function start() {
			rebuild();
			const loop = (now) => {
				if (!fieldLastDrawAt || now - fieldLastDrawAt >= FIELD_FRAME_MS) {
					const step = fieldLastDrawAt
						? Math.max(
								1,
								Math.min(3, Math.round((now - fieldLastDrawAt) / FIELD_FRAME_MS)),
							)
						: 1;
					draw(step);
					fieldLastDrawAt = now;
				}
				fieldFrame = window.requestAnimationFrame(loop);
			};
			resumeField = () => {
				if (fieldFrame || paused || document.hidden) return;
				fieldLastDrawAt = 0;
				fieldFrame = window.requestAnimationFrame(loop);
			};
			pauseField = () => {
				window.cancelAnimationFrame(fieldFrame);
				fieldFrame = 0;
			};
			if (!paused && !document.hidden) {
				fieldFrame = window.requestAnimationFrame(loop);
			}
		}
		if (document.fonts?.ready) document.fonts.ready.then(start);
		else start();

		document.addEventListener("visibilitychange", () => {
			if (document.hidden) {
				if (fieldFrame) {
					window.cancelAnimationFrame(fieldFrame);
					fieldFrame = 0;
				}
			} else {
				resumeField();
			}
		});

		window.addEventListener("resize", rebuild, { passive: true });
		window.addEventListener("mousemove", trackMouse, { passive: true });
		window.addEventListener(
			"pointerleave",
			() => {
				mouse.active = false;
			},
			{ passive: true },
		);
		window.addEventListener("blur", () => {
			mouse.active = false;
		});
	}

	function renderAscii(angle, beta) {
		const { m, cx, cy, cz } = camera(0, beta);
		const camLen2 = cx * cx + cy * cy + cz * cz;
		const cells = Array(COLS * ROWS).fill(" ");
		const shades = Array(COLS * ROWS).fill(0);

		for (let row = 0; row < ROWS; row += 1) {
			for (let col = 0; col < COLS; col += 1) {
				const sx = -((col - COLS / 2 + 0.5) / (COLS / 2)) * 0.58;
				const sy = ((row - ROWS / 2 + 0.5) / (ROWS / 2)) * 0.58;
				const sz = -1;

				const px = sx * m[0] + sy * m[4] + sz * m[8] + m[12];
				const py = sx * m[1] + sy * m[5] + sz * m[9] + m[13];
				const pz = sx * m[2] + sy * m[6] + sz * m[10] + m[14];

				let dx = px - cx;
				let dy = py - cy;
				let dz = pz - cz;
				const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
				dx /= len;
				dy /= len;
				dz /= len;

				const b = (dx * cx + dy * cy + dz * cz) ** 2 - camLen2 + 1;
				if (b < 0) continue;

				const distance = -Math.sqrt(b) - (dx * cx + dy * cy + dz * cz);
				const wx = cx + distance * dx;
				const wy = cy + distance * dy;
				const wz = cz + distance * dz;

				const v = -wz / 2 + 0.5;
				let u = Math.atan(wy / wx) / Math.PI + 0.5 + angle / TAU;
				u -= Math.floor(u);

				const tx = Math.min(TEX_W - 1, Math.max(0, Math.floor(TEX_W * u)));
				const ty = Math.min(TEX_H - 1, Math.max(0, Math.floor(TEX_H * v)));
				const ch = texture[ty]?.[tx] || " ";
				const idx = row * COLS + col;
				cells[idx] = ch;

				const limb = Math.max(0, Math.min(1, Math.sqrt(wx * wx + wy * wy)));
				const light = 1 - limb ** 2.4 * 0.42;
				shades[idx] = Math.max(0, Math.min(4, Math.floor(light * 4.9)));
			}
		}

		let html = "";
		for (let row = 0; row < ROWS; row += 1) {
			let col = 0;
			while (col < COLS) {
				const ch = cells[row * COLS + col];
				const land = LAND.has(ch);
				const shade = shades[row * COLS + col];
				let text = ch;
				col += 1;
				while (col < COLS) {
					const next = cells[row * COLS + col];
					const nextLand = LAND.has(next);
					const nextShade = shades[row * COLS + col];
					if (nextLand !== land || nextShade !== shade) break;
					text += next;
					col += 1;
				}
				html += `<span class="${land ? "land" : "water"} shade-${shade}">${text}</span>`;
			}
			if (row !== ROWS - 1) html += "\n";
		}
		pre.innerHTML = html;
	}

	function projectNode(lat, lng, angle, beta) {
		let s = (180 - lng) / 360 - angle / TAU;
		s -= Math.floor(s);
		const lon = (s - 0.5) * Math.PI;
		const y = 1 - ((90 - lat) / 180) * 2;
		const r = Math.sqrt(Math.max(0, 1 - y * y));
		const x = r * Math.cos(lon);
		const z = r * Math.sin(lon);
		const { m, cx, cy, cz } = camera(0, beta);
		const camLen = Math.sqrt(cx * cx + cy * cy + cz * cz);

		if ((cx / camLen) * x + (cy / camLen) * z + (cz / camLen) * y < 0.5) {
			return { x: 0, y: 0, visible: false };
		}

		const vx = x - cx;
		const vy = z - cy;
		const vz = y - cz;
		const rx = m[0] * vx + m[1] * vy + m[2] * vz;
		const ry = m[4] * vx + m[5] * vy + m[6] * vz;
		const rz = m[8] * vx + m[9] * vy + m[10] * vz;
		if (rz >= 0) return { x: 0, y: 0, visible: false };

		const px = 50 * (1 - -rx / rz / 0.58) - 0.5;
		const py = 30 * (1 + -ry / rz / 0.58) - 0.5;
		return { x: px, y: py, visible: px >= 0 && px < 100 && py >= 0 && py < 60 };
	}

	function renderRoutes(angle, beta, now) {
		if (nodes.length === 0) {
			svg.innerHTML = "";
			return;
		}

		const projected = nodes.map((node) =>
			projectNode(node.lat, node.lng, angle, beta),
		);
		const active = state.active;
		let markup = `
      <defs>
        <filter id="glow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="0.85"></feGaussianBlur>
        </filter>
      </defs>`;

		projected.forEach((point, i) => {
			const next = projected[(i + 1) % projected.length];
			if (!point.visible || !next.visible) return;
			const mx = (point.x + next.x) / 2;
			const my = (point.y + next.y) / 2;
			const ox = mx - 50;
			const oy = my - 30;
			const len = Math.max(0.001, Math.sqrt(ox * ox + oy * oy));
			const cx = mx + (ox / len) * 6;
			const cy = my + (oy / len) * 6;
			markup += `<path class="route ${i === active ? "is-active" : ""}" d="M ${point.x.toFixed(2)} ${point.y.toFixed(2)} Q ${cx.toFixed(2)} ${cy.toFixed(2)} ${next.x.toFixed(2)} ${next.y.toFixed(2)}"></path>`;
		});

		projected.forEach((point) => {
			if (!point.visible) return;
			const pulse = 1 + Math.sin(now * 0.004 + point.x) * 0.12;
			markup += `<circle class="node-halo" cx="${point.x.toFixed(2)}" cy="${point.y.toFixed(2)}" r="${(1.65 * pulse).toFixed(2)}"></circle>`;
			markup += `<circle class="node-core" cx="${point.x.toFixed(2)}" cy="${point.y.toFixed(2)}" r="0.7"></circle>`;
		});

		svg.innerHTML = markup;
	}

	function render(now) {
		const shouldRender =
			paused ||
			!globeLastRender ||
			state.dragging ||
			now - globeLastRender >= GLOBE_FRAME_MS;

		if (shouldRender) {
			const angle = currentAngle(now);
			if (nodes.length > 0 && now - state.lastActiveAt > 1600) {
				state.active = (state.active + 1) % nodes.length;
				state.lastActiveAt = now;
			}
			renderAscii(angle, state.beta);
			renderRoutes(angle, state.beta, now);
			globeLastRender = now;
		}
		if (!paused) frame = requestAnimationFrame(render);
	}

	function updateAnimationToggle() {
		animationToggle.textContent = paused ? "Resume animation" : "Pause animation";
	}

	function toggleAnimation() {
		const now = performance.now();
		if (paused) {
			paused = false;
			state.startedAt = now;
			globeLastRender = 0;
			if (!document.hidden && !frame) frame = requestAnimationFrame(render);
			resumeField();
		} else {
			state.angleOffset = currentAngle(now);
			state.startedAt = now;
			paused = true;
			cancelAnimationFrame(frame);
			frame = 0;
			pauseField();
		}
		updateAnimationToggle();
	}

	function endDrag(event) {
		if (!state.dragging) return;
		state.dragging = false;
		root.classList.remove("is-dragging");
		state.startedAt = performance.now();
		try {
			event.currentTarget.releasePointerCapture(event.pointerId);
		} catch {}
		if (paused) render(performance.now());
	}

	root.addEventListener("pointerdown", (event) => {
		state.dragging = true;
		state.grab = {
			x: event.clientX,
			y: event.clientY,
			angleOffset: state.angleOffset,
			beta: state.beta,
			timeAtGrab: performance.now(),
		};
		root.classList.add("is-dragging");
		root.setPointerCapture(event.pointerId);
	});

	root.addEventListener("pointermove", (event) => {
		if (!state.dragging) return;
		state.angleOffset =
			state.grab.angleOffset + (event.clientX - state.grab.x) * 0.012;
		state.beta = Math.max(
			-MAX_BETA,
			Math.min(
				MAX_BETA,
				state.grab.beta - (event.clientY - state.grab.y) * 0.008,
			),
		);
		if (paused) render(performance.now());
	});

	root.addEventListener("keydown", (event) => {
		const angleStep = Math.PI / 18;
		const betaStep = Math.PI / 36;
		switch (event.key) {
			case "ArrowLeft":
				state.angleOffset -= angleStep;
				break;
			case "ArrowRight":
				state.angleOffset += angleStep;
				break;
			case "ArrowUp":
				state.beta = Math.min(MAX_BETA, state.beta + betaStep);
				break;
			case "ArrowDown":
				state.beta = Math.max(-MAX_BETA, state.beta - betaStep);
				break;
			default:
				return;
		}
		event.preventDefault();
		if (paused) render(performance.now());
	});

	root.addEventListener("pointerup", endDrag);
	root.addEventListener("pointercancel", endDrag);
	root.addEventListener("pointerleave", endDrag);
	animationToggle.addEventListener("click", toggleAnimation);

	document.addEventListener("visibilitychange", () => {
		if (document.hidden) {
			cancelAnimationFrame(frame);
			frame = 0;
		} else if (!paused && !frame) {
			state.startedAt = performance.now();
			globeLastRender = 0;
			frame = requestAnimationFrame(render);
		}
	});

	updateAnimationToggle();
	renderCountryPanel();
	initAsciiField();
	render(performance.now());
})();
