/**
 * In-memory data store with the same interface as the MongoDB store.
 * Used when MONGODB_URI is empty (trying it out locally) and by the tests.
 * Data is lost when the server restarts.
 */

import crypto from 'node:crypto';

function getPath(doc, path) {
	return path.split('.').reduce((value, key) => (value == null ? undefined : value[key]), doc);
}

const comparable = (v) => (v instanceof Date ? v.getTime() : v);

/** Supports the subset of MongoDB query syntax the app uses. */
export function matches(doc, query) {
	for (const [key, condition] of Object.entries(query)) {
		if (key === '$or') {
			if (!condition.some((sub) => matches(doc, sub))) return false;
			continue;
		}
		if (key === '$and') {
			if (!condition.every((sub) => matches(doc, sub))) return false;
			continue;
		}
		const value = comparable(getPath(doc, key));
		if (condition && typeof condition === 'object' && !Array.isArray(condition) && !(condition instanceof Date) && !(condition instanceof RegExp)) {
			for (const [op, raw] of Object.entries(condition)) {
				const arg = comparable(raw);
				if (op === '$gte' && !(value >= arg)) return false;
				if (op === '$lte' && !(value <= arg)) return false;
				if (op === '$gt' && !(value > arg)) return false;
				if (op === '$lt' && !(value < arg)) return false;
				if (op === '$ne' && value === arg) return false;
				if (op === '$in' && !(Array.isArray(value) ? value.some((v) => arg.includes(v)) : arg.includes(value))) return false;
				if (op === '$nin' && (Array.isArray(value) ? value.some((v) => arg.includes(v)) : arg.includes(value))) return false;
				if (op === '$all' && !(Array.isArray(value) && arg.every((v) => value.includes(v)))) return false;
				if (op === '$exists' && (value !== undefined && value !== null) !== Boolean(arg)) return false;
				if (op === '$regex' && !new RegExp(arg, condition.$options || '').test(String(value ?? ''))) return false;
			}
		} else if (condition instanceof RegExp) {
			if (!condition.test(String(value ?? ''))) return false;
		} else if (Array.isArray(value)) {
			if (!value.includes(condition)) return false;
		} else if (value !== comparable(condition)) {
			return false;
		}
	}
	return true;
}

function sortDocs(docs, sort = {}) {
	const keys = Object.entries(sort);
	return docs.sort((a, b) => {
		for (const [key, dir] of keys) {
			const av = comparable(a[key]);
			const bv = comparable(b[key]);
			if (av < bv) return -1 * dir;
			if (av > bv) return 1 * dir;
		}
		return 0;
	});
}

const clone = (doc) => (doc ? structuredClone(doc) : null);

function collection() {
	const rows = new Map();
	return {
		async find(query = {}, { sort, skip = 0, limit = 0 } = {}) {
			let docs = [...rows.values()].filter((d) => matches(d, query));
			docs = sortDocs(docs, sort);
			docs = docs.slice(skip, limit ? skip + limit : undefined);
			return docs.map(clone);
		},
		async count(query = {}) {
			return [...rows.values()].filter((d) => matches(d, query)).length;
		},
		async findOne(query) {
			return clone([...rows.values()].find((d) => matches(d, query)));
		},
		async findById(id) {
			return clone(rows.get(String(id)));
		},
		async create(data) {
			const id = crypto.randomBytes(12).toString('hex');
			const now = new Date();
			const doc = { createdAt: now, ...structuredClone(data), id, updatedAt: now };
			rows.set(id, doc);
			return clone(doc);
		},
		async update(id, data) {
			const doc = rows.get(String(id));
			if (!doc) return null;
			Object.assign(doc, structuredClone(data), { updatedAt: new Date() });
			return clone(doc);
		},
		/**
		 * Atomically add `delta` to a numeric field, only if the document matches
		 * `guard` (e.g. enough bags left). Returns the updated document or null.
		 */
		async increment(id, field, delta, guard = {}) {
			const doc = rows.get(String(id));
			if (!doc || !matches(doc, guard)) return null;
			doc[field] = (doc[field] || 0) + delta;
			doc.updatedAt = new Date();
			return clone(doc);
		},
		/** Update only if the document still matches `guard`. Returns it, or null. */
		async updateWhere(id, guard, data) {
			const doc = rows.get(String(id));
			if (!doc || !matches(doc, guard)) return null;
			Object.assign(doc, structuredClone(data), { updatedAt: new Date() });
			return clone(doc);
		},
		async remove(id) {
			return rows.delete(String(id));
		},
		async removeMany(query) {
			let n = 0;
			for (const [id, doc] of rows) {
				if (matches(doc, query)) {
					rows.delete(id);
					n += 1;
				}
			}
			return n;
		},
		async insertMany(list) {
			for (const item of list) {
				await this.create(item);
			}
		},
		async clear() {
			rows.clear();
		},
	};
}

export async function createMemoryStore() {
	return {
		kind: 'memory',
		offers: collection(),
		users: collection(),
		reservations: collection(),
		async close() {},
	};
}
