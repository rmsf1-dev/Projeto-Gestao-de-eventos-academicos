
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

        
        const participante = await Participante.findByPk(req.params.id)

        if(!participante){
            return res.status(404).json({
                erro: 'Participante não encontrado'
            })
        }
        
        const inscricoes = await Inscricao.findAll({
            where: {
                ParticipanteId: req.params.id,
                presente: true
            },
            include: [Atividade]
        });

        
        if (inscricoes.length === 0) {
            return res.status(404).json({
                erro: 'Nenhuma atividade frequentada encontrada'
            });
        }

        const cargaHorariaTotal = inscricoes.reduce((total, inscricao) => {
            return total + Number(inscricao.Atividade.carga_hr)
        }, 0)

        const listaAtividades = inscricoes.map(inscricao => {
            const atividade = inscricao.Atividade

            return `
                <tr>
                    <td>${escaparHTML(atividade.nome)}</td>
                    <td>${escaparHTML(atividade.data)}</td>
                    <td>${escaparHTML(atividade.horario)}</td>
                    <td>${escaparHTML(atividade.sala)}</td>
                    <td>${escaparHTML(atividade.carga_hr)}</td>
                </tr>
                `;
        }).join('');

       

        
        let html = fs.readFileSync(
            path.join(__dirname, '../views/declaracao.html'),
            'utf8'
        );

        
        const caminhoLogo = path.join(
            __dirname,
            '../views/imagens/IFAL_Macei_vertical.png'
        );

        const logo = fs.readFileSync(caminhoLogo);

        
        const logoBase64 = logo.toString('base64');

        const logoURL = `data:image/png;base64,${logoBase64}`;

        
        html = html
            .replace('{{logo}}', logoURL)
            .replace('{{nome}}', escaparHTML(participante.nome))
            .replace('{{cpf}}', escaparHTML(participante.cpf))
            .replace(
                '{{emissao}}',
                new Date().toLocaleDateString('pt-BR')
            )
            .replace('{{atividades}}', listaAtividades)
            .replace('{{cargaHorariaTotal}}', String(cargaHorariaTotal))

        
        browser = await puppeteer.launch({
            headless: true
        });

        const page = await browser.newPage();

        
        await page.setContent(html, {
            waitUntil: 'load'
        });

        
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

        
        res.setHeader('Content-Type', 'application/pdf');


res.setHeader(
    'Content-Disposition',
    'attachment; filename="declaracao.pdf"'
);

        
        res.send(Buffer.from(pdf));

    } catch (error) {
        console.error('Erro ao gerar declaração:', error);

        res.status(500).json({
            erro: 'Erro ao gerar declaração'
        });

    } finally {
        
        if (browser) {
            await browser.close();
        }
    }
}

module.exports = { gerarDeclaracao };
