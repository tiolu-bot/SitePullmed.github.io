// Configuração do Supabase
const SUPABASE_URL = 'https://cipvxysnscckqdwthyiq.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNpcHZ4eXNuc2Nja3Fkd3RoeWlxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg1NTU0MDMsImV4cCI6MjA3NDEzMTQwM30.wE3Xe5xxB1iLSriSfBtUhwND0ggG7eWn3azF7EjeUe8';

// Inicializar cliente Supabase
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Função para extrair login da URL
function getLoginFromURL() {
    const path = window.location.pathname;
    // Remove barra inicial e pega o primeiro segmento
    const login = path.replace(/^\//, '').split('/')[0];
    
    // Se não há login na URL, retorna null
    if (!login || login === '' || login === 'index.html') {
        return null;
    }
    
    return login;
}

// Função para buscar dados do paciente
async function buscarDadosPaciente(login) {
    if (!login) {
        throw new Error('Login não fornecido');
    }

    try {
        console.log('Buscando dados para login:', login);

        // Buscar dados na tabela d_usuario
        const { data: usuarioData, error: usuarioError } = await supabaseClient
            .from('d_usuario')
            .select('*')
            .eq('login', login)
            .single();

        if (usuarioError) {
            console.error('Erro ao buscar em d_usuario:', usuarioError);
            throw usuarioError;
        }

        // Buscar dados na tabela anamnese
        const { data: anamneseData, error: anamneseError } = await supabaseClient
            .from('anamnese')
            .select('*')
            .eq('login', login)
            .single();

        if (anamneseError && anamneseError.code !== 'PGRST116') {
            console.error('Erro ao buscar em anamnese:', anamneseError);
            throw anamneseError;
        }

        // Combinar dados das duas tabelas
        const dadosCombinados = {
            ...usuarioData,
            ...anamneseData
        };

        console.log('Dados combinados:', dadosCombinados);
        return dadosCombinados;

    } catch (error) {
        console.error('Erro ao buscar dados do paciente:', error);
        throw error;
    }
}

// Função para preencher a ficha
function preencherFicha(dadosPaciente) {
    if (!dadosPaciente) return;

    const mapeamentoCampos = {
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
        
        // Dados clínicos
        'sangue': dadosPaciente.sangue || 'Não informado',
        'transfusao': formatarBooleano(dadosPaciente.transfusao),
        'doacao_orgaos': formatarBooleano(dadosPaciente.doacao_orgaos),
        'alergias': dadosPaciente.alergias || 'Nenhuma',
        'doenca_pre': dadosPaciente.doenca_pre || 'Nenhuma',
        'medicacoes': dadosPaciente.medicacoes || 'Nenhuma',
        'cirurgia': dadosPaciente.cirurgia || 'Nenhuma',
        'hist_familiar': dadosPaciente.hist_familiar || 'Nenhum',
        'plano_saude': dadosPaciente.plano_saude || 'Não informado',
        'sus': dadosPaciente.sus || 'Não informado',
        'disp_implantado': dadosPaciente.disp_implantado || 'Nenhum',
        'obs_adicional': dadosPaciente.obs_adicional || 'Nenhuma',

        // Vacinas - USANDO OS NOMES EXATOS DAS COLUNAS DO BANCO
        'BCG': formatarBooleano(dadosPaciente.BCG),
        'Hepatite A': formatarBooleano(dadosPaciente['Hepatite A']),
        'Hepatite B': formatarBooleano(dadosPaciente['Hepatite B']),
        'Penta (DTP/Hib/Hep. B)': formatarBooleano(dadosPaciente['Penta (DTP/Hib/Hep. B)']),
        'Pneumocócica 10-valente': formatarBooleano(dadosPaciente['Pneumocócica 10-valente']),
        'Vacina Inativada Poliomielite (VIP)': formatarBooleano(dadosPaciente['Vacina Inativada Poliomielite (VIP)']),
        'Vacina Oral Poliomielite (VOP)': formatarBooleano(dadosPaciente['Vacina Oral Poliomielite (VOP)']),
        'Vacina Rotavírus Humano (VRH)': formatarBooleano(dadosPaciente['Vacina Rotavírus Humano (VRH)']),
        'Meningocócica C (conjugada)': formatarBooleano(dadosPaciente['Meningocócica C (conjugada)']),
        'Menigocócica ACWY': formatarBooleano(dadosPaciente['Menigocócica ACWY']),
        'Febre amarela': formatarBooleano(dadosPaciente['Febre amarela']),
        'Tríplice viral': formatarBooleano(dadosPaciente['Tríplice viral']),
        'DTP (tríplice bacteriana)': formatarBooleano(dadosPaciente['DTP (tríplice bacteriana)']),
        'Varicela': formatarBooleano(dadosPaciente['Varicela']),
        'SCR (Sarampo, Caxumba e Rubéola)': formatarBooleano(dadosPaciente['SCR (Sarampo, Caxumba e Rubéola)']),
        'HPV quadrivalente': formatarBooleano(dadosPaciente['HPV quadrivalente']),
        'dT (dupla adulto)': formatarBooleano(dadosPaciente['dT (dupla adulto)']),
        'dTpa (DTP adulto)': formatarBooleano(dadosPaciente['dTpa (DTP adulto)']),
        'SARS-COV-19': formatarBooleano(dadosPaciente['SARS-COV-19']),
        'doses_cov': dadosPaciente['doses_cov'] || 'Não informado',
        'fabricante_cov': dadosPaciente['fabricante_cov'] || 'Não informado',
        'data_h1n1': dadosPaciente['data_h1n1'] || 'Não informado',
        'H1N1 (Gripe)': formatarBooleano(dadosPaciente['H1N1 (Gripe)']),
        'vac_outras': formatarBooleano(dadosPaciente['vac_outras']) || 'Nenhuma'
    };

    // Preencher campos no HTML
    Object.keys(mapeamentoCampos).forEach(campo => {
        const elemento = document.getElementById(campo);
        if (elemento) {
            elemento.textContent = mapeamentoCampos[campo];
        } else {
            console.warn('Elemento não encontrado:', campo);
        }
    });
}

// Funções auxiliares
function formatarBooleano(valor) {
    if (
        valor === true || valor === 'true' || valor === 'TRUE' || valor === 'Sim' || valor === 'sim' || valor === 1 || valor === '1' || valor === 'yes' || valor === 'YES'
    ) return 'Sim';
    if (
        valor === false || valor === 'false' || valor === 'FALSE' || valor === 'Não' || valor === 'não' || valor === 0 || valor === '0' || valor === 'no' || valor === 'NO'
    ) return 'Não';
    return 'Não informado';
}

function formatarData(data) {
    if (!data) return 'Não informado';
    
    try {
        // Tenta converter para formato brasileiro
        const dataObj = new Date(data);
        return dataObj.toLocaleDateString('pt-BR');
    } catch {
        return data; // Retorna original se não conseguir converter
    }
}

// Funções de UI (mantenha as que você já tem)
function mostrarLoading() {
    // SUA IMPLEMENTAÇÃO ATUAL
    console.log('Mostrando loading...');
}

function esconderLoading() {
    // SUA IMPLEMENTAÇÃO ATUAL
    console.log('Escondendo loading...');
}

function mostrarErro(mensagem) {
    // SUA IMPLEMENTAÇÃO ATUAL
    console.error('Erro:', mensagem);
    alert('Erro: ' + mensagem);
}

function mostrarSucesso(mensagem) {
    // SUA IMPLEMENTAÇÃO ATUAL
    console.log('Sucesso:', mensagem);
}

// Função principal
async function inicializarSistema() {
    try {
        mostrarLoading();
        
        // Obter login da URL
        let login = getLoginFromURL();
        
        if (!login) {
            mostrarErro('Nenhum login encontrado na URL. Acesse via: https://seusite.netlify.app/logindousuario');
            esconderLoading();
            return;
        }
        
        console.log('Buscando dados para:', login);
        
        // Buscar dados do paciente
        const dadosPaciente = await buscarDadosPaciente(login);
        
        if (!dadosPaciente) {
            throw new Error(`Paciente "${login}" não encontrado`);
        }
        
        // Preencher ficha
        preencherFicha(dadosPaciente);
        
        esconderLoading();
        mostrarSucesso(`Dados carregados para: ${dadosPaciente.nome || login}`);
        
    } catch (error) {
        esconderLoading();
        console.error('Erro:', error);
        
        if (error.message.includes('PGRST116')) {
            mostrarErro('Usuário não encontrado no sistema');
        } else {
            mostrarErro(error.message);
        }
    }
}

// Inicializar quando a página carregar
document.addEventListener('DOMContentLoaded', inicializarSistema);