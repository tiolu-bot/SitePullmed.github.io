// Configuração do Supabase
const SUPABASE_URL = 'https://cipvxysnscckqdwthyiq.supabase.co/';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNpcHZ4eXNuc2Nja3Fkd3RoeWlxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg1NTU0MDMsImV4cCI6MjA3NDEzMTQwM30.wE3Xe5xxB1iLSriSfBtUhwND0ggG7eWn3azF7EjeUe8';

// Inicializar cliente Supabase
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Função para obter parâmetros da URL
function getURLParameter(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
}

// Função para extrair login da URL (formato: www.pullmed/login.com.br)
function getLoginFromURL() {
    // Se a URL tiver parâmetro login, usar ele
    const loginParam = getURLParameter('login');
    if (loginParam) {
        return loginParam;
    }
    
    // Se não tiver parâmetro, tentar extrair da estrutura da URL
    const currentURL = window.location.href;
    
    // Padrão 1: www.pullmed/login.com.br
    const urlPattern1 = /pullmed\/([^\.\/]+)\.com\.br/;
    const match1 = currentURL.match(urlPattern1);
    
    if (match1 && match1[1]) {
        return match1[1];
    }
    
    // Padrão 2: ?login=usuario na query string
    const urlPattern2 = /[?&]login=([^&]+)/;
    const match2 = currentURL.match(urlPattern2);
    
    if (match2 && match2[1]) {
        return decodeURIComponent(match2[1]);
    }
    
    // Padrão 3: /login/usuario no path
    const urlPattern3 = /\/login\/([^\/]+)/;
    const match3 = currentURL.match(urlPattern3);
    
    if (match3 && match3[1]) {
        return match3[1];
    }
    
    // Para desenvolvimento/teste local - verificar se há um login na sessão ou localStorage
    const savedLogin = localStorage.getItem('pullmed_login') || sessionStorage.getItem('pullmed_login');
    if (savedLogin) {
        console.log('Usando login salvo:', savedLogin);
        return savedLogin;
    }
    
    // Se está em desenvolvimento local e não tem login, usar gabi.ciancia como padrão
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.protocol === 'file:') {
        console.log('Ambiente local detectado, usando gabi.ciancia como login padrão');
        return 'gabi.ciancia';
    }
    
    // Fallback: pedir login ao usuário e salvar para próximas sessões
    const userLogin = prompt('Por favor, digite seu login (exemplo: gabi.ciancia):');
    if (userLogin) {
        sessionStorage.setItem('pullmed_login', userLogin);
    }
    return userLogin;
}

// Função para buscar dados do paciente
async function buscarDadosPaciente(login) {
    if (!login) {
        throw new Error('Login não fornecido');
    }

    try {
        // Buscar dados na tabela d_usuario
        const { data: usuarioData, error: usuarioError } = await supabaseClient
            .from('d_usuario')
            .select('login, senha, link')
            .eq('login', login)
            .single();

        if (usuarioError) {
            throw usuarioError;
        }

        // Buscar dados na tabela anamnese
        const { data: anamneseData, error: anamneseError } = await supabaseClient
            .from('anamnese')
            .select('*')
            .eq('login', login)
            .single();

        if (anamneseError) {
            throw anamneseError;
        }

        // Combinar dados das duas tabelas
        return { ...usuarioData, ...anamneseData };
    } catch (error) {
        console.error('Erro ao buscar dados do paciente:', error);
        throw error;
    }
}

