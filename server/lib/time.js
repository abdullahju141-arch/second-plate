/**
 * Time-zone helpers. Pickup windows are in the city's local time (config.timezone),
 * whatever time zone the server or the visitor is in.
 */

const formatters = new Map();

function formatter(tz) {
	if (!formatters.has(tz)) {
		formatters.set(
			tz,
			new Intl.DateTimeFormat('en-US', {
				timeZone: tz,
				hourCycle: 'h23',
				year: 'numeric',
				month: '2-digit',
				day: '2-digit',
				hour: '2-digit',
				minute: '2-digit',
				second: '2-digit',
			}),
		);
	}
	return formatters.get(tz);
}

/** The wall-clock parts of `date` in time zone `tz`. */
export function zonedParts(date, tz) {
	const parts = Object.fromEntries(formatter(tz).formatToParts(date).map((p) => [p.type, p.value]));
	return {
		year: Number(parts.year),
		month: Number(parts.month),
		day: Number(parts.day),
		hour: Number(parts.hour),
		minute: Number(parts.minute),
		second: Number(parts.second),
	};
}

const pad = (n) => String(n).padStart(2, '0');

/** "YYYY-MM-DD" of `date` in time zone `tz`. */
export function dateKey(date, tz) {
	const p = zonedParts(date, tz);
	return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

/** Add whole days to a "YYYY-MM-DD" key. */
export function addDays(key, days) {
	const [y, m, d] = key.split('-').map(Number);
	const dt = new Date(Date.UTC(y, m - 1, d + days));
	return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

/** Minutes the zone is ahead of UTC at `date`. */
function offsetMinutes(date, tz) {
	const p = zonedParts(date, tz);
	const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
	return Math.round((asUtc - date.getTime()) / 60000);
}

/**
 * The instant when the clock in `tz` shows `hours` (e.g. 18.5 = 6:30pm) on day `key`.
 */
export function zonedDate(key, hours, tz) {
	const [y, m, d] = key.split('-').map(Number);
	const h = Math.floor(hours);
	const min = Math.round((hours - h) * 60);
	const guess = Date.UTC(y, m - 1, d, h, min);
	let instant = guess - offsetMinutes(new Date(guess), tz) * 60000;
	// Second pass handles the hour around daylight-saving changes.
	instant = guess - offsetMinutes(new Date(instant), tz) * 60000;
	return new Date(instant);
}

/** Local clock time as a decimal hour (18.5 = 6:30pm). */
export function localHours(date, tz) {
	const p = zonedParts(date, tz);
	return p.hour + p.minute / 60;
}
