import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { connectDatabase } from './Database/connect.js';
import { ProjectsController } from './Controllers/Projects/ProjectsController.js';
import { EventsController } from './Controllers/Events/EventsController.js';
import { HttpError } from './Common/HttpError.js';

const port = 3000;

await connectDatabase();

const projects = new ProjectsController();
const events = new EventsController();

const app = express();

app.disable('x-powered-by');
app.use(express.json());
app.use((request: Request, response: Response, next: NextFunction) => {
    response.setHeader('X-Response-Source', 'BCM_internal');
    next();
});

// cwd-relative, not __dirname-relative: compiled output sits one level deeper than source
// (Server/dist/Server/src vs Server/src), so a fixed __dirname offset would differ between dev and build.
const distFolder = path.resolve(process.cwd(), 'Website/dist');
const indexPagePath = path.join(distFolder, 'index.html');

app.get(['/', '/index.html'], (request, response) => {
    response.sendFile(indexPagePath);
});

app.get('/t1/Projects', (request, response, next) => {
    projects.list(response).catch(next);
});
app.post('/t1/Projects', (request, response, next) => {
    projects.create(request, response).catch(next);
});
app.delete('/t1/Projects/:id', (request, response, next) => {
    projects.delete(request.params.id, response).catch(next);
});

app.get('/t1/Events/:projectId', (request, response, next) => {
    events.list(request.params.projectId, response).catch(next);
});
app.post('/t1/Events', (request, response, next) => {
    events.create(request, response).catch(next);
});
app.delete('/t1/Events/:id', (request, response, next) => {
    events.delete(request.params.id, response).catch(next);
});

app.use(express.static(distFolder));

app.use((request: Request, response: Response) => {
    response.status(404).json({ message: 'Endpoint not found' });
});

app.use((error: unknown, request: Request, response: Response, next: NextFunction) => {
    if (response.headersSent) {
        response.end();
        return;
    }
    response.status(error instanceof HttpError ? error.status : 500)
        .json({ message: error instanceof HttpError ? error.message : 'The request could not be completed' });
});

app.listen(port, '127.0.0.1', () => console.log(`Event Pro: http://127.0.0.1:${port}`));
