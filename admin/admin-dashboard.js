// Dashboard do Portal Administrativo

let solicitacoes = [];
let solicitacaoAtual = null;
let acaoPendente = null;

// Dados fictícios para demonstração (em produção, virá do backend via API)
const dadosExemplo = [
    {
        id: 1,
        tipo: 'matricula',
        nome: 'Aluno Exemplo',
        cpf: '000.000.000-00',
        curso: 'Informática',
        turno: 'Manhã',
        data: '2025-01-15',
        status: 'pendente',
        dados: {
            email: 'aluno@example.com',
            telefone: '(00) 00000-0000',
            endereco: 'Rua Exemplo, 123',
            documentos: ['RG.pdf', 'CPF.pdf', 'Certidão.pdf']
        }
    },
    {
        id: 2,
        tipo: 'rematricula',
        nome: 'Estudante Teste',
        cpf: '000.000.000-00',
        curso: 'Enfermagem',
        turno: 'Tarde',
        data: '2025-01-14',
        status: 'pendente',
        dados: {
            email: 'estudante@example.com',
            telefone: '(00) 00000-0000',
            endereco: 'Av. Exemplo, 456',
            documentos: ['Comprovante.pdf']
        }
    }
];

// Verificar autenticação ao carregar
document.addEventListener('DOMContentLoaded', function() {
    const usuario = verificarAutenticacao();
    
    if (!usuario) {
        return;
    }

    // Exibir informações do usuário
    document.getElementById('nome-usuario').textContent = sessionStorage.getItem('nome_usuario') || usuario.usuario;
    const nivelBadge = document.getElementById('nivel-badge');
    nivelBadge.textContent = usuario.nivel === 'admin' ? 'Administrador' : 'Operador';
    nivelBadge.className = 'badge ' + usuario.nivel;

    // Carregar dados
    carregarDados();
    atualizarEstatisticas();
});

// Carregar dados (em produção, fazer requisição ao backend)
function carregarDados() {
    // Simular carregamento do backend
    solicitacoes = [...dadosExemplo];
    renderizarTabela();
}

