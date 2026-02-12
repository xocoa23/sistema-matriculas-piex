// Menu Toggle Mobile
document.addEventListener('DOMContentLoaded', function() {
    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav-menu');

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });

        // Fechar menu ao clicar em um link
        const navLinks = document.querySelectorAll('.nav-menu a');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
            });
        });
    }

    // Smooth scroll para links âncora
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href !== '#' && href.length > 1) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });
});

// Função para mostrar alertas
function showAlert(message, type = 'success') {
    const alertContainer = document.getElementById('alert-container');
    if (!alertContainer) return;

    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    alertContainer.innerHTML = '';
    alertContainer.appendChild(alert);

    // Remover alerta após 5 segundos
    setTimeout(() => {
        alert.remove();
    }, 5000);

    // Scroll para o topo do formulário
    alertContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Função para formatar CPF
function formatCPF(value) {
    const cpf = value.replace(/\D/g, '');
    if (cpf.length <= 11) {
        return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
    }
    return value;
}

// Função para formatar CEP
function formatCEP(value) {
    const cep = value.replace(/\D/g, '');
    if (cep.length <= 8) {
        return cep.replace(/(\d{5})(\d{3})/, '$1-$2');
    }
    return value;
}

// Função para formatar Telefone
function formatTelefone(value) {
    const telefone = value.replace(/\D/g, '');
    if (telefone.length <= 10) {
        return telefone.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    } else if (telefone.length <= 11) {
        return telefone.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    }
    return value;
}

// Aplicar máscaras nos campos
document.addEventListener('DOMContentLoaded', function() {
    // Máscara CPF
    const cpfFields = document.querySelectorAll('input[name="cpf"], input[id*="cpf"]');
    cpfFields.forEach(field => {
        field.addEventListener('input', function(e) {
            e.target.value = formatCPF(e.target.value);
        });
    });

    // Máscara CEP
    const cepFields = document.querySelectorAll('input[name="cep"], input[id*="cep"]');
    cepFields.forEach(field => {
        field.addEventListener('input', function(e) {
            e.target.value = formatCEP(e.target.value);
        });

        // Buscar CEP via API (opcional)
        field.addEventListener('blur', function(e) {
            const cep = e.target.value.replace(/\D/g, '');
            if (cep.length === 8) {
                buscarCEP(cep, field);
            }
        });
    });

    // Máscara Telefone
    const telefoneFields = document.querySelectorAll('input[name="telefone"], input[id*="telefone"]');
    telefoneFields.forEach(field => {
        field.addEventListener('input', function(e) {
            e.target.value = formatTelefone(e.target.value);
        });
    });
});

// Função para buscar CEP (usando ViaCEP)
async function buscarCEP(cep, field) {
    try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        const data = await response.json();
        
        if (!data.erro) {
            const form = field.closest('form');
            if (form) {
                const logradouro = form.querySelector('input[name="logradouro"], input[id*="logradouro"]');
                const bairro = form.querySelector('input[name="bairro"], input[id*="bairro"]');
                const cidade = form.querySelector('input[name="cidade"], input[id*="cidade"]');
                const estado = form.querySelector('select[name="estado"], select[id*="estado"]');

                if (logradouro) logradouro.value = data.logradouro || '';
                if (bairro) bairro.value = data.bairro || '';
                if (cidade) cidade.value = data.localidade || '';
                if (estado) estado.value = data.uf || '';
            }
        }
    } catch (error) {
        console.error('Erro ao buscar CEP:', error);
    }
}

// Função para validar tamanho de arquivo
function validateFileSize(file, maxSizeMB = 5) {
    const maxSize = maxSizeMB * 1024 * 1024; // Converter para bytes
    if (file.size > maxSize) {
        return {
            valid: false,
            message: `O arquivo "${file.name}" excede o tamanho máximo de ${maxSizeMB}MB`
        };
    }
    return { valid: true };
}

// Função para exibir nome do arquivo selecionado
function displayFileName(input, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (input.files && input.files.length > 0) {
        const files = Array.from(input.files);
        const fileNames = files.map(file => {
            const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
            return `${file.name} (${sizeMB} MB)`;
        }).join('<br>');
        container.innerHTML = `<strong>Arquivo(s) selecionado(s):</strong><br>${fileNames}`;
    } else {
        container.innerHTML = '';
    }
}

// Adicionar listeners para exibir nomes dos arquivos
document.addEventListener('DOMContentLoaded', function() {
    const fileInputs = document.querySelectorAll('input[type="file"]');
    fileInputs.forEach(input => {
        input.addEventListener('change', function() {
            // Determinar o ID do container baseado no ID do input
            const containerId = `file-list-${input.id.replace('doc-', '').replace('-rematricula', '')}`;
            if (input.id.includes('outros')) {
                displayFileName(input, 'file-list-outros-rematricula');
            } else {
                displayFileName(input, containerId);
            }

            // Validar tamanho do arquivo
            if (input.files.length > 0) {
                Array.from(input.files).forEach(file => {
                    const validation = validateFileSize(file);
                    if (!validation.valid) {
                        showAlert(validation.message, 'error');
                        input.value = '';
                        const container = document.getElementById(containerId);
                        if (container) container.innerHTML = '';
                    }
                });
            }
        });
    });
});