// Atualizar mapeamento de campos para refletir a estrutura do banco de dados
function preencherFicha(dadosPaciente) {
    if (!dadosPaciente) return;

    const camposMapeados = {
        // Dados gerais
        'login': dadosPaciente.login || 'Não informado',
        'nome': dadosPaciente.nome || 'Não informado',
        'data_nascimento': dadosPaciente.data_nascimento || 'Não informado',
        'idade': dadosPaciente.idade || 'Não informado',
        'peso': dadosPaciente.peso ? `${dadosPaciente.peso} kg` : 'Não informado',
        'altura': dadosPaciente.altura ? `${dadosPaciente.altura} cm` : 'Não informado',
        'contato_emerg_nome': dadosPaciente.contato_emerg_nome || 'Não informado',
        'contato_emerg': dadosPaciente.contato_emerg || 'Não informado',
        'contato_emerg_grau': dadosPaciente.contato_emerg_grau || 'Não informado',
        'sangue': dadosPaciente.sangue || 'Não informado',
        'transfusao': dadosPaciente.transfusao || 'Não informado',
        'doacao_orgaos': dadosPaciente.doacao_orgaos || 'Não informado',
        'alergias': dadosPaciente.alergias || 'Nenhuma',
        'doenca_pre': dadosPaciente.doenca_pre || 'Nenhuma',
        'medicacoes': dadosPaciente.medicacoes || 'Nenhuma',
        'cirurgia': dadosPaciente.cirurgia || 'Nenhuma',
        'hist_familiar': dadosPaciente.hist_familiar || 'Nenhum',
        'plano_saude': dadosPaciente.plano_saude || 'Não informado',
        'sus': dadosPaciente.sus || 'Não informado',
        'disp_implantado': dadosPaciente.disp_implantado || 'Nenhum',
        'obs_adicional': dadosPaciente.obs_adicional || 'Nenhuma',

        // Dados de vacinas
        'vacina_bcg': dadosPaciente.vacina_bcg ? 'Sim' : 'Não',
        'vacina_hepa': dadosPaciente.vacina_hepa ? 'Sim' : 'Não',
        'vacina_hepb': dadosPaciente.vacina_hepb ? 'Sim' : 'Não',
        'vacina_penta': dadosPaciente.vacina_penta ? 'Sim' : 'Não',
        'vacina_pneumo': dadosPaciente.vacina_pneumo ? 'Sim' : 'Não',
        'vacina_vip': dadosPaciente.vacina_vip ? 'Sim' : 'Não',
        'vacina_vop': dadosPaciente.vacina_vop ? 'Sim' : 'Não',
        'vacina_vrh': dadosPaciente.vacina_vrh ? 'Sim' : 'Não',
        'vacina_meninc': dadosPaciente.vacina_meninc ? 'Sim' : 'Não',
        'vacina_acwy': dadosPaciente.vacina_acwy ? 'Sim' : 'Não',
        'vacina_amarela': dadosPaciente.vacina_amarela ? 'Sim' : 'Não',
        'vacina_triplice': dadosPaciente.vacina_triplice ? 'Sim' : 'Não',
        'vacina_dtp': dadosPaciente.vacina_dtp ? 'Sim' : 'Não',
        'vacina_varicela': dadosPaciente.vacina_varicela ? 'Sim' : 'Não',
        'vacina_scr': dadosPaciente.vacina_scr ? 'Sim' : 'Não',
        'vacina_hpv': dadosPaciente.vacina_hpv ? 'Sim' : 'Não',
        'vacina_dt': dadosPaciente.vacina_dt ? 'Sim' : 'Não',
        'vacina_dtpa': dadosPaciente.vacina_dtpa ? 'Sim' : 'Não',
        'vacina_covid19': dadosPaciente.vacina_covid19 ? 'Sim' : 'Não',
        'vacina_h1n1': dadosPaciente.vacina_h1n1 ? 'Sim' : 'Não',
        'vacina_outras_vacinas': dadosPaciente.vacina_outras_vacinas ? 'Sim' : 'Não'
    };

    // Preencher campos no HTML
    Object.keys(camposMapeados).forEach(campo => {
        const elemento = document.getElementById(campo);
        if (elemento) {
            elemento.textContent = camposMapeados[campo];
        }
    });
}

