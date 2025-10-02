import app from './app';
import { initDatabase } from './config/database';

const PORT = process.env.API_PORT || 3001;

const startServer = async () => {
  try {
    await initDatabase();
    console.log('Banco de dados conectado');

    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
    });
  } catch (error) {
    console.error('Erro ao iniciar servidor:', error);
    process.exit(1);
  }
};

startServer();