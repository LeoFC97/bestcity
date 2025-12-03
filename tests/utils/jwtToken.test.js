const sendToken = require('../../server/utils/jwtToken');

describe('JWT Token Utility', () => {
  let mockUser, mockRes;

  beforeEach(() => {
    // Mock do usuário com método getJwtToken
    mockUser = {
      id: 1,
      name: 'Test User',
      email: 'test@example.com',
      getJwtToken: jest.fn().mockReturnValue('mock-jwt-token-123')
    };

    // Mock da resposta Express
    mockRes = {
      status: jest.fn().mockReturnThis(),
      cookie: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    // Configurar variável de ambiente para testes
    process.env.COOKIE_EXPIRES_TIME = '7'; // 7 dias
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('sendToken Function', () => {
    test('should send JWT token with status 200', () => {
      const statusCode = 200;
      
      sendToken(mockUser, statusCode, mockRes);

      // Verify that getJwtToken was called
      expect(mockUser.getJwtToken).toHaveBeenCalledTimes(1);
      
      // Verify that status was set
      expect(mockRes.status).toHaveBeenCalledWith(statusCode);
      
      // Verify that cookie was set
      expect(mockRes.cookie).toHaveBeenCalledWith(
        'token',
        'mock-jwt-token-123',
        expect.objectContaining({
          httpOnly: true,
          expires: expect.any(Date)
        })
      );
      
      // Verify JSON response
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        token: 'mock-jwt-token-123',
        user: mockUser
      });
    });

    test('should send JWT token with status 201 (creation)', () => {
      const statusCode = 201;
      
      sendToken(mockUser, statusCode, mockRes);
      
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          token: 'mock-jwt-token-123'
        })
      );
    });

    test('should configure cookie with correct options', () => {
      sendToken(mockUser, 200, mockRes);
      
      const cookieCall = mockRes.cookie.mock.calls[0];
      const cookieOptions = cookieCall[2];
      
      expect(cookieOptions.httpOnly).toBe(true);
      expect(cookieOptions.expires).toBeInstanceOf(Date);
      
      // Verify that expiration date is in the future
      expect(cookieOptions.expires.getTime()).toBeGreaterThan(Date.now());
    });

    test('should calculate cookie expiration correctly', () => {
      const beforeCall = Date.now();
      sendToken(mockUser, 200, mockRes);
      const afterCall = Date.now();
      
      const cookieOptions = mockRes.cookie.mock.calls[0][2];
      const expectedExpiry = 7 * 24 * 60 * 60 * 1000; // 7 days in ms
      
      // Verify it's within expected range (with margin of a few seconds)
      expect(cookieOptions.expires.getTime()).toBeGreaterThanOrEqual(beforeCall + expectedExpiry);
      expect(cookieOptions.expires.getTime()).toBeLessThanOrEqual(afterCall + expectedExpiry + 1000);
    });

    test('should include all user data in response', () => {
      const userWithMoreData = {
        ...mockUser,
        role: 'admin',
        isActive: true,
        getJwtToken: jest.fn().mockReturnValue('admin-token')
      };
      
      sendToken(userWithMoreData, 200, mockRes);
      
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        token: 'admin-token',
        user: userWithMoreData
      });
    });
  });

  describe('Integration with different scenarios', () => {
    test('should work with user that has string ID', () => {
      const userWithStringId = {
        ...mockUser,
        id: 'user_abc123',
        getJwtToken: jest.fn().mockReturnValue('string-id-token')
      };
      
      sendToken(userWithStringId, 200, mockRes);
      
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          user: expect.objectContaining({
            id: 'user_abc123'
          })
        })
      );
    });

    test('should handle long JWT tokens', () => {
      const longToken = 'a'.repeat(500); // Very long token
      mockUser.getJwtToken.mockReturnValue(longToken);
      
      sendToken(mockUser, 200, mockRes);
      
      expect(mockRes.cookie).toHaveBeenCalledWith('token', longToken, expect.any(Object));
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          token: longToken
        })
      );
    });
  });
});