// Função para preencher dados de vacinas
function preencherVacinas(dadosPaciente) {
    const vacinas = [
        'BCG', 'Hepatite A', 'Hepatite B', 'Penta (DTP/Hib/Hep. B)', 'Pneumocócica 10-valente',
        'Vacina Inativada Poliomielite (VIP)', 'Vacina Oral Poliomielite (VOP)', 'Vacina Rotavírus Humano (VRH)',
        'Meningocócica C (conjugada)', 'Menigocócica ACWY', 'Febre amarela', 'Tríplice viral',
        'DTP (tríplice bacteriana)', 'Varicela', 'SCR (Sarampo, Caxumba e Rubéola)', 'HPV quadrivalente',
        'dT (dupla adulto)', 'dTpa (DTP adulto)', 'SARS-COV-19', 'H1N1 (Gripe)', 'Outras'
    ];

    vacinas.forEach(vacina => {
        const campoId = `vacina_${vacina.replace(/\s|\(|\)|\.|\//g, '_').toLowerCase()}`;
        const elemento = document.getElementById(campoId);
        if (elemento && dadosPaciente[campoId] !== undefined) {
            elemento.textContent = dadosPaciente[campoId] ? 'Sim' : 'Não';
        }
    });
}

// Função para mostrar loading
function mostrarLoading() {
    const loadingDiv = document.createElement('div');
    loadingDiv.id = 'loading';
    loadingDiv.innerHTML = `
        <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
                    background: rgba(0,0,0,0.5); display: flex; justify-content: center; 
                    align-items: center; z-index: 9999;">
            <div style="background: white; padding: 20px; border-radius: 10px; 
                        text-align: center;">
                <p>Carregando dados do paciente...</p>
                <div style="border: 4px solid #f3f3f3; border-top: 4px solid #742323; 
                            border-radius: 50%; width: 30px; height: 30px; 
                            animation: spin 1s linear infinite; margin: 0 auto;"></div>
            </div>
        </div>
        <style>
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
        </style>
    `;
    document.body.appendChild(loadingDiv);
}

// Função para esconder loading
function esconderLoading() {
    const loading = document.getElementById('loading');
    if (loading) {
        loading.remove();
    }
}

// Função para mostrar erro
function mostrarErro(mensagem) {
    const erroDiv = document.createElement('div');
    erroDiv.innerHTML = `
        <div style="position: fixed; top: 20px; right: 20px; 
                    background: #ff4444; color: white; padding: 15px; 
                    border-radius: 5px; z-index: 10000; max-width: 300px;">
            <strong>Erro:</strong> ${mensagem}
            <button onclick="this.parentElement.remove()" 
                    style="float: right; background: none; border: none; 
                           color: white; font-size: 16px; cursor: pointer;">×</button>
        </div>
    `;
    document.body.appendChild(erroDiv);
    
    // Remover automaticamente após 5 segundos
    setTimeout(() => {
        if (erroDiv.parentElement) {
            erroDiv.remove();
        }
    }, 5000);
}

// Função para mostrar sucesso
function mostrarSucesso(mensagem) {
    const sucessoDiv = document.createElement('div');
    sucessoDiv.innerHTML = `
        <div style="position: fixed; top: 20px; right: 20px; 
                    background: #4CAF50; color: white; padding: 15px; 
                    border-radius: 5px; z-index: 10000; max-width: 300px;">
            <strong>Sucesso:</strong> ${mensagem}
            <button onclick="this.parentElement.remove()" 
                    style="float: right; background: none; border: none; 
                           color: white; font-size: 16px; cursor: pointer;">×</button>
        </div>
    `;
    document.body.appendChild(sucessoDiv);
    
    // Remover automaticamente após 3 segundos
    setTimeout(() => {
        if (sucessoDiv.parentElement) {
            sucessoDiv.remove();
        }
    }, 3000);
}

// Função principal para inicializar o sistema
async function inicializarSistema() {
    try {
        mostrarLoading();
        
        // Obter login da URL - se não houver, usar gabi.ciancia como padrão
        let login = getLoginFromURL();
        
        if (!login) {
            console.log('Nenhum login encontrado na URL, usando gabi.ciancia como padrão');
            login = 'gabi.ciancia';
        }
        
        console.log('Buscando dados para o login:', login);
        
        // Buscar dados do paciente no banco real
        const dadosPaciente = await buscarDadosPaciente(login);
        
        if (!dadosPaciente) {
            throw new Error(`Nenhum paciente encontrado para o login: ${login}`);
        }
        
        console.log('Dados encontrados:', dadosPaciente);
        
        // Preencher ficha com dados reais
        preencherFicha(dadosPaciente);
        
        esconderLoading();
        mostrarSucesso(`Dados carregados com sucesso para: ${dadosPaciente.nome || login}`);
        
    } catch (error) {
        esconderLoading();
        
        console.error('Erro detalhado na inicialização:', error);
        
        // Mostrar erro específico baseado no tipo
        if (error.code === 'PGRST116') {
            mostrarErro('Tabela "pacientes" não encontrada no banco de dados. Verifique a estrutura do banco.');
        } else if (error.message.includes('No rows')) {
            mostrarErro(`Login "${getLoginFromURL() || 'gabi.ciancia'}" não encontrado no banco de dados.`);
        } else {
            mostrarErro(`Erro ao carregar dados: ${error.message}`);
        }
        
        // Mostrar campos vazios em caso de erro para manter a estrutura
        preencherCamposVazios();
    }
}

