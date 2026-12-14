import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key-for-phase5';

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
  projectFind: Project.find,
  projectFindById: Project.findById,
  taskCreate: Task.create,
  taskFind: Task.find,
  taskCount: Task.countDocuments,
  taskFindById: Task.findById,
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

let server;
let baseUrl;
let ownerUser;
let memberA;
let memberB;
let outsider;
let ownerToken;
let memberAToken;
let memberBToken;
let outsiderToken;
let project;

before(async () => {
  User.findById = (id) => makeQuery(usersMap.get(String(id)) || null, { single: true });
  Project.find = (filter = {}) => {
    const uid = filter.$or ? String(filter.$or[0].owner) : null;
    const list = [...projectsMap.values()].filter(
      (p) => !uid || String(p.owner) === uid || p.members.some((m) => String(m) === uid)
    );
    return makeQuery(list);
  };
  Project.findById = (id) => makeQuery(projectsMap.get(String(id)) || null, { single: true });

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
        if (!filter.project.$in.map(String).includes(String(t.project))) return false;
      } else if (filter.project && String(t.project) !== String(filter.project)) {
        return false;
      }
      if (filter.status && t.status !== filter.status) return false;
      if (filter.priority && t.priority !== filter.priority) return false;
      if (filter.assignee && String(t.assignee) !== String(filter.assignee)) return false;
      if (filter.title?.$regex) {
        const rx = new RegExp(filter.title.$regex, filter.title.$options || '');
        if (!rx.test(t.title)) return false;
      }
      return true;
    });
    return makeQuery(list);
  };
  Task.countDocuments = async (filter = {}) => (await Task.find(filter)).length;
  Task.findById = (id) => makeQuery(tasksMap.get(String(id)) || null, { single: true });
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
    for (const [k, v] of commentsMap.entries()) {
      if (String(v.task) === String(task)) commentsMap.delete(k);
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
  Project.find = orig.projectFind;
  Project.findById = orig.projectFindById;
  Task.create = orig.taskCreate;
  Task.find = orig.taskFind;
  Task.countDocuments = orig.taskCount;
  Task.findById = orig.taskFindById;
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
  memberA = { _id: new mongoose.Types.ObjectId(), name: 'Member A', email: 'a@example.com', role: 'member' };
  memberB = { _id: new mongoose.Types.ObjectId(), name: 'Member B', email: 'b@example.com', role: 'member' };
  outsider = { _id: new mongoose.Types.ObjectId(), name: 'Outsider', email: 'out@example.com', role: 'member' };

  [ownerUser, memberA, memberB, outsider].forEach((u) => usersMap.set(String(u._id), u));

  ownerToken = signToken({ id: String(ownerUser._id), role: 'member' });
  memberAToken = signToken({ id: String(memberA._id), role: 'member' });
  memberBToken = signToken({ id: String(memberB._id), role: 'member' });
  outsiderToken = signToken({ id: String(outsider._id), role: 'member' });

  project = {
    _id: new mongoose.Types.ObjectId(),
    name: 'SprintDesk App',
    owner: ownerUser._id,
    members: [ownerUser._id, memberA._id, memberB._id],
  };
  projectsMap.set(String(project._id), project);
});

test('Task CRUD: validates assignee membership, filters, updates, and enforces access control', async () => {
  // Invalid assignee (outsider not in project)
  const badAssigneeRes = await fetch(`${baseUrl}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
    body: JSON.stringify({
      title: 'Unauthorized assignee task',
      project: String(project._id),
      assignee: String(outsider._id),
    }),
  });
  assert.equal(badAssigneeRes.status, 400);

  // Outsider cannot create task in project
  const outsiderCreateRes = await fetch(`${baseUrl}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${outsiderToken}` },
    body: JSON.stringify({ title: 'Hack task', project: String(project._id) }),
  });
  assert.equal(outsiderCreateRes.status, 403);

  // Create valid task assigned to memberA
  const createRes = await fetch(`${baseUrl}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${memberAToken}` },
    body: JSON.stringify({
      title: 'Implement Kanban Board',
      project: String(project._id),
      assignee: String(memberA._id),
      priority: 'high',
      status: 'in_progress',
      dueDate: '2026-12-20',
    }),
  });
  assert.equal(createRes.status, 201);
  const task = (await createRes.json()).data.task;

  // Filter by search, status, priority, assignee
  const listRes = await fetch(
    `${baseUrl}/api/tasks?project=${project._id}&status=in_progress&priority=high&search=Kanban`,
    { headers: { Authorization: `Bearer ${memberBToken}` } }
  );
  assert.equal(listRes.status, 200);
  assert.equal((await listRes.json()).data.tasks.length, 1);

  // Invalid assignee query returns 400 (not 500)
  const badFilterRes = await fetch(`${baseUrl}/api/tasks?assignee=not-an-id`, {
    headers: { Authorization: `Bearer ${ownerToken}` },
  });
  assert.equal(badFilterRes.status, 400);

  // Update task status
  const patchRes = await fetch(`${baseUrl}/api/tasks/${task._id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${memberBToken}` },
    body: JSON.stringify({ status: 'done', priority: 'medium' }),
  });
  assert.equal(patchRes.status, 200);
  assert.equal((await patchRes.json()).data.task.status, 'done');

  // Non-creator / non-owner (memberB) cannot delete task created by memberA
  const forbiddenDelRes = await fetch(`${baseUrl}/api/tasks/${task._id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${memberBToken}` },
  });
  assert.equal(forbiddenDelRes.status, 403);
});

test('Comments: add, view, author/owner delete permissions, and cascade on task delete', async () => {
  const taskRes = await fetch(`${baseUrl}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${memberAToken}` },
    body: JSON.stringify({ title: 'Task with comments', project: String(project._id) }),
  });
  const taskId = (await taskRes.json()).data.task._id;

  // Reject empty comment
  const emptyRes = await fetch(`${baseUrl}/api/tasks/${taskId}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${memberAToken}` },
    body: JSON.stringify({ content: '   ' }),
  });
  assert.equal(emptyRes.status, 400);

  // Add two comments as memberA
  const c1Res = await fetch(`${baseUrl}/api/tasks/${taskId}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${memberAToken}` },
    body: JSON.stringify({ content: 'First comment' }),
  });
  assert.equal(c1Res.status, 201);
  const c1Id = (await c1Res.json()).data.comment._id;

  const c2Res = await fetch(`${baseUrl}/api/tasks/${taskId}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${memberAToken}` },
    body: JSON.stringify({ content: 'Second comment' }),
  });
  const c2Id = (await c2Res.json()).data.comment._id;

  // Outsider cannot view comments
  const outGetRes = await fetch(`${baseUrl}/api/tasks/${taskId}/comments`, {
    headers: { Authorization: `Bearer ${outsiderToken}` },
  });
  assert.equal(outGetRes.status, 403);

  // MemberB (not author, not owner) cannot delete memberA's comment
  const memberBDelRes = await fetch(`${baseUrl}/api/comments/${c1Id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${memberBToken}` },
  });
  assert.equal(memberBDelRes.status, 403);

  // Project owner can delete memberA's comment
  const ownerDelRes = await fetch(`${baseUrl}/api/comments/${c1Id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${ownerToken}` },
  });
  assert.equal(ownerDelRes.status, 200);

  // Deleting parent task cascades to remaining comments (c2)
  assert.equal(commentsMap.has(c2Id), true);
  const taskDelRes = await fetch(`${baseUrl}/api/tasks/${taskId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${ownerToken}` },
  });
  assert.equal(taskDelRes.status, 200);
  assert.equal(commentsMap.size, 0);
});