// Renderizar tabela
function renderizarTabela(filtros = {}) {
    const tbody = document.getElementById('solicitacoes-tbody');
    tbody.innerHTML = '';

    let solicitacoesFiltradas = [...solicitacoes];

    // Aplicar filtros
    if (filtros.tipo) {
        solicitacoesFiltradas = solicitacoesFiltradas.filter(s => s.tipo === filtros.tipo);
    }
    if (filtros.curso) {
        solicitacoesFiltradas = solicitacoesFiltradas.filter(s => 
            s.curso.toLowerCase() === filtros.curso.toLowerCase()
        );
    }
    if (filtros.turno) {
        solicitacoesFiltradas = solicitacoesFiltradas.filter(s => 
            s.turno.toLowerCase() === filtros.turno.toLowerCase()
        );
    }
    if (filtros.status) {
        solicitacoesFiltradas = solicitacoesFiltradas.filter(s => s.status === filtros.status);
    }
    if (filtros.busca) {
        const busca = filtros.busca.toLowerCase();
        solicitacoesFiltradas = solicitacoesFiltradas.filter(s => 
            s.nome.toLowerCase().includes(busca) ||
            s.cpf.includes(busca) ||
            s.id.toString().includes(busca)
        );
    }

    if (solicitacoesFiltradas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 2rem;">Nenhuma solicitação encontrada</td></tr>';
        return;
    }

    solicitacoesFiltradas.forEach(solicitacao => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${solicitacao.id}</td>
            <td>${solicitacao.nome}</td>
            <td>${solicitacao.tipo === 'matricula' ? 'Matrícula' : 'Rematrícula'}</td>
            <td>${solicitacao.curso}</td>
            <td>${solicitacao.turno}</td>
            <td>${formatarData(solicitacao.data)}</td>
            <td><span class="status-badge ${solicitacao.status}">${solicitacao.status}</span></td>
            <td>
                <button onclick="visualizarDetalhes(${solicitacao.id})" class="btn-action view">Ver</button>
                ${solicitacao.status === 'pendente' ? `
                    <button onclick="solicitarAprovacao(${solicitacao.id})" class="btn-action approve">Aprovar</button>
                    <button onclick="solicitarRejeicao(${solicitacao.id})" class="btn-action reject">Rejeitar</button>
                ` : ''}
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Aplicar filtros
function aplicarFiltros() {
    const filtros = {
        tipo: document.getElementById('filtro-tipo').value,
        curso: document.getElementById('filtro-curso').value,
        turno: document.getElementById('filtro-turno').value,
        status: document.getElementById('filtro-status').value,
        busca: document.getElementById('filtro-busca').value
    };

    renderizarTabela(filtros);
    atualizarEstatisticas(filtros);
}

// Atualizar estatísticas
function atualizarEstatisticas(filtros = {}) {
    let solicitacoesFiltradas = [...solicitacoes];

    if (filtros.tipo) {
        solicitacoesFiltradas = solicitacoesFiltradas.filter(s => s.tipo === filtros.tipo);
    }
    if (filtros.curso) {
        solicitacoesFiltradas = solicitacoesFiltradas.filter(s => 
            s.curso.toLowerCase() === filtros.curso.toLowerCase()
        );
    }
    if (filtros.turno) {
        solicitacoesFiltradas = solicitacoesFiltradas.filter(s => 
            s.turno.toLowerCase() === filtros.turno.toLowerCase()
        );
    }
    if (filtros.status) {
        solicitacoesFiltradas = solicitacoesFiltradas.filter(s => s.status === filtros.status);
    }

    const pendentes = solicitacoesFiltradas.filter(s => s.status === 'pendente').length;
    const aprovadas = solicitacoesFiltradas.filter(s => s.status === 'aprovada').length;
    const rejeitadas = solicitacoesFiltradas.filter(s => s.status === 'rejeitada').length;
    const total = solicitacoesFiltradas.length;

    document.getElementById('stat-pendentes').textContent = pendentes;
    document.getElementById('stat-aprovadas').textContent = aprovadas;
    document.getElementById('stat-rejeitadas').textContent = rejeitadas;
    document.getElementById('stat-total').textContent = total;
}

// Visualizar detalhes
function visualizarDetalhes(id) {
    solicitacaoAtual = solicitacoes.find(s => s.id === id);
    
    if (!solicitacaoAtual) return;

    const modal = document.getElementById('modal-detalhes');
    const modalBody = document.getElementById('modal-body');
    
    modalBody.innerHTML = `
        <h2>Detalhes da ${solicitacaoAtual.tipo === 'matricula' ? 'Matrícula' : 'Rematrícula'}</h2>
        
        <div class="detalhes-section">
            <h3>Informações Pessoais</h3>
            <div class="detalhes-grid">
                <div class="detalhe-item">
                    <label>Nome Completo</label>
                    <span>${solicitacaoAtual.nome}</span>
                </div>
                <div class="detalhe-item">
                    <label>CPF</label>
                    <span>${solicitacaoAtual.cpf}</span>
                </div>
                <div class="detalhe-item">
                    <label>E-mail</label>
                    <span>${solicitacaoAtual.dados.email}</span>
                </div>
                <div class="detalhe-item">
                    <label>Telefone</label>
                    <span>${solicitacaoAtual.dados.telefone}</span>
                </div>
                <div class="detalhe-item">
                    <label>Endereço</label>
                    <span>${solicitacaoAtual.dados.endereco}</span>
                </div>
            </div>
        </div>

        <div class="detalhes-section">
            <h3>Informações do Curso</h3>
            <div class="detalhes-grid">
                <div class="detalhe-item">
                    <label>Curso</label>
                    <span>${solicitacaoAtual.curso}</span>
                </div>
                <div class="detalhe-item">
                    <label>Turno</label>
                    <span>${solicitacaoAtual.turno}</span>
                </div>
                <div class="detalhe-item">
                    <label>Data da Solicitação</label>
                    <span>${formatarData(solicitacaoAtual.data)}</span>
                </div>
                <div class="detalhe-item">
                    <label>Status</label>
                    <span class="status-badge ${solicitacaoAtual.status}">${solicitacaoAtual.status}</span>
                </div>
            </div>
        </div>

        <div class="detalhes-section">
            <h3>Documentos</h3>
            <div class="documentos-list">
                ${solicitacaoAtual.dados.documentos.map(doc => `
                    <div class="documento-item">
                        <span>${doc}</span>
                        <a href="#" onclick="downloadDocumento('${doc}')">Download</a>
                    </div>
                `).join('')}
            </div>
        </div>
    `;

    modal.style.display = 'block';
}

// Fechar modal
function fecharModal() {
    document.getElementById('modal-detalhes').style.display = 'none';
    document.getElementById('modal-confirmacao').style.display = 'none';
    solicitacaoAtual = null;
    acaoPendente = null;
}

// Solicitar aprovação
function solicitarAprovacao(id) {
    solicitacaoAtual = solicitacoes.find(s => s.id === id);
    acaoPendente = { tipo: 'aprovar', id: id };
    
    const modal = document.getElementById('modal-confirmacao');
    document.getElementById('modal-confirmacao-titulo').textContent = 'Confirmar Aprovação';
    document.getElementById('modal-confirmacao-texto').textContent = 
        `Deseja realmente aprovar a ${solicitacaoAtual.tipo === 'matricula' ? 'matrícula' : 'rematrícula'} de ${solicitacaoAtual.nome}?`;
    
    modal.style.display = 'block';
}

// Solicitar rejeição
function solicitarRejeicao(id) {
    solicitacaoAtual = solicitacoes.find(s => s.id === id);
    acaoPendente = { tipo: 'rejeitar', id: id };
    
    const modal = document.getElementById('modal-confirmacao');
    document.getElementById('modal-confirmacao-titulo').textContent = 'Confirmar Rejeição';
    document.getElementById('modal-confirmacao-texto').textContent = 
        `Deseja realmente rejeitar a ${solicitacaoAtual.tipo === 'matricula' ? 'matrícula' : 'rematrícula'} de ${solicitacaoAtual.nome}?`;
    
    modal.style.display = 'block';
}

// Confirmar ação
function confirmarAcao() {
    if (!acaoPendente || !solicitacaoAtual) return;

    const solicitacao = solicitacoes.find(s => s.id === acaoPendente.id);
    
    if (acaoPendente.tipo === 'aprovar') {
        solicitacao.status = 'aprovada';
        showAlert('Solicitação aprovada com sucesso!', 'success');
    } else if (acaoPendente.tipo === 'rejeitar') {
        solicitacao.status = 'rejeitada';
        showAlert('Solicitação rejeitada.', 'error');
    }

    // Em produção, fazer requisição ao backend aqui
    // await fetch('/api/solicitacoes/' + acaoPendente.id, {
    //     method: 'PATCH',
    //     body: JSON.stringify({ status: solicitacao.status })
    // });

    fecharModal();
    aplicarFiltros();
    atualizarEstatisticas();
}

// Cancelar ação
function cancelarAcao() {
    fecharModal();
}

// Download documento (simulado)
function downloadDocumento(nome) {
    alert('Em produção, este botão fará o download do arquivo: ' + nome);
    // Em produção: window.open('/api/documentos/' + nome);
}

// Formatar data
function formatarData(data) {
    const date = new Date(data);
    return date.toLocaleDateString('pt-BR');
}

// Fechar modal ao clicar fora
window.onclick = function(event) {
    const modal = document.getElementById('modal-detalhes');
    const modalConfirmacao = document.getElementById('modal-confirmacao');
    if (event.target === modal) {
        fecharModal();
    }
    if (event.target === modalConfirmacao) {
        fecharModal();
    }
}
