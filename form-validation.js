// Validação e envio de formulários

document.addEventListener('DOMContentLoaded', function() {
    // Formulário de Matrícula
    const matriculaForm = document.getElementById('matricula-form');
    if (matriculaForm) {
        matriculaForm.addEventListener('submit', handleMatriculaSubmit);
    }

    // Formulário de Rematrícula
    const rematriculaForm = document.getElementById('rematricula-form');
    if (rematriculaForm) {
        rematriculaForm.addEventListener('submit', handleRematriculaSubmit);
    }
});

// Handler para envio de matrícula
async function handleMatriculaSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);

    // Validações adicionais
    if (!validateForm(form)) {
        return;
    }

    // Validar arquivos
    const fileInputs = form.querySelectorAll('input[type="file"][required]');
    for (const input of fileInputs) {
        if (!input.files || input.files.length === 0) {
            showAlert(`Por favor, anexe o documento: ${input.previousElementSibling.textContent}`, 'error');
            return;
        }

        for (const file of input.files) {
            const validation = validateFileSize(file, 5);
            if (!validation.valid) {
                showAlert(validation.message, 'error');
                return;
            }
        }
    }

    // Mostrar loading
    const submitButton = form.querySelector('button[type="submit"]');
    const originalText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = 'Enviando...';

    try {
        // Aqui você fará a integração com o backend
        // Por enquanto, vamos simular o envio
        await simulateFormSubmission(formData, 'matricula');
        
        showAlert('Matrícula enviada com sucesso! Você receberá um e-mail de confirmação em breve.', 'success');
        form.reset();
        
        // Limpar listas de arquivos
        document.querySelectorAll('.file-list').forEach(list => list.innerHTML = '');
        
    } catch (error) {
        showAlert('Erro ao enviar matrícula. Por favor, tente novamente ou entre em contato conosco.', 'error');
        console.error('Erro:', error);
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = originalText;
    }
}

// Handler para envio de rematrícula
async function handleRematriculaSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);

    // Validações adicionais
    if (!validateForm(form)) {
        return;
    }

    // Validar arquivos (se houver)
    const fileInputs = form.querySelectorAll('input[type="file"]');
    for (const input of fileInputs) {
        if (input.files && input.files.length > 0) {
            for (const file of input.files) {
                const validation = validateFileSize(file, 5);
                if (!validation.valid) {
                    showAlert(validation.message, 'error');
                    return;
                }
            }
        }
    }

    // Mostrar loading
    const submitButton = form.querySelector('button[type="submit"]');
    const originalText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = 'Enviando...';

    try {
        // Aqui você fará a integração com o backend
        await simulateFormSubmission(formData, 'rematricula');
        
        showAlert('Rematrícula enviada com sucesso! Você receberá um e-mail de confirmação em breve.', 'success');
        form.reset();
        
        // Limpar listas de arquivos
        document.querySelectorAll('.file-list').forEach(list => list.innerHTML = '');
        
    } catch (error) {
        showAlert('Erro ao enviar rematrícula. Por favor, tente novamente ou entre em contato conosco.', 'error');
        console.error('Erro:', error);
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = originalText;
    }
}

// Função de validação geral
function validateForm(form) {
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;

    requiredFields.forEach(field => {
        if (field.type === 'checkbox' && !field.checked) {
            isValid = false;
            showAlert('Por favor, aceite os termos e condições.', 'error');
            return;
        } else if (field.type === 'file') {
            if (!field.files || field.files.length === 0) {
                isValid = false;
                const label = field.closest('.form-group').querySelector('label');
                showAlert(`Por favor, anexe: ${label.textContent.replace('*', '').trim()}`, 'error');
                return;
            }
        } else if (!field.value.trim()) {
            isValid = false;
            const label = field.closest('.form-group').querySelector('label');
            showAlert(`Por favor, preencha o campo: ${label.textContent.replace('*', '').trim()}`, 'error');
            return;
        }
    });

    // Validar CPF
    const cpfFields = form.querySelectorAll('input[name="cpf"], input[id*="cpf"]');
    cpfFields.forEach(field => {
        if (field.value && !validateCPF(field.value)) {
            isValid = false;
            showAlert('CPF inválido. Por favor, verifique o número digitado.', 'error');
        }
    });

    // Validar Email
    const emailFields = form.querySelectorAll('input[type="email"]');
    emailFields.forEach(field => {
        if (field.value && !validateEmail(field.value)) {
            isValid = false;
            showAlert('E-mail inválido. Por favor, verifique o endereço digitado.', 'error');
        }
    });

    return isValid;
}

// Validar CPF
function validateCPF(cpf) {
    cpf = cpf.replace(/\D/g, '');
    
    if (cpf.length !== 11) return false;
    if (/^(\d)\1+$/.test(cpf)) return false;

    let sum = 0;
    for (let i = 0; i < 9; i++) {
        sum += parseInt(cpf.charAt(i)) * (10 - i);
    }
    let digit = 11 - (sum % 11);
    if (digit >= 10) digit = 0;
    if (digit !== parseInt(cpf.charAt(9))) return false;

    sum = 0;
    for (let i = 0; i < 10; i++) {
        sum += parseInt(cpf.charAt(i)) * (11 - i);
    }
    digit = 11 - (sum % 11);
    if (digit >= 10) digit = 0;
    if (digit !== parseInt(cpf.charAt(10))) return false;

    return true;
}

// Validar Email
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Simular envio do formulário (substituir por chamada real à API)
async function simulateFormSubmission(formData, tipo) {
    // Simular delay de rede
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Aqui você fará a integração real com o backend
    // Exemplo:
    /*
    const response = await fetch('/api/matricula', {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        throw new Error('Erro ao enviar formulário');
    }

    return await response.json();
    */

    // Por enquanto, apenas logamos os dados
    console.log(`Dados do formulário de ${tipo}:`);
    for (const [key, value] of formData.entries()) {
        if (value instanceof File) {
            console.log(`${key}: ${value.name} (${value.size} bytes)`);
        } else {
            console.log(`${key}: ${value}`);
        }
    }

    return { success: true };
}

