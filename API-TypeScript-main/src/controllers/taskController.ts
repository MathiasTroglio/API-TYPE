import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { TaskModel } from '../models/task';

export const getTasks = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tasks = await TaskModel.findByUserId(req.user!.id);
    res.json(tasks);
  } catch (error) {
    console.error('Erro ao buscar tasks:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

export const getTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const idParam = req.params.id;
    if (!idParam) {
      res.status(400).json({ error: 'ID da task é obrigatório' });
      return;
    }

    const taskId = parseInt(idParam);
    if (isNaN(taskId)) {
      res.status(400).json({ error: 'ID da task inválido' });
      return;
    }

    const task = await TaskModel.findById(taskId);

    if (!task) {
      res.status(404).json({ error: 'Task não encontrada' });
      return;
    }

    if (task.user_id !== req.user!.id) {
      res.status(403).json({ error: 'Acesso negado' });
      return;
    }

    res.json(task);
  } catch (error) {
    console.error('Erro ao buscar task:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

export const createTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description } = req.body;

    if (!title) {
      res.status(400).json({ error: 'Título é obrigatório' });
      return;
    }

    const task = await TaskModel.create({
      title,
      description,
      user_id: req.user!.id
    });

    res.status(201).json(task);
  } catch (error) {
    console.error('Erro ao criar task:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

export const updateTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const idParam = req.params.id;
    if (!idParam) {
      res.status(400).json({ error: 'ID da task é obrigatório' });
      return;
    }

    const taskId = parseInt(idParam);
    if (isNaN(taskId)) {
      res.status(400).json({ error: 'ID da task inválido' });
      return;
    }

    const { title, description, completed } = req.body;

    const existingTask = await TaskModel.findById(taskId);
    if (!existingTask) {
      res.status(404).json({ error: 'Task não encontrada' });
      return;
    }

    if (existingTask.user_id !== req.user!.id) {
      res.status(403).json({ error: 'Acesso negado' });
      return;
    }

    const updatedTask = await TaskModel.update(taskId, {
      title,
      description,
      completed
    });

    res.json(updatedTask);
  } catch (error) {
    console.error('Erro ao atualizar task:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

export const deleteTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const idParam = req.params.id;
    if (!idParam) {
      res.status(400).json({ error: 'ID da task é obrigatório' });
      return;
    }

    const taskId = parseInt(idParam);
    if (isNaN(taskId)) {
      res.status(400).json({ error: 'ID da task inválido' });
      return;
    }

    const existingTask = await TaskModel.findById(taskId);
    if (!existingTask) {
      res.status(404).json({ error: 'Task não encontrada' });
      return;
    }

    if (existingTask.user_id !== req.user!.id) {
      res.status(403).json({ error: 'Acesso negado' });
      return;
    }

    const deleted = await TaskModel.delete(taskId);
    
    if (!deleted) {
      res.status(500).json({ error: 'Erro ao deletar task' });
      return;
    }

    res.status(204).send();
  } catch (error) {
    console.error('Erro ao deletar task:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};