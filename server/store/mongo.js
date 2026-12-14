/**
 * MongoDB store (Mongoose). Same interface as the in-memory store, so the
 * services do not care which one they use.
 */

import mongoose from 'mongoose';

const { Schema } = mongoose;

/** One day's listing of a surprise bag (created fresh every day from the templates). */
const offerSchema = new Schema(
	{
		bagKey: { type: String, required: true },
		city: { type: String, required: true, index: true },
		currency: { type: String, required: true },
		photo: String,
		date: { type: String, required: true, index: true },
		businessSlug: { type: String, required: true, index: true },
		businessName: { type: String, required: true },
		category: { type: String, required: true, index: true },
		neighbourhood: { type: String, required: true, index: true },
		address: String,
		about: String,
		title: { type: String, required: true },
		art: String,
		contents: String,
		allergens: String,
		dietary: { type: [String], default: [], index: true },
		price: { type: Number, required: true, index: true },
		value: { type: Number, required: true },
		discount: Number,
		quantity: { type: Number, required: true },
		left: { type: Number, required: true, min: 0 },
		pickupStart: { type: Date, required: true, index: true },
		pickupEnd: { type: Date, required: true, index: true },
		startHour: Number,
		search: String,
		expiresAt: { type: Date, index: { expires: 0 } },
	},
	{ timestamps: true },
);
offerSchema.index({ bagKey: 1, date: 1 }, { unique: true });

const userSchema = new Schema(
	{
		name: { type: String, required: true, trim: true },
		email: { type: String, required: true, unique: true, lowercase: true, trim: true },
		passwordHash: { type: String, required: true },
		guest: { type: Boolean, default: false },
		// Guest accounts are removed automatically after a week.
		expiresAt: { type: Date, index: { expires: 0 } },
	},
	{ timestamps: true },
);

const reservationSchema = new Schema(
	{
		code: { type: String, required: true, unique: true },
		userId: { type: String, required: true, index: true },
		offerId: { type: String, required: true, index: true },
		qty: { type: Number, required: true, min: 1 },
		city: String,
		currency: String,
		photo: String,
		total: Number,
		value: Number,
		status: { type: String, enum: ['reserved', 'cancelled'], default: 'reserved', index: true },
		title: String,
		businessName: String,
		address: String,
		art: String,
		pickupStart: Date,
		pickupEnd: Date,
		// Demo data is removed automatically two weeks after pickup.
		expiresAt: { type: Date, index: { expires: 0 } },
	},
	{ timestamps: true },
);

function plain(doc) {
	if (!doc) return null;
	const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
	const { _id, __v, ...rest } = obj;
	return { id: String(_id), ...rest };
}

function wrap(Model) {
	const validId = (id) => mongoose.isValidObjectId(id);
	return {
		async find(query = {}, { sort, skip = 0, limit = 0 } = {}) {
			let q = Model.find(query).lean();
			if (sort) q = q.sort(sort);
			if (skip) q = q.skip(skip);
			if (limit) q = q.limit(limit);
			return (await q).map(plain);
		},
		async count(query = {}) {
			return Model.countDocuments(query);
		},
		async findOne(query) {
			return plain(await Model.findOne(query).lean());
		},
		async findById(id) {
			return validId(id) ? plain(await Model.findById(id).lean()) : null;
		},
		async create(data) {
			return plain(await Model.create(data));
		},
		async update(id, data) {
			if (!validId(id)) return null;
			return plain(await Model.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }).lean());
		},
		async increment(id, field, delta, guard = {}) {
			if (!validId(id)) return null;
			return plain(await Model.findOneAndUpdate({ _id: id, ...guard }, { $inc: { [field]: delta } }, { new: true }).lean());
		},
		async updateWhere(id, guard, data) {
			if (!validId(id)) return null;
			return plain(await Model.findOneAndUpdate({ _id: id, ...guard }, { $set: data }, { new: true }).lean());
		},
		async remove(id) {
			if (!validId(id)) return false;
			const result = await Model.deleteOne({ _id: id });
			return result.deletedCount > 0;
		},
		async removeMany(query) {
			const result = await Model.deleteMany(query);
			return result.deletedCount;
		},
		async insertMany(list) {
			// ordered:false keeps going past duplicates if two servers seed at once.
			try {
				await Model.insertMany(list, { ordered: false });
			} catch (error) {
				if (error.code !== 11000 && !error.writeErrors) throw error;
			}
		},
		async clear() {
			await Model.deleteMany({});
		},
	};
}

export async function createMongoStore(uri, dbName) {
	mongoose.set('strictQuery', true);
	await mongoose.connect(uri, { serverSelectionTimeoutMS: 15_000, dbName });

	const Offer = mongoose.models.Offer || mongoose.model('Offer', offerSchema);
	const User = mongoose.models.User || mongoose.model('User', userSchema);
	const Reservation = mongoose.models.Reservation || mongoose.model('Reservation', reservationSchema);
	for (const Model of [Offer, User, Reservation]) {
		try {
			await Model.syncIndexes();
		} catch (error) {
			console.error(`[mongo] could not create indexes for ${Model.modelName}:`, error.message);
		}
	}

	return {
		kind: 'mongo',
		offers: wrap(Offer),
		users: wrap(User),
		reservations: wrap(Reservation),
		async close() {
			await mongoose.disconnect();
		},
	};
}
