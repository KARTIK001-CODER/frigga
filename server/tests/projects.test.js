import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key-for-phase3';

const { default: app } = await import('../src/app.js');
const { default: User } = await import('../src/models/User.js');
const { default: Project } = await import('../src/models/Project.js');
const { default: Task } = await import('../src/models/Task.js');
const { default: Comment } = await import('../src/models/Comment.js');
const { signToken } = await import('../src/utils/jwt.js');

const usersMap = new Map();
const projectsMap = new Map();
const tasksMap = new Map();
const commentsMap = new Map();

const orig = {
  userFindById: User.findById,
  userFind: User.find,
  projectCreate: Project.create,
  projectFind: Project.find,
  projectCount: Project.countDocuments,
  projectFindById: Project.findById,
  projectDeleteOne: Project.deleteOne,
  taskCreate: Task.create,
  taskFind: Task.find,
  taskCount: Task.countDocuments,
  taskFindById: Task.findById,
  taskDeleteMany: Task.deleteMany,
  taskDeleteOne: Task.deleteOne,
  commentCreate: Comment.create,
  commentFind: Comment.find,
  commentFindById: Comment.findById,
  commentDeleteMany: Comment.deleteMany,
  commentDeleteOne: Comment.deleteOne,
};

function makeQuery(items, { single = false } = {}) {
  let result = single ? items : [...items];
  const query = {
    select() { return query; },
    populate() { return query; },
    sort() { return query; },
    skip(n) {
      if (!single && Array.isArray(result)) result = result.slice(n);
      return query;
    },
    limit(n) {
      if (!single && Array.isArray(result)) result = result.slice(0, n);
      return query;
    },
    then(resolve, reject) {
      return Promise.resolve(result).then(resolve, reject);
    },
  };
  return query;
}

function matchProjectFilter(project, filter) {
  if (filter.$or) {
    const uid = String(filter.$or[0].owner);
    const hasAccess = String(project.owner) === uid || project.members.some((m) => String(m) === uid);
    if (!hasAccess) return false;
  }
  if (filter.name?.$regex) {
    const rx = new RegExp(filter.name.$regex, filter.name.$options || '');
    if (!rx.test(project.name)) return false;
  }
  return true;
}

let server;
let baseUrl;
let ownerUser;
let memberUser;
let outsiderUser;
let ownerToken;
let memberToken;
let outsiderToken;

