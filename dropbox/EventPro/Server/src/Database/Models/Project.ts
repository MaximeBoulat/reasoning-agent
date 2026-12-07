import { Schema, model } from 'mongoose';

const projectSchema = new Schema({
    name: { type: String, required: true }
}, { timestamps: { createdAt: true, updatedAt: false } });

export const Projects = model('Project', projectSchema);
