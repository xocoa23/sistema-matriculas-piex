-- Schema do Banco de Dados para Sistema de Matrículas
-- Escola Técnica

-- Tabela de Cursos
CREATE TABLE IF NOT EXISTS cursos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    codigo VARCHAR(20) UNIQUE NOT NULL,
    duracao_meses INT NOT NULL,
    modalidade ENUM('presencial', 'online', 'hibrido') DEFAULT 'presencial',
    turnos_disponiveis JSON,
    ativo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabela de Alunos
CREATE TABLE IF NOT EXISTS alunos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome_completo VARCHAR(255) NOT NULL,
    cpf VARCHAR(14) UNIQUE NOT NULL,
    rg VARCHAR(20) NOT NULL,
    orgao_emissor VARCHAR(10) NOT NULL,
    data_nascimento DATE NOT NULL,
    sexo ENUM('M', 'F', 'O', 'N'),
    estado_civil VARCHAR(20),
    nacionalidade VARCHAR(50) DEFAULT 'Brasileira',
    email VARCHAR(255) UNIQUE NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    cep VARCHAR(10),
    logradouro VARCHAR(255),
    numero VARCHAR(20),
    complemento VARCHAR(100),
    bairro VARCHAR(100),
    cidade VARCHAR(100),
    estado VARCHAR(2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_cpf (cpf),
    INDEX idx_email (email)
);

-- Tabela de Matrículas
CREATE TABLE IF NOT EXISTS matriculas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    aluno_id INT NOT NULL,
    curso_id INT NOT NULL,
    numero_matricula VARCHAR(20) UNIQUE NOT NULL,
    turno ENUM('manha', 'tarde', 'noite') NOT NULL,
    ano_letivo VARCHAR(10) NOT NULL,
    semestre INT,
    status ENUM('pendente', 'aprovada', 'rejeitada', 'cancelada') DEFAULT 'pendente',
    data_matricula TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    observacoes TEXT,
    FOREIGN KEY (aluno_id) REFERENCES alunos(id) ON DELETE CASCADE,
    FOREIGN KEY (curso_id) REFERENCES cursos(id),
    INDEX idx_numero_matricula (numero_matricula),
    INDEX idx_status (status)
);

-- Tabela de Rematrículas
CREATE TABLE IF NOT EXISTS rematriculas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    matricula_id INT NOT NULL,
    aluno_id INT NOT NULL,
    curso_id INT NOT NULL,
    turno ENUM('manha', 'tarde', 'noite') NOT NULL,
    ano_letivo VARCHAR(10) NOT NULL,
    semestre INT NOT NULL,
    status ENUM('pendente', 'aprovada', 'rejeitada') DEFAULT 'pendente',
    dados_atualizados JSON,
    data_rematricula TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    observacoes TEXT,
    FOREIGN KEY (matricula_id) REFERENCES matriculas(id) ON DELETE CASCADE,
    FOREIGN KEY (aluno_id) REFERENCES alunos(id) ON DELETE CASCADE,
    FOREIGN KEY (curso_id) REFERENCES cursos(id),
    INDEX idx_status (status)
);

-- Tabela de Documentos
CREATE TABLE IF NOT EXISTS documentos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    aluno_id INT,
    matricula_id INT,
    rematricula_id INT,
    tipo_documento ENUM(
        'rg',
        'cpf',
        'certidao',
        'comprovante_residencia',
        'historico_escolar',
        'foto',
        'outros'
    ) NOT NULL,
    nome_arquivo VARCHAR(255) NOT NULL,
    caminho_arquivo VARCHAR(500) NOT NULL,
    tamanho_bytes BIGINT,
    tipo_mime VARCHAR(100),
    data_upload TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (aluno_id) REFERENCES alunos(id) ON DELETE CASCADE,
    FOREIGN KEY (matricula_id) REFERENCES matriculas(id) ON DELETE CASCADE,
    FOREIGN KEY (rematricula_id) REFERENCES rematriculas(id) ON DELETE CASCADE,
    INDEX idx_aluno (aluno_id),
    INDEX idx_matricula (matricula_id)
);

-- Tabela de Logs/Auditoria
CREATE TABLE IF NOT EXISTS logs_sistema (
    id INT PRIMARY KEY AUTO_INCREMENT,
    tipo_operacao ENUM('matricula', 'rematricula', 'atualizacao', 'exclusao') NOT NULL,
    entidade VARCHAR(50) NOT NULL,
    entidade_id INT,
    usuario_id INT,
    acao TEXT NOT NULL,
    dados_anteriores JSON,
    dados_novos JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_tipo (tipo_operacao),
    INDEX idx_entidade (entidade, entidade_id)
);

-- Inserir cursos padrão
INSERT INTO cursos (nome, codigo, duracao_meses, modalidade, turnos_disponiveis) VALUES
('Informática', 'INFO', 18, 'presencial', '["manha", "tarde", "noite"]'),
('Edificações', 'EDIF', 18, 'presencial', '["manha", "tarde"]'),
('Eletrotécnica', 'ELET', 18, 'presencial', '["tarde", "noite"]'),
('Mecânica', 'MECA', 18, 'presencial', '["manha", "tarde"]'),
('Administração', 'ADM', 18, 'presencial', '["manha", "tarde", "noite"]'),
('Enfermagem', 'ENF', 24, 'presencial', '["manha", "tarde"]');

-- Função para gerar número de matrícula
DELIMITER //
CREATE FUNCTION gerar_numero_matricula(ano VARCHAR(4), curso_codigo VARCHAR(20))
RETURNS VARCHAR(20)
READS SQL DATA
DETERMINISTIC
BEGIN
    DECLARE proximo_numero INT;
    DECLARE numero_matricula VARCHAR(20);
    
    SELECT COALESCE(MAX(CAST(SUBSTRING(numero_matricula, -4) AS UNSIGNED)), 0) + 1
    INTO proximo_numero
    FROM matriculas
    WHERE numero_matricula LIKE CONCAT(ano, curso_codigo, '%');
    
    SET numero_matricula = CONCAT(ano, curso_codigo, LPAD(proximo_numero, 4, '0'));
    
    RETURN numero_matricula;
END//
DELIMITER ;

-- Trigger para gerar número de matrícula automaticamente
DELIMITER //
CREATE TRIGGER before_matricula_insert
BEFORE INSERT ON matriculas
FOR EACH ROW
BEGIN
    IF NEW.numero_matricula IS NULL OR NEW.numero_matricula = '' THEN
        SELECT codigo INTO @curso_codigo FROM cursos WHERE id = NEW.curso_id;
        SET NEW.numero_matricula = gerar_numero_matricula(NEW.ano_letivo, @curso_codigo);
    END IF;
END//
DELIMITER ;