// Função para preencher campos vazios em caso de erro
function preencherCamposVazios() {
    const camposHTML = [
        'nome', 'data_nascimento', 'genero', 'peso', 'altura', 'contato_emergencia',
        'tipo_sanguineo', 'auto_transfusao', 'auto_doacao', 'alergia_medicamentos', 
        'outras_alergias', 'doenca_preexistente', 'ocupacao', 'gravidez', 'data_gravidez',
        'medicacao', 'cirurgias', 'historico_familiar', 'plano_saude', 'dispositivo_implantado',
        'numero_sus', 'observacoes'
    ];
    
    const vacinas = [
        'bcg', 'hepa', 'hepb', 'penta', 'pneumo', 'vip', 'vop', 'vrh',
        'meninc', 'acwy', 'amarela', 'triplice', 'dtp', 'varicela',
        'scr', 'hpv', 'dt', 'dtpa', 'covid19', 'h1n1', 'outras_vacinas'
    ];
    
    // Preencher campos principais
    camposHTML.forEach(campo => {
        const elemento = document.getElementById(campo);
        if (elemento) {
            elemento.textContent = 'Não foi possível carregar os dados';
            elemento.style.color = '#666';
            elemento.style.fontStyle = 'italic';
        }
    });
    
    // Preencher campos de vacinas
    vacinas.forEach(vacina => {
        const elemento = document.getElementById(`vacina_${vacina}`);
        if (elemento) {
            elemento.textContent = 'Não foi possível carregar os dados';
            elemento.style.color = '#666';
            elemento.style.fontStyle = 'italic';
        }
    });
}

// Inicializar quando a página carregar
document.addEventListener('DOMContentLoaded', inicializarSistema);

// Função para testar a conexão (chamada via console do desenvolvedor)
async function testarConexao() {
    try {
        const { data, error } = await supabaseClient
            .from('pacientes')
            .select('count(*)')
            .single();
        
        if (error) {
            console.error('Erro na conexão:', error);
            return false;
        }
        
        console.log('Conexão bem-sucedida:', data);
        return true;
    } catch (error) {
        console.error('Erro ao testar conexão:', error);
        return false;
    }
}

// Função para testar especificamente a busca da gabi.ciancia
async function testarGabiCiancia() {
    try {
        console.log('Testando busca para gabi.ciancia...');
        
        const { data, error } = await supabaseClient
            .from('pacientes')
            .select('*')
            .eq('login', 'gabi.ciancia')
            .single();
        
        if (error) {
            console.error('Erro na busca:', error);
            return false;
        }
        
        if (data) {
            console.log('✅ Dados da gabi.ciancia encontrados:', data);
            return data;
        } else {
            console.log('❌ Nenhum registro encontrado para gabi.ciancia');
            return false;
        }
        
    } catch (error) {
        console.error('Erro ao buscar gabi.ciancia:', error);
        return false;
    }
}

// Função para listar todos os logins disponíveis (para debug)
async function listarLogins() {
    try {
        const { data, error } = await supabaseClient
            .from('pacientes')
            .select('login, nome')
            .limit(10);
        
        if (error) {
            console.error('Erro ao listar logins:', error);
            return false;
        }
        
        console.log('Logins disponíveis no banco:', data);
        return data;
        
    } catch (error) {
        console.error('Erro ao listar logins:', error);
        return false;
    }
}