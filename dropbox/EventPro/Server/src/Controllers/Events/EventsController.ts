import type { Request, Response } from 'express';
import { Types } from 'mongoose';
import { Events } from '../../Database/Models/Event.js';
import { HttpError, textField } from '../../Common/HttpError.js';
import type { Event } from '../../../../Shared/Models.js';

interface EventDocument {
    _id: Types.ObjectId;
    projectId: Types.ObjectId;
    name: string;
    date: Date;
    createdAt: Date;
}

function toEvent(document: EventDocument): Event {
    return {
        id: document._id.toString(),
        projectId: document.projectId.toString(),
        name: document.name,
        date: document.date.toISOString().slice(0, 10),
        createdAt: document.createdAt.toISOString()
    };
}

export class EventsController {

    async list(projectId: string, response: Response): Promise<void> {
        if (!Types.ObjectId.isValid(projectId)) {
            throw new HttpError(404, 'Project not found');
        }
        const documents = await Events.find({ projectId }).sort({ createdAt: 1 });
        response.json(documents.map(toEvent));
    }

    async create(request: Request, response: Response): Promise<void> {
        const projectId = textField(request.body, 'projectId');
        if (!Types.ObjectId.isValid(projectId)) {
            throw new HttpError(404, 'Project not found');
        }
        const name = textField(request.body, 'name').trim();
        if (!name || name.length > 100) {
            throw new HttpError(400, 'Event name must contain 1–100 characters');
        }
        const date = textField(request.body, 'date');
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            throw new HttpError(400, 'Event date must be a valid date');
        }
        const document = await Events.create({ projectId, name, date });
        response.status(201).json(toEvent(document));
    }

    async delete(id: string, response: Response): Promise<void> {
        if (!Types.ObjectId.isValid(id)) {
            throw new HttpError(404, 'Event not found');
        }
        const document = await Events.findById(id);
        if (!document) {
            throw new HttpError(404, 'Event not found');
        }
        await Events.deleteOne({ _id: document._id });
        response.json({ success: true });
    }
}
