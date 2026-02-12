// Sistema de Autenticação do Portal Administrativo

// ATENÇÃO: Simulação apenas para demonstração/desenvolvimento
// Em produção, mover autenticação para o backend com hash de senhas (bcrypt)
// e usar tokens JWT ou cookies httpOnly para sessão
const usuarios = {
    'admin': {
        senha: 'ALTERAR_SENHA_ADMIN', // Configurar antes de usar
        nivel: 'admin',
        nome: 'Administrador'
    },
    'operador': {
        senha: 'ALTERAR_SENHA_OPERADOR', // Configurar antes de usar
        nivel: 'operador',
        nome: 'Operador'
    }
};

// Verificar se usuário está logado
function verificarAutenticacao() {
    const usuarioLogado = sessionStorage.getItem('usuario_logado');
    const nivelAcesso = sessionStorage.getItem('nivel_acesso');
    
    if (!usuarioLogado || !nivelAcesso) {
        // Se não estiver na página de login, redirecionar
        if (!window.location.pathname.includes('login.html')) {
            window.location.href = 'login.html';
        }
        return null;
    }
    
    return {
        usuario: usuarioLogado,
        nivel: nivelAcesso
    };
}

// Handler de login
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('login-form');
    
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            
            // Validar credenciais
            if (usuarios[username] && usuarios[username].senha === password) {
                // Salvar sessão
                sessionStorage.setItem('usuario_logado', username);
                sessionStorage.setItem('nivel_acesso', usuarios[username].nivel);
                sessionStorage.setItem('nome_usuario', usuarios[username].nome);
                
                // Redirecionar para dashboard
                window.location.href = 'dashboard.html';
            } else {
                showAlert('Usuário ou senha incorretos', 'error');
            }
        });
    }
    
    // Se já estiver logado e estiver na página de login, redirecionar
    if (loginForm && verificarAutenticacao()) {
        window.location.href = 'dashboard.html';
    }
});

// Função de logout
function fazerLogout() {
    sessionStorage.removeItem('usuario_logado');
    sessionStorage.removeItem('nivel_acesso');
    sessionStorage.removeItem('nome_usuario');
    window.location.href = 'login.html';
}

// Verificar permissões
function temPermissao(nivelRequerido) {
    const usuario = verificarAutenticacao();
    if (!usuario) return false;
    
    if (nivelRequerido === 'admin') {
        return usuario.nivel === 'admin';
    }
    
    // Operador pode acessar funcionalidades básicas
    return true;
}
