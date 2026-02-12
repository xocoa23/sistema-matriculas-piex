// Exemplo de API Backend (Node.js/Express)
// Este é um exemplo de como implementar o backend para receber os dados dos formulários

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const mysql = require('mysql2/promise');

const app = express();
const PORT = 3000;

// Configuração do Multer para upload de arquivos
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadPath = path.join(__dirname, 'uploads', req.body.tipo || 'matriculas');
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, file.fieldname + '-' + uniqueSuffix + ext);
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    },
    fileFilter: function (req, file, cb) {
        const allowedTypes = /jpeg|jpg|png|pdf/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Tipo de arquivo não permitido. Use apenas JPG, PNG ou PDF.'));
        }
    }
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configuração do Banco de Dados - usar variáveis de ambiente
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || '',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'escola_tecnica',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

const pool = mysql.createPool(dbConfig);

// Rota para Matrícula
app.post('/api/matricula', upload.fields([
    { name: 'doc_rg', maxCount: 1 },
    { name: 'doc_cpf', maxCount: 1 },
    { name: 'doc_certidao', maxCount: 1 },
    { name: 'doc_comprovante', maxCount: 1 },
    { name: 'doc_historico', maxCount: 1 },
    { name: 'doc_foto', maxCount: 1 }
]), async (req, res) => {
    const connection = await pool.getConnection();
    
    try {
        await connection.beginTransaction();

        // 1. Verificar se aluno já existe
        const [alunos] = await connection.execute(
            'SELECT id FROM alunos WHERE cpf = ?',
            [req.body.cpf.replace(/\D/g, '')]
        );

        let alunoId;
        if (alunos.length > 0) {
            alunoId = alunos[0].id;
            // Atualizar dados do aluno
            await connection.execute(
                `UPDATE alunos SET 
                    nome_completo = ?, email = ?, telefone = ?,
                    cep = ?, logradouro = ?, numero = ?, complemento = ?,
                    bairro = ?, cidade = ?, estado = ?
                WHERE id = ?`,
                [
                    req.body.nome_completo,
                    req.body.email,
                    req.body.telefone,
                    req.body.cep,
                    req.body.logradouro,
                    req.body.numero,
                    req.body.complemento,
                    req.body.bairro,
                    req.body.cidade,
                    req.body.estado,
                    alunoId
                ]
            );
        } else {
            // Criar novo aluno
            const [result] = await connection.execute(
                `INSERT INTO alunos (
                    nome_completo, cpf, rg, orgao_emissor, data_nascimento,
                    sexo, estado_civil, nacionalidade, email, telefone,
                    cep, logradouro, numero, complemento, bairro, cidade, estado
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    req.body.nome_completo,
                    req.body.cpf.replace(/\D/g, ''),
                    req.body.rg,
                    req.body.orgao_emissor,
                    req.body.data_nascimento,
                    req.body.sexo,
                    req.body.estado_civil,
                    req.body.nacionalidade,
                    req.body.email,
                    req.body.telefone,
                    req.body.cep,
                    req.body.logradouro,
                    req.body.numero,
                    req.body.complemento,
                    req.body.bairro,
                    req.body.cidade,
                    req.body.estado
                ]
            );
            alunoId = result.insertId;
        }

        // 2. Buscar ID do curso
        const [cursos] = await connection.execute(
            'SELECT id FROM cursos WHERE codigo = ?',
            [req.body.curso.toUpperCase().substring(0, 4)]
        );

        if (cursos.length === 0) {
            throw new Error('Curso não encontrado');
        }

        const cursoId = cursos[0].id;

        // 3. Criar matrícula (o número será gerado automaticamente pelo trigger)
        const [matriculaResult] = await connection.execute(
            `INSERT INTO matriculas (aluno_id, curso_id, turno, ano_letivo, status)
             VALUES (?, ?, ?, ?, 'pendente')`,
            [alunoId, cursoId, req.body.turno, req.body.ano_letivo]
        );

        const matriculaId = matriculaResult.insertId;

        // 4. Salvar documentos
        const documentosMap = {
            'doc_rg': 'rg',
            'doc_cpf': 'cpf',
            'doc_certidao': 'certidao',
            'doc_comprovante': 'comprovante_residencia',
            'doc_historico': 'historico_escolar',
            'doc_foto': 'foto'
        };

        for (const [fieldName, tipoDoc] of Object.entries(documentosMap)) {
            if (req.files[fieldName] && req.files[fieldName][0]) {
                const file = req.files[fieldName][0];
                await connection.execute(
                    `INSERT INTO documentos (aluno_id, matricula_id, tipo_documento, nome_arquivo, caminho_arquivo, tamanho_bytes, tipo_mime)
                     VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    [
                        alunoId,
                        matriculaId,
                        tipoDoc,
                        file.originalname,
                        file.path,
                        file.size,
                        file.mimetype
                    ]
                );
            }
        }

        await connection.commit();

        // 5. Buscar número de matrícula gerado
        const [matricula] = await connection.execute(
            'SELECT numero_matricula FROM matriculas WHERE id = ?',
            [matriculaId]
        );

        res.json({
            success: true,
            message: 'Matrícula realizada com sucesso!',
            numero_matricula: matricula[0].numero_matricula,
            matricula_id: matriculaId
        });

    } catch (error) {
        await connection.rollback();
        console.error('Erro ao processar matrícula:', error);
        res.status(500).json({
            success: false,
            message: 'Erro ao processar matrícula. Tente novamente.',
            error: error.message
        });
    } finally {
        connection.release();
    }
});

