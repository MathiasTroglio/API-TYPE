import request from 'supertest';
import app from '../app';
import { pool } from '../config/database';

describe('API Tests', () => {
  let authToken: string;
  let userId: number;
  let taskId: number;

  beforeAll(async () => {
    await pool.query('DELETE FROM tasks');
    await pool.query('DELETE FROM users');
  });

  afterAll(async () => {
    await pool.end();
  });

  describe('Auth Endpoints', () => {
    it('Deve registrar um novo usuario', async () => {
      const response = await request(app)
        .post('/auth/register')
        .send({
          name: 'Usuario Teste',
          email: 'teste@exemplo.com',
          password: 'senha123'
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('token');
      expect(response.body.user).toHaveProperty('id');
      
      authToken = response.body.token;
      userId = response.body.user.id;
    });

    it('Deve logar com um usuario existente', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'teste@exemplo.com',
          password: 'senha123'
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('token');
    });

    it('Não deve logar, credenciais erradas', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'testeEroo@exemplo.com',
          password: 'senha321'
        });

      expect(response.status).toBe(401);
    });
  });

  describe('Task Endpoints', () => {
    it('Deve criar uma nova task', async () => {
      const response = await request(app)
        .post('/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Teste de Task',
          description: 'Descricao do teste'
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.title).toBe('Teste de Task');
      
      taskId = response.body.id;
    });

    it('Deve pegar todas as tasks', async () => {
      const response = await request(app)
        .get('/tasks')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });

    it('Deve pegar uma task especifica', async () => {
      const response = await request(app)
        .get(`/tasks/${taskId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(taskId);
    });

    it('Deve atualizar a task', async () => {
      const response = await request(app)
        .put(`/tasks/${taskId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Atualizacao de task',
          completed: true
        });

      expect(response.status).toBe(200);
      expect(response.body.title).toBe('Atualizacao de task');
      expect(response.body.completed).toBe(true);
    });

    it('Deve deletar a task', async () => {
      const response = await request(app)
        .delete(`/tasks/${taskId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(204);
    });
  });

  describe('Rotas Protegidas', () => {
    it('Deve não acessar rotas protegidas', async () => {
      const response = await request(app)
        .get('/tasks');

      expect(response.status).toBe(401);
    });

    it('Deve não acessar com um token invalido', async () => {
      const response = await request(app)
        .get('/tasks')
        .set('Authorization', 'Bearer tokeninvalido');

      expect(response.status).toBe(403);
    });
  });
});