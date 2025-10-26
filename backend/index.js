const express = require('express');
const { Pool } = require('pg');

const app = express();
const port = 5000;

// Configuración de la Pool de PostgreSQL
// Toma la URL de la variable de entorno
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Función para inicializar la base de datos
async function initDb() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS visits (
        id SERIAL PRIMARY KEY,
        count INT NOT NULL DEFAULT 0
      );
    `);
    // Inserta una fila inicial si la tabla está vacía
    const res = await pool.query('SELECT COUNT(*) FROM visits');
    if (res.rows[0].count === '0') {
      await pool.query('INSERT INTO visits (count) VALUES (0)');
    }
    console.log('Base de datos inicializada correctamente.');
  } catch (err) {
    console.error('Error al inicializar la base de datos:', err);
    // Reintenta después de 5 segundos si falla (la BD puede estar arrancando)
    setTimeout(initDb, 5000);
  }
}

// Llama a la inicialización al arrancar
initDb();

// Endpoint de API simple
app.get('/api/visits', async (req, res) => {
  try {
    // Incrementa el contador en la BD
    const updateRes = await pool.query(
      'UPDATE visits SET count = count + 1 WHERE id = 1 RETURNING count'
    );
    const visitCount = updateRes.rows[0].count;
    res.json({ message: `¡Hola desde el Backend!`, visits: visitCount });
  } catch (err) {
    console.error('Error en /api/visits:', err);
    res.status(500).json({ error: 'Error en la base de datos' });
  }
});

// Endpoint raíz de la API
app.get('/api', (req, res) => {
  res.json({ message: 'API del Backend funcionando' });
});

app.listen(port, () => {
  console.log(`Servidor Backend escuchando en http://localhost:${port}`);
});