// Rota para Rematrícula
app.post('/api/rematricula', upload.fields([
    { name: 'doc_comprovante', maxCount: 1 },
    { name: 'doc_outros', maxCount: 10 }
]), async (req, res) => {
    const connection = await pool.getConnection();
    
    try {
        await connection.beginTransaction();

        // 1. Verificar matrícula existente
        const [matriculas] = await connection.execute(
            `SELECT m.*, a.id as aluno_id 
             FROM matriculas m 
             JOIN alunos a ON m.aluno_id = a.id 
             WHERE m.numero_matricula = ? AND a.cpf = ?`,
            [req.body.matricula, req.body.cpf.replace(/\D/g, '')]
        );

        if (matriculas.length === 0) {
            throw new Error('Matrícula não encontrada ou CPF não confere');
        }

        const matriculaExistente = matriculas[0];
        const alunoId = matriculaExistente.aluno_id;

        // 2. Atualizar dados do aluno se fornecidos
        if (req.body.cep || req.body.logradouro) {
            await connection.execute(
                `UPDATE alunos SET 
                    email = ?, telefone = ?,
                    cep = COALESCE(?, cep),
                    logradouro = COALESCE(?, logradouro),
                    numero = COALESCE(?, numero),
                    complemento = COALESCE(?, complemento),
                    bairro = COALESCE(?, bairro),
                    cidade = COALESCE(?, cidade),
                    estado = COALESCE(?, estado)
                WHERE id = ?`,
                [
                    req.body.email,
                    req.body.telefone,
                    req.body.cep,
                    req.body.logradouro,
                    req.body.numero,
                    req.body.complemento,
                    req.body.bairro,
                    req.body.cidade,
                    req.body.estado,
                    alunoId
                ]
            );
        }

        // 3. Criar rematrícula
        const [rematriculaResult] = await connection.execute(
            `INSERT INTO rematriculas (matricula_id, aluno_id, curso_id, turno, ano_letivo, semestre, status)
             VALUES (?, ?, ?, ?, ?, ?, 'pendente')`,
            [
                matriculaExistente.id,
                alunoId,
                matriculaExistente.curso_id,
                req.body.turno,
                req.body.ano_letivo,
                req.body.semestre
            ]
        );

        const rematriculaId = rematriculaResult.insertId;

        // 4. Salvar documentos se houver
        if (req.files) {
            if (req.files['doc_comprovante']) {
                const file = req.files['doc_comprovante'][0];
                await connection.execute(
                    `INSERT INTO documentos (aluno_id, rematricula_id, tipo_documento, nome_arquivo, caminho_arquivo, tamanho_bytes, tipo_mime)
                     VALUES (?, ?, 'comprovante_residencia', ?, ?, ?, ?)`,
                    [alunoId, rematriculaId, file.originalname, file.path, file.size, file.mimetype]
                );
            }

            if (req.files['doc_outros']) {
                for (const file of req.files['doc_outros']) {
                    await connection.execute(
                        `INSERT INTO documentos (aluno_id, rematricula_id, tipo_documento, nome_arquivo, caminho_arquivo, tamanho_bytes, tipo_mime)
                         VALUES (?, ?, 'outros', ?, ?, ?, ?)`,
                        [alunoId, rematriculaId, file.originalname, file.path, file.size, file.mimetype]
                    );
                }
            }
        }

        await connection.commit();

        res.json({
            success: true,
            message: 'Rematrícula realizada com sucesso!',
            rematricula_id: rematriculaId
        });

    } catch (error) {
        await connection.rollback();
        console.error('Erro ao processar rematrícula:', error);
        res.status(500).json({
            success: false,
            message: 'Erro ao processar rematrícula. Tente novamente.',
            error: error.message
        });
    } finally {
        connection.release();
    }
});

// Rota para verificar status de matrícula
app.get('/api/matricula/:numero', async (req, res) => {
    try {
        const [matriculas] = await pool.execute(
            `SELECT m.*, a.nome_completo, c.nome as curso_nome
             FROM matriculas m
             JOIN alunos a ON m.aluno_id = a.id
             JOIN cursos c ON m.curso_id = c.id
             WHERE m.numero_matricula = ?`,
            [req.params.numero]
        );

        if (matriculas.length === 0) {
            return res.status(404).json({ success: false, message: 'Matrícula não encontrada' });
        }

        res.json({ success: true, data: matriculas[0] });
    } catch (error) {
        console.error('Erro ao buscar matrícula:', error);
        res.status(500).json({ success: false, message: 'Erro ao buscar matrícula' });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});

// Instalação das dependências:
// npm install express multer mysql2

