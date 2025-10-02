import { pool } from '../config/database';

export interface Task {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
  user_id: number;
  created_at: Date;
  updated_at: Date;
}

export interface TaskInput {
  title: string;
  description?: string;
  user_id: number;
}

export class TaskModel {
  static async create(taskInput: TaskInput): Promise<Task> {
    const { title, description, user_id } = taskInput;
    
    const result = await pool.query(
      'INSERT INTO tasks (title, description, user_id) VALUES ($1, $2, $3) RETURNING *',
      [title, description, user_id]
    );
    
    return result.rows[0];
  }

  static async findByUserId(userId: number): Promise<Task[]> {
    const result = await pool.query(
      'SELECT * FROM tasks WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    
    return result.rows;
  }

  static async findById(id: number): Promise<Task | null> {
    const result = await pool.query('SELECT * FROM tasks WHERE id = $1', [id]);
    return result.rows[0] || null;
  }

  static async update(id: number, updates: Partial<Task>): Promise<Task | null> {
    const { title, description, completed } = updates;
    
    const result = await pool.query(
      `UPDATE tasks 
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           completed = COALESCE($3, completed),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4 RETURNING *`,
      [title, description, completed, id]
    );
    
    return result.rows[0] || null;
  }

  static async delete(id: number): Promise<boolean> {
    const result = await pool.query('DELETE FROM tasks WHERE id = $1', [id]);
    if (result.rowCount && result.rowCount > 0) {
      return true;
    }
    return false;
  }
}