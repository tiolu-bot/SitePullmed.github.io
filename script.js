// Detecta o username da URL
function getUsernameFromURL() {
    const path = window.location.pathname;
    return path.split('/').pop();
}

// Busca dados do usuário
async function loadUserData() {
    const username = getUsernameFromURL();
    
    if (!username || username === 'index.html') {
        document.getElementById('user-profile').innerHTML = `
            <h1>Bem-vindo!</h1>
            <p>Acesse via: https://seusite.netlify.app/nomedousuario</p>
        `;
        return;
    }

    try {
        const response = await fetch(`/api/user/${username}`);
        const userData = await response.json();

        if (!response.ok) {
            throw new Error(userData.error);
        }

        displayUserData(userData);
    } catch (error) {
        showError(error.message);
    }
}

// Exibe os dados na tela
function displayUserData(user) {
    document.getElementById('user-profile').innerHTML = `
        <div class="user-card">
            <h1>Perfil de ${user.nome || user.username}</h1>
            <p><strong>Email:</strong> ${user.email}</p>
            ${user.telefone ? `<p><strong>Telefone:</strong> ${user.telefone}</p>` : ''}
            ${user.cidade ? `<p><strong>Cidade:</strong> ${user.cidade}</p>` : ''}
            ${user.bio ? `<p><strong>Bio:</strong> ${user.bio}</p>` : ''}
            <!-- Adicione mais campos conforme sua tabela -->
        </div>
    `;
}

function showError(message) {
    document.getElementById('user-profile').style.display = 'none';
    document.getElementById('error-message').style.display = 'block';
    document.getElementById('error-message').innerHTML = `
        <p>Erro: ${message}</p>
        <a href="/">Voltar à página inicial</a>
    `;
}

// Inicializa quando a página carrega
document.addEventListener('DOMContentLoaded', loadUserData);