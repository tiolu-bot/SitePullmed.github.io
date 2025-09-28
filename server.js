const express = require('express');
const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = 3000;

// Configuração do Supabase
const SUPABASE_URL = 'https://cipvxysnscckqdwthyiq.supabase.co/';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNpcHZ4eXNuc2Nja3Fkd3RoeWlxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg1NTU0MDMsImV4cCI6MjA3NDEzMTQwM30.wE3Xe5xxB1iLSriSfBtUhwND0ggG7eWn3azF7EjeUe8';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Função para buscar dados do usuário no Supabase
async function buscarDadosUsuario(login) {
    try {
        const { data: usuarioData, error: usuarioError } = await supabase
            .from('d_usuario')
            .select('login, senha, link')
            .eq('login', login)
            .single();

        if (usuarioError) {
            throw usuarioError;
        }

        const { data: anamneseData, error: anamneseError } = await supabase
            .from('anamnese')
            .select('*')
            .eq('login', login)
            .single();

        if (anamneseError) {
            throw anamneseError;
        }

        return { ...usuarioData, ...anamneseData };
    } catch (error) {
        console.error('Erro ao buscar dados do usuário:', error);
        throw error;
    }
}

// Rota dinâmica para gerar o HTML do usuário
app.get('/usuario/:login', async (req, res) => {
    const login = req.params.login;

    try {
        // Buscar dados do usuário
        const dadosUsuario = await buscarDadosUsuario(login);

        // Ler o template HTML
        const templatePath = path.join(__dirname, 'template_usuario.html');
        let template = fs.readFileSync(templatePath, 'utf-8');

        // Substituir placeholders pelos dados do usuário
        Object.keys(dadosUsuario).forEach(key => {
            const placeholder = `{{${key}}}`;
            template = template.replace(new RegExp(placeholder, 'g'), dadosUsuario[key] || 'Não informado');
        });

        // Enviar o HTML gerado
        res.send(template);
    } catch (error) {
        res.status(500).send(`<h1>Erro ao gerar a página</h1><p>${error.message}</p>`);
    }
});

// Servir arquivos estáticos (ex.: imagens)
app.use(express.static(path.join(__dirname)));

// Iniciar o servidor
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});