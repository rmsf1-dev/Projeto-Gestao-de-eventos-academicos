
const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const {
    Inscricao,
    Participante,
    Atividade
} = require('../../associacoes');

// Evita que os dados sejam interpretados como HTML
function escaparHTML(texto) {
    return String(texto ?? '').replace(/[&<>"']/g, caractere => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[caractere]);
}

async function gerarDeclaracao(req, res) {
    let browser;

    try {
        // Busca a inscrição no banco de dados
        const inscricao = await Inscricao.findByPk(req.params.id, {
            include: [
                Participante,
                Atividade
            ]
        });

        // Verifica se a inscrição existe
        if (!inscricao) {
            return res.status(404).json({
                erro: 'Inscrição não encontrada'
            });
        }

        // Obtém os dados relacionados
        const participante = inscricao.Participante;
        const atividade = inscricao.Atividade;

        // Lê o arquivo HTML
        let html = fs.readFileSync(
            path.join(__dirname, '../views/declaracao.html'),
            'utf8'
        );

        // Carrega a imagem do IFAL
        const caminhoLogo = path.join(
            __dirname,
            '../views/imagens/IFAL_Macei_vertical.png'
        );

        const logo = fs.readFileSync(caminhoLogo);

        // Converte a imagem para Base64
        const logoBase64 = logo.toString('base64');

        const logoURL = `data:image/png;base64,${logoBase64}`;

        // Substitui os campos do HTML
        html = html
            .replace('{{logo}}', logoURL)
            .replace('{{nome}}', escaparHTML(participante.nome))
            .replace('{{cpf}}', escaparHTML(participante.cpf))
            .replace('{{atividade}}', escaparHTML(atividade.nome))
            .replace('{{data}}', escaparHTML(atividade.data))
            .replace('{{horario}}', escaparHTML(atividade.horario))
            .replace('{{sala}}', escaparHTML(atividade.sala))
            .replace(
                '{{emissao}}',
                new Date().toLocaleDateString('pt-BR')
            );

        // Abre o navegador
        browser = await puppeteer.launch({
            headless: true
        });

        const page = await browser.newPage();

        // Carrega o HTML
        await page.setContent(html, {
            waitUntil: 'load'
        });

        // Gera o PDF
        const pdf = await page.pdf({
            format: 'A4',
            printBackground: true,
            margin: {
                top: '20mm',
                bottom: '20mm',
                left: '15mm',
                right: '15mm'
            }
        });

        // Configura a resposta
        res.setHeader('Content-Type', 'application/pdf');


res.setHeader(
    'Content-Disposition',
    'attachment; filename="declaracao.pdf"'
);

        // Envia o PDF
        res.send(Buffer.from(pdf));

    } catch (error) {
        console.error('Erro ao gerar declaração:', error);

        res.status(500).json({
            erro: 'Erro ao gerar declaração'
        });

    } finally {
        // Fecha o navegador
        if (browser) {
            await browser.close();
        }
    }
}

module.exports = { gerarDeclaracao };
