const { ErrorHandler } = require('../../server/utils/errorHandler');

describe('ErrorHandler Utility', () => {
  describe('ErrorHandler Class', () => {
    test('should create ErrorHandler instance with message and statusCode', () => {
      const message = 'Test error';
      const statusCode = 400;
      const error = new ErrorHandler(message, statusCode);

      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(ErrorHandler);
      expect(error.message).toBe(message);
      expect(error.statusCode).toBe(statusCode);
      expect(error.isOperational).toBe(true);
    });

    test('should create ErrorHandler with optional requestId', () => {
      const message = 'Error with ID';
      const statusCode = 500;
      const requestId = 'test-request-123';
      const error = new ErrorHandler(message, statusCode, requestId);

      expect(error.message).toBe(message);
      expect(error.statusCode).toBe(statusCode);
      expect(error.requestId).toBe(requestId);
    });

    test('should capture stack trace correctly', () => {
      const error = new ErrorHandler('Stack test', 400);
      expect(error.stack).toBeDefined();
      expect(error.stack).toContain('Stack test');
    });
  });

  describe('Common Error Scenarios', () => {
    test('should create 404 error for resource not found', () => {
      const error = new ErrorHandler('Resource not found', 404);
      expect(error.statusCode).toBe(404);
      expect(error.message).toBe('Resource not found');
    });

    test('should create 400 error for invalid data', () => {
      const error = new ErrorHandler('Invalid data provided', 400);
      expect(error.statusCode).toBe(400);
      expect(error.message).toBe('Invalid data provided');
    });

    test('should create 500 error for internal error', () => {
      const error = new ErrorHandler('Internal server error', 500);
      expect(error.statusCode).toBe(500);
      expect(error.message).toBe('Internal server error');
    });

    test('should create 401 error for unauthorized', () => {
      const error = new ErrorHandler('Unauthorized access', 401);
      expect(error.statusCode).toBe(401);
      expect(error.message).toBe('Unauthorized access');
    });
  });

  describe('Class Properties', () => {
    test('should always mark as operational error', () => {
      const error1 = new ErrorHandler('Error 1', 400);
      const error2 = new ErrorHandler('Error 2', 500);
      
      expect(error1.isOperational).toBe(true);
      expect(error2.isOperational).toBe(true);
    });

    test('should inherit Error properties', () => {
      const error = new ErrorHandler('Inheritance test', 400);
      
      expect(error.name).toBe('Error');
      expect(error instanceof Error).toBe(true);
    });
  });
});