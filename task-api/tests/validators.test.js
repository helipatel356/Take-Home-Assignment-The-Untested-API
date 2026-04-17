const { validateCreateTask, validateUpdateTask, validateAssignTask } = require('../src/utils/validators');

describe('Validators', () => {
  describe('validateCreateTask', () => {
    it('should return null for valid task data', () => {
      const validTask = {
        title: 'Test Task',
        description: 'Test description',
        status: 'todo',
        priority: 'medium',
        dueDate: '2024-12-31T23:59:59.999Z'
      };

      expect(validateCreateTask(validTask)).toBeNull();
    });

    it('should return error for missing title', () => {
      const invalidTask = {
        description: 'Test description'
      };

      expect(validateCreateTask(invalidTask)).toBe('title is required and must be a non-empty string');
    });

    it('should return error for empty title', () => {
      const invalidTask = {
        title: '',
        description: 'Test description'
      };

      expect(validateCreateTask(invalidTask)).toBe('title is required and must be a non-empty string');
    });

    it('should return error for non-string title', () => {
      const invalidTask = {
        title: 123,
        description: 'Test description'
      };

      expect(validateCreateTask(invalidTask)).toBe('title is required and must be a non-empty string');
    });

    it('should return error for invalid status', () => {
      const invalidTask = {
        title: 'Test Task',
        status: 'invalid'
      };

      expect(validateCreateTask(invalidTask)).toBe('status must be one of: todo, in_progress, done');
    });

    it('should return error for invalid priority', () => {
      const invalidTask = {
        title: 'Test Task',
        priority: 'invalid'
      };

      expect(validateCreateTask(invalidTask)).toBe('priority must be one of: low, medium, high');
    });

    it('should return error for invalid dueDate', () => {
      const invalidTask = {
        title: 'Test Task',
        dueDate: 'invalid-date'
      };

      expect(validateCreateTask(invalidTask)).toBe('dueDate must be a valid ISO date string');
    });

    it('should accept task with only title', () => {
      const minimalTask = {
        title: 'Test Task'
      };

      expect(validateCreateTask(minimalTask)).toBeNull();
    });
  });

  describe('validateUpdateTask', () => {
    it('should return null for valid update data', () => {
      const validUpdate = {
        title: 'Updated Task',
        status: 'in_progress',
        priority: 'high',
        dueDate: '2024-12-31T23:59:59.999Z'
      };

      expect(validateUpdateTask(validUpdate)).toBeNull();
    });

    it('should return error for empty title', () => {
      const invalidUpdate = {
        title: ''
      };

      expect(validateUpdateTask(invalidUpdate)).toBe('title must be a non-empty string');
    });

    it('should return error for non-string title', () => {
      const invalidUpdate = {
        title: 123
      };

      expect(validateUpdateTask(invalidUpdate)).toBe('title must be a non-empty string');
    });

    it('should return error for invalid status', () => {
      const invalidUpdate = {
        status: 'invalid'
      };

      expect(validateUpdateTask(invalidUpdate)).toBe('status must be one of: todo, in_progress, done');
    });

    it('should return error for invalid priority', () => {
      const invalidUpdate = {
        priority: 'invalid'
      };

      expect(validateUpdateTask(invalidUpdate)).toBe('priority must be one of: low, medium, high');
    });

    it('should return error for invalid dueDate', () => {
      const invalidUpdate = {
        dueDate: 'invalid-date'
      };

      expect(validateUpdateTask(invalidUpdate)).toBe('dueDate must be a valid ISO date string');
    });

    it('should accept empty update object', () => {
      const emptyUpdate = {};

      expect(validateUpdateTask(emptyUpdate)).toBeNull();
    });

    it('should accept partial updates', () => {
      const partialUpdate = {
        status: 'done'
      };

      expect(validateUpdateTask(partialUpdate)).toBeNull();
    });
  });

  describe('validateAssignTask', () => {
    it('should return null for valid assignee data', () => {
      const validAssign = {
        assignee: 'john.doe@example.com'
      };

      expect(validateAssignTask(validAssign)).toBeNull();
    });

    it('should return error for missing assignee', () => {
      const invalidAssign = {};

      expect(validateAssignTask(invalidAssign)).toBe('assignee is required and must be a non-empty string');
    });

    it('should return error for empty assignee', () => {
      const invalidAssign = {
        assignee: ''
      };

      expect(validateAssignTask(invalidAssign)).toBe('assignee is required and must be a non-empty string');
    });

    it('should return error for non-string assignee', () => {
      const invalidAssign = {
        assignee: 123
      };

      expect(validateAssignTask(invalidAssign)).toBe('assignee is required and must be a non-empty string');
    });

    it('should return error for whitespace-only assignee', () => {
      const invalidAssign = {
        assignee: '   '
      };

      expect(validateAssignTask(invalidAssign)).toBe('assignee is required and must be a non-empty string');
    });
  });
});