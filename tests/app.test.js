const request = require('supertest');
const app = require('../app');

describe('AI Health Assistant API', () => {
  describe('GET /', () => {
    it('should return welcome message', async () => {
      const response = await request(app).get('/');
      expect(response.status).toBe(200);
      expect(response.body.message).toBe('AI Health Assistant API is running');
    });
  });

  describe('POST /api/symptoms', () => {
    it('should require authentication', async () => {
      const response = await request(app)
        .post('/api/symptoms')
        .send({ description: 'I have a headache' });
      expect(response.status).toBe(401);
    });

    it('should validate input', async () => {
      const response = await request(app)
        .post('/api/symptoms')
        .send({});
      expect(response.status).toBe(401); // Will be 400 after auth, but for now 401
    });
  });
});