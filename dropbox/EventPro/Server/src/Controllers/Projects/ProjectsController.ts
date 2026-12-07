import type { Request, Response } from 'express';
import { Types } from 'mongoose';
import { Projects } from '../../Database/Models/Project.js';
import { Events } from '../../Database/Models/Event.js';
import { HttpError, textField } from '../../Common/HttpError.js';
import type { Project } from '../../../../Shared/Models.js';

interface ProjectDocument {
    _id: Types.ObjectId;
    name: string;
    createdAt: Date;
}

function toProject(document: ProjectDocument): Project {
    return {
        id: document._id.toString(),
        name: document.name,
        createdAt: document.createdAt.toISOString()
    };
}

export class ProjectsController {

    async list(response: Response): Promise<void> {
        const documents = await Projects.find().sort({ createdAt: 1 });
        response.json(documents.map(toProject));
    }

    async create(request: Request, response: Response): Promise<void> {
        const name = textField(request.body, 'name').trim();
        if (!name || name.length > 100) {
            throw new HttpError(400, 'Project name must contain 1–100 characters');
        }
        const document = await Projects.create({ name });
        response.status(201).json(toProject(document));
    }

    async delete(id: string, response: Response): Promise<void> {
        if (!Types.ObjectId.isValid(id)) {
            throw new HttpError(404, 'Project not found');
        }
        const document = await Projects.findById(id);
        if (!document) {
            throw new HttpError(404, 'Project not found');
        }
        await Projects.deleteOne({ _id: document._id });
        await Events.deleteMany({ projectId: document._id });
        response.json({ success: true });
    }
}
