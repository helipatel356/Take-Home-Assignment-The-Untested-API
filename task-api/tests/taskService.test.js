const taskService = require('../src/services/taskService');

describe('TaskService', () => {
  beforeEach(() => {
    taskService._reset();
  });

  describe('create', () => {
    it('should create a task with assignee', () => {
      const taskData = { title: 'Task with assignee', assignee: 'john@example.com' };
      const task = taskService.create(taskData);

      expect(task.assignee).toBe('john@example.com');
    });

    it('should create a task with null assignee', () => {
      const taskData = { title: 'Task without assignee', assignee: null };
      const task = taskService.create(taskData);

      expect(task.assignee).toBeNull();
    });

    it('should create a task with undefined assignee', () => {
      const taskData = { title: 'Task without assignee' };
      const task = taskService.create(taskData);

      expect(task.assignee).toBeNull();
    });
  });

  describe('getAll', () => {
    it('should return all tasks', () => {
      taskService.create({ title: 'Task 1' });
      taskService.create({ title: 'Task 2' });

      const tasks = taskService.getAll();
      expect(tasks).toHaveLength(2);
      expect(tasks[0].title).toBe('Task 1');
      expect(tasks[1].title).toBe('Task 2');
    });

    it('should return a copy, not the original array', () => {
      taskService.create({ title: 'Task 1' });
      const tasks = taskService.getAll();
      tasks.push({ title: 'Added Task' });

      expect(taskService.getAll()).toHaveLength(1);
    });
  });

  describe('findById', () => {
    it('should find a task by id', () => {
      const task = taskService.create({ title: 'Test Task' });
      const found = taskService.findById(task.id);

      expect(found).toEqual(task);
    });

    it('should return undefined for non-existent id', () => {
      const found = taskService.findById('non-existent-id');
      expect(found).toBeUndefined();
    });
  });

  describe('getByStatus', () => {
    it('should filter tasks by status', () => {
      taskService.create({ title: 'Task 1', status: 'todo' });
      taskService.create({ title: 'Task 2', status: 'in_progress' });
      taskService.create({ title: 'Task 3', status: 'done' });

      const todoTasks = taskService.getByStatus('todo');
      expect(todoTasks).toHaveLength(1);
      expect(todoTasks[0].title).toBe('Task 1');
    });

    it('should return empty array for status with no tasks', () => {
      const doneTasks = taskService.getByStatus('done');
      expect(doneTasks).toEqual([]);
    });

    it('should not match partial status strings', () => {
      taskService.create({ title: 'Task 1', status: 'todo' });
      taskService.create({ title: 'Task 2', status: 'in_progress' });
      taskService.create({ title: 'Task 3', status: 'done' });

      // 'do' should not match 'todo' or 'done' - this exposes the bug
      const doTasks = taskService.getByStatus('do');
      expect(doTasks).toHaveLength(0); // Should be 0, but current implementation returns 2
    });
  });

  describe('getPaginated', () => {
    beforeEach(() => {
      for (let i = 1; i <= 5; i++) {
        taskService.create({ title: `Task ${i}` });
      }
    });

    it('should return paginated results', () => {
      const page1 = taskService.getPaginated(0, 2);
      expect(page1).toHaveLength(2);
      expect(page1[0].title).toBe('Task 1');
      expect(page1[1].title).toBe('Task 2');

      const page2 = taskService.getPaginated(1, 2);
      expect(page2).toHaveLength(2);
      expect(page2[0].title).toBe('Task 3');
      expect(page2[1].title).toBe('Task 4');
    });

    it('should handle last page with fewer items', () => {
      const lastPage = taskService.getPaginated(2, 2);
      expect(lastPage).toHaveLength(1);
      expect(lastPage[0].title).toBe('Task 5');
    });
  });

  describe('getStats', () => {
    it('should return correct stats for tasks', () => {
      taskService.create({ title: 'Task 1', status: 'todo' });
      taskService.create({ title: 'Task 2', status: 'in_progress' });
      taskService.create({ title: 'Task 3', status: 'done' });
      taskService.create({ title: 'Task 4', status: 'todo' });

      const stats = taskService.getStats();
      expect(stats.todo).toBe(2);
      expect(stats.in_progress).toBe(1);
      expect(stats.done).toBe(1);
    });

    it('should count overdue tasks', () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1);

      taskService.create({ title: 'Overdue Task', status: 'todo', dueDate: pastDate.toISOString() });
      taskService.create({ title: 'Future Task', status: 'todo', dueDate: '2027-12-31T23:59:59.999Z' });
      taskService.create({ title: 'Done Task', status: 'done', dueDate: pastDate.toISOString() });

      const stats = taskService.getStats();
      expect(stats.overdue).toBe(1); // Only the todo task with past due date
    });

    it('should return zero counts when no tasks exist', () => {
      const stats = taskService.getStats();
      expect(stats.todo).toBe(0);
      expect(stats.in_progress).toBe(0);
      expect(stats.done).toBe(0);
      expect(stats.overdue).toBe(0);
    });
  });

  describe('update', () => {
    it('should update a task', () => {
      const task = taskService.create({ title: 'Original Task', status: 'todo' });
      const updated = taskService.update(task.id, { title: 'Updated Task', status: 'done' });

      expect(updated.title).toBe('Updated Task');
      expect(updated.status).toBe('done');
      expect(updated.id).toBe(task.id);
    });

    it('should return null for non-existent task', () => {
      const updated = taskService.update('non-existent-id', { title: 'Updated' });
      expect(updated).toBeNull();
    });

    it('should preserve existing fields when partially updating', () => {
      const task = taskService.create({
        title: 'Original Task',
        description: 'Original description',
        status: 'todo'
      });
      const updated = taskService.update(task.id, { status: 'done' });

      expect(updated.title).toBe('Original Task');
      expect(updated.description).toBe('Original description');
      expect(updated.status).toBe('done');
    });

    it('should clear completedAt when status changes from done to todo', () => {
      const task = taskService.create({ title: 'Task', status: 'done' });
      expect(task.completedAt).toBeTruthy();
      
      const updated = taskService.update(task.id, { status: 'todo' });
      expect(updated.status).toBe('todo');
      expect(updated.completedAt).toBeNull(); // Should clear completedAt
    });

    it('should handle assignee updates', () => {
      const task = taskService.create({ title: 'Task', assignee: 'old@example.com' });
      const updated = taskService.update(task.id, { assignee: 'new@example.com' });

      expect(updated.assignee).toBe('new@example.com');
    });

    it('should handle setting assignee to null', () => {
      const task = taskService.create({ title: 'Task', assignee: 'assigned@example.com' });
      const updated = taskService.update(task.id, { assignee: null });

      expect(updated.assignee).toBeNull();
    });
  });

  describe('remove', () => {
    it('should remove a task', () => {
      const task = taskService.create({ title: 'Task to remove' });
      expect(taskService.getAll()).toHaveLength(1);

      const removed = taskService.remove(task.id);
      expect(removed).toBe(true);
      expect(taskService.getAll()).toHaveLength(0);
    });

    it('should return false for non-existent task', () => {
      const removed = taskService.remove('non-existent-id');
      expect(removed).toBe(false);
    });
  });

  describe('assignTask', () => {
    it('should assign a task to an assignee', () => {
      const task = taskService.create({ title: 'Task to assign' });
      const assigned = taskService.assignTask(task.id, 'john.doe@example.com');

      expect(assigned.assignee).toBe('john.doe@example.com');
      expect(assigned.id).toBe(task.id);
    });

    it('should return null for non-existent task', () => {
      const assigned = taskService.assignTask('non-existent-id', 'assignee@example.com');
      expect(assigned).toBeNull();
    });

    it('should update assignee for already assigned task', () => {
      const task = taskService.create({ title: 'Task', assignee: 'old@example.com' });
      const assigned = taskService.assignTask(task.id, 'new@example.com');

      expect(assigned.assignee).toBe('new@example.com');
    });
  });
});