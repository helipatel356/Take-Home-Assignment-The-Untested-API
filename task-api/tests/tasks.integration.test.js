const request = require('supertest');
const app = require('../src/app');
const taskService = require('../src/services/taskService');

describe('Tasks API Integration Tests', () => {
  beforeEach(() => {
    taskService._reset();
  });

  describe('GET /tasks/stats', () => {
    it('should return task statistics', async () => {
      taskService.create({ title: 'Task 1', status: 'todo' });
      taskService.create({ title: 'Task 2', status: 'in_progress' });
      taskService.create({ title: 'Task 3', status: 'done' });

      const response = await request(app)
        .get('/tasks/stats')
        .expect(200);

      expect(response.body).toEqual({
        todo: 1,
        in_progress: 1,
        done: 1,
        overdue: 0
      });
    });
  });

  describe('GET /tasks', () => {
    beforeEach(() => {
      taskService.create({ title: 'Task 1', status: 'todo' });
      taskService.create({ title: 'Task 2', status: 'in_progress' });
      taskService.create({ title: 'Task 3', status: 'done' });
    });

    it('should return all tasks', async () => {
      const response = await request(app)
        .get('/tasks')
        .expect(200);

      expect(response.body).toHaveLength(3);
      expect(response.body[0]).toHaveProperty('id');
      expect(response.body[0]).toHaveProperty('title');
      expect(response.body[0]).toHaveProperty('status');
    });

    it('should filter tasks by status', async () => {
      const response = await request(app)
        .get('/tasks?status=todo')
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].status).toBe('todo');
    });

    it('should return paginated results', async () => {
      const response = await request(app)
        .get('/tasks?page=1&limit=2')
        .expect(200);

      expect(response.body).toHaveLength(2);
    });
  });

  describe('POST /tasks', () => {
    it('should create a new task', async () => {
      const taskData = {
        title: 'New Task',
        description: 'Task description',
        status: 'todo',
        priority: 'high'
      };

      const response = await request(app)
        .post('/tasks')
        .send(taskData)
        .expect(201);

      expect(response.body.title).toBe('New Task');
      expect(response.body.description).toBe('Task description');
      expect(response.body.status).toBe('todo');
      expect(response.body.priority).toBe('high');
      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('createdAt');
    });

    it('should return 400 for invalid task data', async () => {
      const invalidData = {
        description: 'Missing title'
      };

      const response = await request(app)
        .post('/tasks')
        .send(invalidData)
        .expect(400);

      expect(response.body.error).toBe('title is required and must be a non-empty string');
    });

    it('should create task with minimal data', async () => {
      const minimalData = {
        title: 'Minimal Task'
      };

      const response = await request(app)
        .post('/tasks')
        .send(minimalData)
        .expect(201);

      expect(response.body.title).toBe('Minimal Task');
      expect(response.body.status).toBe('todo');
      expect(response.body.priority).toBe('medium');
    });

    it('should create task with assignee', async () => {
      const taskData = {
        title: 'Task with assignee',
        assignee: 'john.doe@example.com'
      };

      const response = await request(app)
        .post('/tasks')
        .send(taskData)
        .expect(201);

      expect(response.body.title).toBe('Task with assignee');
      expect(response.body.assignee).toBe('john.doe@example.com');
    });
  });

  describe('PUT /tasks/:id', () => {
    let task;

    beforeEach(() => {
      task = taskService.create({ title: 'Original Task', status: 'todo' });
    });

    it('should update a task', async () => {
      const updateData = {
        title: 'Updated Task',
        status: 'done',
        priority: 'high'
      };

      const response = await request(app)
        .put(`/tasks/${task.id}`)
        .send(updateData)
        .expect(200);

      expect(response.body.title).toBe('Updated Task');
      expect(response.body.status).toBe('done');
      expect(response.body.priority).toBe('high');
    });

    it('should return 404 for non-existent task', async () => {
      const response = await request(app)
        .put('/tasks/non-existent-id')
        .send({ title: 'Updated' })
        .expect(404);

      expect(response.body.error).toBe('Task not found');
    });

    it('should return 400 for invalid update data', async () => {
      const invalidData = {
        title: ''
      };

      const response = await request(app)
        .put(`/tasks/${task.id}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.error).toBe('title must be a non-empty string');
    });

    it('should update task assignee via PUT', async () => {
      const updateData = {
        assignee: 'updated@example.com'
      };

      const response = await request(app)
        .put(`/tasks/${task.id}`)
        .send(updateData)
        .expect(200);

      expect(response.body.assignee).toBe('updated@example.com');
    });
  });

  describe('DELETE /tasks/:id', () => {
    let task;

    beforeEach(() => {
      task = taskService.create({ title: 'Task to delete' });
    });

    it('should delete a task', async () => {
      await request(app)
        .delete(`/tasks/${task.id}`)
        .expect(204);

      // Verify task is deleted
      const allTasks = taskService.getAll();
      expect(allTasks).toHaveLength(0);
    });

    it('should return 404 for non-existent task', async () => {
      const response = await request(app)
        .delete('/tasks/non-existent-id')
        .expect(404);

      expect(response.body.error).toBe('Task not found');
    });
  });

  describe('PATCH /tasks/:id/assign', () => {
    let task;

    beforeEach(() => {
      task = taskService.create({ title: 'Task to assign' });
    });

    it('should assign a task to an assignee', async () => {
      const assignData = {
        assignee: 'john.doe@example.com'
      };

      const response = await request(app)
        .patch(`/tasks/${task.id}/assign`)
        .send(assignData)
        .expect(200);

      expect(response.body.assignee).toBe('john.doe@example.com');
      expect(response.body.id).toBe(task.id);
    });

    it('should return 404 for non-existent task', async () => {
      const response = await request(app)
        .patch('/tasks/non-existent-id/assign')
        .send({ assignee: 'assignee@example.com' })
        .expect(404);

      expect(response.body.error).toBe('Task not found');
    });

    it('should return 400 for invalid assignee data', async () => {
      const invalidData = {
        assignee: ''
      };

      const response = await request(app)
        .patch(`/tasks/${task.id}/assign`)
        .send(invalidData)
        .expect(400);

      expect(response.body.error).toBe('assignee is required and must be a non-empty string');
    });

    it('should update assignee for already assigned task', async () => {
      // First assign to someone
      await request(app)
        .patch(`/tasks/${task.id}/assign`)
        .send({ assignee: 'first@example.com' })
        .expect(200);

      // Then reassign to someone else
      const response = await request(app)
        .patch(`/tasks/${task.id}/assign`)
        .send({ assignee: 'second@example.com' })
        .expect(200);

      expect(response.body.assignee).toBe('second@example.com');
    });

    it('should handle assigning null assignee', async () => {
      // First assign to someone
      await request(app)
        .patch(`/tasks/${task.id}/assign`)
        .send({ assignee: 'assigned@example.com' })
        .expect(200);

      // Then unassign (set to null)
      const response = await request(app)
        .put(`/tasks/${task.id}`)
        .send({ assignee: null })
        .expect(200);

      expect(response.body.assignee).toBeNull();
    });
  });

  describe('Error handling', () => {
    it('should handle internal server errors', async () => {
      // Mock taskService to throw an error
      const originalCreate = taskService.create;
      taskService.create = jest.fn(() => {
        throw new Error('Database error');
      });

      const response = await request(app)
        .post('/tasks')
        .send({ title: 'Test Task' })
        .expect(500);

      expect(response.body.error).toBe('Internal server error');

      // Restore original function
      taskService.create = originalCreate;
    });
  });
});