before(async () => {
  User.findById = (id) => makeQuery(usersMap.get(String(id)) || null, { single: true });
  User.find = ({ _id }) => {
    const ids = (_id?.$in || []).map(String);
    return makeQuery(ids.map((id) => usersMap.get(id)).filter(Boolean));
  };

  Project.create = async (data) => {
    const doc = new Project(data);
    doc._id = new mongoose.Types.ObjectId();
    doc.createdAt = new Date();
    doc.updatedAt = new Date();
    doc.save = async () => {
      doc.updatedAt = new Date();
      projectsMap.set(String(doc._id), doc);
      return doc;
    };
    projectsMap.set(String(doc._id), doc);
    return doc;
  };
  Project.find = (filter = {}) => makeQuery([...projectsMap.values()].filter((p) => matchProjectFilter(p, filter)));
  Project.countDocuments = async (filter = {}) => [...projectsMap.values()].filter((p) => matchProjectFilter(p, filter)).length;
  Project.findById = (id) => makeQuery(projectsMap.get(String(id)) || null, { single: true });
  Project.deleteOne = async ({ _id }) => {
    projectsMap.delete(String(_id));
    return { deletedCount: 1 };
  };

  Task.create = async (data) => {
    const doc = new Task(data);
    doc._id = new mongoose.Types.ObjectId();
    doc.createdAt = new Date();
    doc.updatedAt = new Date();
    doc.save = async () => {
      doc.updatedAt = new Date();
      tasksMap.set(String(doc._id), doc);
      return doc;
    };
    tasksMap.set(String(doc._id), doc);
    return doc;
  };
  Task.find = (filter = {}) => {
    const list = [...tasksMap.values()].filter((t) => {
      if (filter.project?.$in) {
        return filter.project.$in.map(String).includes(String(t.project));
      }
      if (filter.project && String(t.project) !== String(filter.project)) return false;
      if (filter.status && t.status !== filter.status) return false;
      return true;
    });
    return makeQuery(list);
  };
  Task.countDocuments = async (filter = {}) => (await Task.find(filter)).length;
  Task.findById = (id) => makeQuery(tasksMap.get(String(id)) || null, { single: true });
  Task.deleteMany = async ({ project }) => {
    for (const [k, v] of tasksMap.entries()) {
      if (String(v.project) === String(project)) tasksMap.delete(k);
    }
  };
  Task.deleteOne = async ({ _id }) => {
    tasksMap.delete(String(_id));
  };

  Comment.create = async (data) => {
    const doc = new Comment(data);
    doc._id = new mongoose.Types.ObjectId();
    doc.createdAt = new Date();
    doc.updatedAt = new Date();
    commentsMap.set(String(doc._id), doc);
    return doc;
  };
  Comment.find = ({ task }) => makeQuery([...commentsMap.values()].filter((c) => String(c.task) === String(task)));
  Comment.findById = (id) => makeQuery(commentsMap.get(String(id)) || null, { single: true });
  Comment.deleteMany = async ({ task }) => {
    const ids = task?.$in ? task.$in.map(String) : [String(task)];
    for (const [k, v] of commentsMap.entries()) {
      if (ids.includes(String(v.task))) commentsMap.delete(k);
    }
  };
  Comment.deleteOne = async ({ _id }) => {
    commentsMap.delete(String(_id));
  };

  server = app.listen(0);
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  User.findById = orig.userFindById;
  User.find = orig.userFind;
  Project.create = orig.projectCreate;
  Project.find = orig.projectFind;
  Project.countDocuments = orig.projectCount;
  Project.findById = orig.projectFindById;
  Project.deleteOne = orig.projectDeleteOne;
  Task.create = orig.taskCreate;
  Task.find = orig.taskFind;
  Task.countDocuments = orig.taskCount;
  Task.findById = orig.taskFindById;
  Task.deleteMany = orig.taskDeleteMany;
  Task.deleteOne = orig.taskDeleteOne;
  Comment.create = orig.commentCreate;
  Comment.find = orig.commentFind;
  Comment.findById = orig.commentFindById;
  Comment.deleteMany = orig.commentDeleteMany;
  Comment.deleteOne = orig.commentDeleteOne;

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

beforeEach(() => {
  usersMap.clear();
  projectsMap.clear();
  tasksMap.clear();
  commentsMap.clear();

  ownerUser = { _id: new mongoose.Types.ObjectId(), name: 'Owner', email: 'owner@example.com', role: 'member' };
  memberUser = { _id: new mongoose.Types.ObjectId(), name: 'Member', email: 'member@example.com', role: 'member' };
  outsiderUser = { _id: new mongoose.Types.ObjectId(), name: 'Outsider', email: 'outsider@example.com', role: 'member' };

  usersMap.set(String(ownerUser._id), ownerUser);
  usersMap.set(String(memberUser._id), memberUser);
  usersMap.set(String(outsiderUser._id), outsiderUser);

  ownerToken = signToken({ id: String(ownerUser._id), role: 'member' });
  memberToken = signToken({ id: String(memberUser._id), role: 'member' });
  outsiderToken = signToken({ id: String(outsiderUser._id), role: 'member' });
});

test('Project routes require authentication', async () => {
  const res = await fetch(`${baseUrl}/api/projects`);
  assert.equal(res.status, 401);
});

test('POST /api/projects validates name/members, deduplicates, and adds owner to members', async () => {
  const badMemberRes = await fetch(`${baseUrl}/api/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
    body: JSON.stringify({ name: 'Alpha', members: [String(new mongoose.Types.ObjectId())] }),
  });
  assert.equal(badMemberRes.status, 400);

  const res = await fetch(`${baseUrl}/api/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
    body: JSON.stringify({
      name: 'SprintDesk Core',
      description: 'Core MVP',
      members: [String(ownerUser._id), String(memberUser._id), String(memberUser._id)],
    }),
  });
  assert.equal(res.status, 201);
  const body = await res.json();
  assert.equal(body.success, true);
  assert.equal(body.data.project.members.length, 2);
});

test('GET /api/projects scopes by access, supports search and pagination, and GET /:id enforces access', async () => {
  await fetch(`${baseUrl}/api/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
    body: JSON.stringify({ name: 'Frontend App', members: [String(memberUser._id)] }),
  });
  const secondRes = await fetch(`${baseUrl}/api/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
    body: JSON.stringify({ name: 'Backend API' }),
  });
  const secondProjectId = (await secondRes.json()).data.project._id;

  const memberListRes = await fetch(`${baseUrl}/api/projects?search=Front&page=1&limit=5`, {
    headers: { Authorization: `Bearer ${memberToken}` },
  });
  assert.equal(memberListRes.status, 200);
  const memberListBody = await memberListRes.json();
  assert.equal(memberListBody.data.projects.length, 1);
  assert.equal(memberListBody.data.projects[0].name, 'Frontend App');

  const outsiderGetRes = await fetch(`${baseUrl}/api/projects/${secondProjectId}`, {
    headers: { Authorization: `Bearer ${outsiderToken}` },
  });
  assert.equal(outsiderGetRes.status, 403);

  const invalidIdRes = await fetch(`${baseUrl}/api/projects/not-an-id`, {
    headers: { Authorization: `Bearer ${ownerToken}` },
  });
  assert.equal(invalidIdRes.status, 400);
});

test('PATCH /api/projects/:id is owner-only and DELETE /api/projects/:id cascades to tasks and comments', async () => {
  const createRes = await fetch(`${baseUrl}/api/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
    body: JSON.stringify({ name: 'Cascade Test', members: [String(memberUser._id)] }),
  });
  const projectId = (await createRes.json()).data.project._id;

  // Non-owner cannot update
  const memberPatchRes = await fetch(`${baseUrl}/api/projects/${projectId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${memberToken}` },
    body: JSON.stringify({ name: 'Hacked' }),
  });
  assert.equal(memberPatchRes.status, 403);

  // Create a task and a comment inside the project
  const taskRes = await fetch(`${baseUrl}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${memberToken}` },
    body: JSON.stringify({ title: 'Build API', project: projectId, priority: 'high' }),
  });
  assert.equal(taskRes.status, 201);
  const taskId = (await taskRes.json()).data.task._id;

  const commentRes = await fetch(`${baseUrl}/api/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${memberToken}` },
    body: JSON.stringify({ task: taskId, content: 'Working on this now' }),
  });
  assert.equal(commentRes.status, 201);

  assert.equal(tasksMap.size, 1);
  assert.equal(commentsMap.size, 1);

  // Non-owner cannot delete project
  const memberDeleteRes = await fetch(`${baseUrl}/api/projects/${projectId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${memberToken}` },
  });
  assert.equal(memberDeleteRes.status, 403);

  // Owner deletes project -> cascades to tasks and comments
  const ownerDeleteRes = await fetch(`${baseUrl}/api/projects/${projectId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${ownerToken}` },
  });
  assert.equal(ownerDeleteRes.status, 200);
  assert.equal(projectsMap.size, 0);
  assert.equal(tasksMap.size, 0);
  assert.equal(commentsMap.size, 0);
});
