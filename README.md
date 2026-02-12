# Educação para Todos - Portal de Matrículas

Site institucional para escola técnica com sistema de matrículas e rematrículas online. Projeto acadêmico desenvolvido como trabalho da disciplina PIEX.

## 📋 Funcionalidades

- **Página Institucional**: Apresentação da escola, cursos oferecidos e informações de contato
- **Sistema de Matrícula**: Formulário completo com coleta de dados pessoais, endereço, curso e documentação
- **Sistema de Rematrícula**: Formulário simplificado para alunos já matriculados
- **Validação de Formulários**: Validação client-side com feedback visual
- **Upload de Documentos**: Sistema de upload de arquivos com validação de tamanho
- **Design Responsivo**: Interface adaptável para desktop, tablet e mobile

## 🗂️ Estrutura de Arquivos

```
trabalho_piex/
├── index.html              # Página principal
├── matricula.html          # Formulário de matrícula
├── rematricula.html        # Formulário de rematrícula
├── styles.css              # Estilos CSS
├── script.js               # JavaScript geral (menu, máscaras, etc.)
├── form-validation.js      # Validação e envio de formulários
├── database/
│   └── schema.sql          # Schema do banco de dados
└── README.md               # Este arquivo
```

## 🚀 Como Usar

1. Abra o arquivo `index.html` em um navegador web
2. Navegue pelas páginas usando o menu de navegação
3. Para testar os formulários, preencha os campos e anexe documentos

## 🔧 Integração com Backend

Os formulários estão preparados para integração com backend. Atualmente, os dados são apenas validados e logados no console.

### Endpoints Necessários

#### Matrícula
- **POST** `/api/matricula`
  - Recebe: FormData com dados do formulário e arquivos
  - Retorna: JSON com status da operação

#### Rematrícula
- **POST** `/api/rematricula`
  - Recebe: FormData com dados do formulário e arquivos (opcionais)
  - Retorna: JSON com status da operação

### Exemplo de Integração

No arquivo `form-validation.js`, localize a função `simulateFormSubmission` e substitua por:

```javascript
async function simulateFormSubmission(formData, tipo) {
    const endpoint = tipo === 'matricula' ? '/api/matricula' : '/api/rematricula';
    
    const response = await fetch(endpoint, {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        throw new Error('Erro ao enviar formulário');
    }

    return await response.json();
}
```

## 🗄️ Banco de Dados

O arquivo `database/schema.sql` contém o schema sugerido para o banco de dados. As tabelas principais são:

- **alunos**: Dados pessoais dos alunos
- **matriculas**: Registros de matrículas
- **documentos**: Armazenamento de referências aos documentos
- **cursos**: Cursos oferecidos pela escola

## 📝 Documentos Necessários para Matrícula

- Cópia do RG (frente e verso)
- Cópia do CPF
- Certidão de Nascimento ou Casamento
- Comprovante de Residência
- Histórico Escolar do Ensino Médio
- Foto 3x4

## 🎨 Personalização

### Cores
As cores principais podem ser alteradas no arquivo `styles.css` através das variáveis CSS:

```css
:root {
    --primary-color: #2563eb;
    --secondary-color: #1e40af;
    --accent-color: #3b82f6;
    /* ... */
}
```

### Cursos
Os cursos podem ser editados diretamente no `index.html` e nos formulários.

## 📱 Responsividade

O site é totalmente responsivo e se adapta a diferentes tamanhos de tela:
- Desktop: Layout completo com grid
- Tablet: Layout adaptado
- Mobile: Menu hambúrguer e layout em coluna única

## 🔒 Segurança

⚠️ **Importante**: Este é um projeto frontend. Para produção, é necessário:

1. Implementar validação server-side
2. Implementar autenticação e autorização
3. Proteger endpoints com rate limiting
4. Validar e sanitizar todos os inputs
5. Implementar armazenamento seguro de arquivos
6. Usar HTTPS
7. Implementar CSRF protection

## 🛠️ Tecnologias

- HTML5
- CSS3
- JavaScript (Vanilla)
- Node.js/Express (backend exemplo)
- MySQL (schema incluído)

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---

*Desenvolvido por Davi Reis - Projeto acadêmico PIEX*

