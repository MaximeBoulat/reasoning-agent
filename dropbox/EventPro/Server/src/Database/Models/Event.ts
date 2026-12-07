import { Schema, model } from 'mongoose';

const eventSchema = new Schema({
    projectId: { type: Schema.Types.ObjectId, required: true, ref: 'Project' },
    name: { type: String, required: true },
    date: { type: Date, required: true }
}, { timestamps: { createdAt: true, updatedAt: false } });

export const Events = model('Event', eventSchema);
