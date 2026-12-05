// ============================================================
// 1. ESTADO GLOBAL E SONS (Lidos de DADOS)
// ============================================================
const JOGO_CONFIG = {
    nomeDoJogo: DADOS.animacaoCapa ? DADOS.animacaoCapa.titulo : "Desenho Criativo",
    caminhoSons: DADOS.sons ? DADOS.sons.caminho : "",
    caminhoIconsMenu: "../../icons/"
};

let corAtual = "#000000";
let ferramentaAtual = "lapis";
let tamanhoPincel = 10;
let isDrawing = false;
let ctx = null;
let canvas = null;
let historicoCanvas = [];

const somAcerto = new Audio(DADOS.sons && DADOS.sons.certo ? DADOS.sons.certo : "");
const somClique = new Audio(DADOS.sons && DADOS.sons.clique ? DADOS.sons.clique : "");
const somInstrucao = new Audio(DADOS.sons && DADOS.sons.instrucao ? DADOS.sons.instrucao : "f1_jogo01pre.mp3");


// ============================================================
// 2. CONFIGURAÇÃO VISUAL RESPONSIVA (TODOS OS DISPOSITIVOS)
// ============================================================
const style = document.createElement('style');
style.innerHTML = `
    .desenho-container {
        display: flex;
        flex-direction: row;
        align-items: stretch;
        justify-content: space-between;
        width: 100%;
        height: 100%;
        flex: 1;
        min-height: 0;
        min-width: 0;
        gap: clamp(8px, 1.4vw, 18px);
        animation: cardPop 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
    }
    @keyframes cardPop { 0% { transform: scale(0.94); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }

    .canvas-wrapper {
        background: white;
        border: 3px solid #E2D3AB;
        border-radius: clamp(12px, 1.8vmin, 18px);
        box-shadow: 0 4px 15px rgba(0,0,0,0.06);
        overflow: hidden;
        touch-action: none;
        flex: 1;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 0;
        min-width: 0;
    }
    canvas { display: block; width: 100%; height: 100%; }

    /* PAINEL LATERAL ADAPTÁVEL (DESKTOP E TABLET HORIZONTAL) */
    .painel-estojo {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        gap: clamp(8px, 1.2vh, 14px);
        width: clamp(190px, 21vw, 270px);
        height: 100%;
        background: rgba(255,255,255,0.96);
        padding: clamp(8px, 1.3vmin, 16px);
        border-radius: clamp(12px, 1.8vmin, 18px);
        border: 2px solid #E2D3AB;
        flex-shrink: 0;
        box-shadow: 0 4px 15px rgba(0,0,0,0.04);
        overflow-y: auto;
    }

    .painel-cores-box {
        width: 100%;
        background: #FFFDF7;
        border: 2px solid #E2D3AB;
        border-radius: 14px;
        padding: clamp(8px, 1.2vmin, 14px) clamp(6px, 1vmin, 10px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: clamp(6px, 1vmin, 10px);
        flex: 1;
        min-height: 0;
    }

    .titulo-cores {
        font-size: clamp(0.72rem, 1.1vw, 0.9rem);
        font-weight: 900;
        color: #C2890B;
        letter-spacing: 1px;
        text-transform: uppercase;
        margin: 0;
    }

    .grid-cores {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: clamp(6px, 1vmin, 12px);
        width: 100%;
        justify-items: center;
        align-items: center;
    }

    .lapis-btn {
        width: clamp(30px, 3.3vw, 46px);
        height: clamp(30px, 3.3vw, 46px);
        border-radius: 50%;
        border: 3px solid white;
        cursor: pointer;
        box-shadow: 0 2px 6px rgba(0,0,0,0.14);
        transition: transform 0.18s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.18s ease;
    }
    .lapis-btn:hover { transform: translateY(-2px) scale(1.08); }
    .lapis-btn:active, .lapis-btn.ativo {
        transform: scale(1.16);
        border-color: #262638;
        box-shadow: 0 4px 12px rgba(0,0,0,0.28);
    }

    .linha-ferramentas {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        align-items: center;
        justify-items: center;
        gap: clamp(5px, 0.8vw, 10px);
        width: 100%;
        flex-shrink: 0;
    }

    .dropdown-container {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
    }

    .lapis-dropdown-btn,
    .btn-ferramenta-img {
        background: white;
        border: 2px solid #ECA607;
        width: clamp(38px, 3.6vw, 52px);
        height: clamp(38px, 3.6vw, 52px);
        border-radius: 12px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 3px 8px rgba(0,0,0,0.08);
        transition: transform 0.18s ease, background 0.18s ease;
        padding: 5px;
    }
    .lapis-dropdown-btn:hover,
    .btn-ferramenta-img:hover { transform: scale(1.06); }
    .lapis-dropdown-btn:active,
    .btn-ferramenta-img:active { transform: scale(0.93); }

    .lapis-dropdown-btn.ativo {
        background: #FFF9E6;
        border-color: #262638;
        box-shadow: 0 4px 12px rgba(236,166,7,0.4);
    }
    .btn-ferramenta-img.ativo {
        background: #ECA607;
        border-color: #262638;
        transform: scale(1.06);
    }
    .lapis-dropdown-btn img,
    .btn-ferramenta-img img {
        width: 82%;
        height: 82%;
        object-fit: contain;
        pointer-events: none;
    }

    .dropdown-content {
        display: none;
        position: absolute;
        bottom: calc(100% + 8px);
        left: 0;
        background: white;
        min-width: 135px;
        box-shadow: 0 8px 22px rgba(0,0,0,0.18);
        border-radius: 14px;
        border: 2px solid #E2D3AB;
        z-index: 500;
        padding: 8px;
        flex-direction: column;
        gap: 6px;
        animation: popUpDropdown 0.18s ease forwards;
    }
    .dropdown-content.mostrar { display: flex; }
    @keyframes popUpDropdown {
        from { opacity: 0; transform: translateY(8px) scale(0.95); }
        to { opacity: 1; transform: translateY(0) scale(1); }
    }

    .opcao-traco {
        background: #FFFDF0;
        border: 1.5px solid #ECA607;
        border-radius: 10px;
        padding: 7px 10px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        cursor: pointer;
        font-weight: 800;
        font-size: 0.8rem;
        color: #C2890B;
    }
    .opcao-traco:hover { background: #FFF3CC; }
    .linha-amostra { display: block; background: #C2890B; border-radius: 4px; width: 46px; }

    .btn-ferramenta-texto {
        background: #ECA607;
        color: white;
        border: 2.5px solid #F4D06F;
        padding: clamp(10px, 1.4vh, 15px) 14px;
        border-radius: 16px;
        font-weight: 900;
        font-size: clamp(0.88rem, 1.2vw, 1.1rem);
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(236,166,7,0.35);
        transition: transform 0.18s ease, background 0.18s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        width: 100%;
        text-transform: uppercase;
        flex-shrink: 0;
    }
    .btn-ferramenta-texto:hover { transform: translateY(-2px); background: #d99605; }
    .btn-ferramenta-texto:active { transform: scale(0.96); }

    /* BOTÕES DA BARRA DE TOPO */
    .btn-capa-som {
        width: clamp(38px, 5vmin, 48px);
        height: clamp(38px, 5vmin, 48px);
        background: rgba(255,255,255,0.92);
        border: 2px solid #FFFFFF;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: transform 0.18s ease;
        box-shadow: 0 3px 10px rgba(0,0,0,0.12);
        flex-shrink: 0;
    }
    .btn-capa-som:hover { transform: scale(1.08); }
    .btn-capa-som:active { transform: scale(0.92); }
    .btn-capa-som img { width: 52%; height: 52%; object-fit: contain; }

    .topo-acoes-direita {
        display: flex;
        align-items: center;
        gap: clamp(6px, 1vw, 12px);
    }

    .btn-menu-topo {
        height: clamp(38px, 5vmin, 48px);
        background: white;
        color: #C2890B;
        border: 2px solid #E2D3AB;
        padding: 0 clamp(12px, 1.8vw, 20px);
        border-radius: 24px;
        font-weight: 900;
        font-size: clamp(0.8rem, 1.1vw, 0.98rem);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        box-shadow: 0 3px 8px rgba(0,0,0,0.08);
        transition: transform 0.18s ease, background 0.18s ease;
    }
    .btn-menu-topo:hover { transform: scale(1.04); background: #FFF9E6; }
    .btn-menu-topo:active { transform: scale(0.95); }

    /* ECRÃ DE VITÓRIA / CONCLUSÃO */
    #round-feedback {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        height: 100dvh;
        background: rgba(255, 255, 255, 0.97);
        backdrop-filter: blur(8px);
        z-index: 1500;
        display: none;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        padding: clamp(14px, 2vmin, 24px);
        animation: fadeInFeedback 0.25s ease forwards;
    }
    @keyframes fadeInFeedback { from { opacity: 0; } to { opacity: 1; } }

    .feedback-bottom-bar {
        width: 100%;
        height: clamp(10px, 1.4vh, 14px);
        background: #ECA607;
        border-radius: 7px;
        flex-shrink: 0;
    }

    .vitoria-card {
        background: transparent;
        padding: 10px 16px;
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: clamp(10px, 1.8vh, 16px);
        width: 100%;
        max-width: 520px;
        margin: auto 0;
    }
    .vitoria-card img {
        width: clamp(120px, 24vmin, 190px);
        height: clamp(120px, 24vmin, 190px);
        object-fit: contain;
        filter: drop-shadow(0 6px 12px rgba(0,0,0,0.15));
    }
    .vitoria-card h1 {
        color: #C2890B;
        font-size: clamp(1.25rem, 3.2vw, 1.8rem);
        font-weight: 900;
        margin: 0;
        text-transform: uppercase;
    }
    .vitoria-card p {
        color: #555;
        font-weight: 800;
        margin: 0;
        font-size: clamp(0.85rem, 1.8vw, 1.05rem);
    }

    .vitoria-botoes {
        display: flex;
        justify-content: center;
        gap: 12px;
        margin-top: 6px;
        width: 100%;
        max-width: 440px;
        flex-wrap: wrap;
    }

    .btn-final-roxo,
    .btn-final-branco {
        padding: clamp(12px, 1.6vh, 16px) 20px;
        border-radius: 25px;
        font-weight: 900;
        font-size: clamp(0.9rem, 1.5vw, 1.05rem);
        cursor: pointer;
        flex: 1 1 160px;
        text-align: center;
        transition: transform 0.18s ease;
    }
    .btn-final-roxo {
        background: #ECA607;
        color: white;
        border: none;
        box-shadow: 0 6px 18px rgba(236,166,7,0.35);
    }
    .btn-final-branco {
        background: white;
        color: #C2890B;
        border: 2px solid #ECA607;
        box-shadow: 0 6px 15px rgba(0,0,0,0.08);
    }
    .btn-final-roxo:hover,
    .btn-final-branco:hover { transform: translateY(-2px) scale(1.02); }

    /* ============================================================
       RESPONSIVIDADE: TELEMÓVEIS E TABLETS EM MODO VERTICAL (PORTRAIT)
       ============================================================ */
    @media (max-width: 820px) and (orientation: portrait), (max-width: 640px) {
        .desenho-container {
            flex-direction: column;
            gap: 8px;
        }
        .canvas-wrapper {
            flex: 1;
            min-height: 45vh;
        }
        .painel-estojo {
            width: 100%;
            max-width: 100%;
            height: auto;
            flex-direction: column;
            padding: 8px 10px;
            gap: 8px;
            overflow: visible;
        }
        .painel-cores-box {
            padding: 6px 8px;
            gap: 6px;
        }
        .titulo-cores {
            display: none;
        }
        .grid-cores {
            grid-template-columns: repeat(6, 1fr);
            gap: 6px;
        }
        .lapis-btn {
            width: clamp(28px, 7.5vw, 38px);
            height: clamp(28px, 7.5vw, 38px);
        }
        .painel-rodape-acoes {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            width: 100%;
        }
        .linha-ferramentas {
            flex: 1;
            gap: 6px;
        }
        .lapis-dropdown-btn,
        .btn-ferramenta-img {
            width: 40px;
            height: 40px;
        }
        .btn-ferramenta-texto {
            width: auto;
            padding: 10px 16px;
            font-size: 0.85rem;
            white-space: nowrap;
        }
    }

    /* ============================================================
       RESPONSIVIDADE: TELEMÓVEIS EM MODO HORIZONTAL (LANDSCAPE BAIXO)
       ============================================================ */
    @media (max-height: 500px) and (orientation: landscape) {
        .painel-estojo {
            width: 210px;
            padding: 6px 8px;
            gap: 6px;
        }
        .titulo-cores { display: none; }
        .painel-cores-box { padding: 6px; }
        .grid-cores {
            grid-template-columns: repeat(4, 1fr);
            gap: 5px;
        }
        .lapis-btn {
            width: 26px;
            height: 26px;
            border-width: 2px;
        }
        .lapis-dropdown-btn,
        .btn-ferramenta-img {
            width: 34px;
            height: 34px;
        }
        .btn-ferramenta-texto {
            padding: 7px 10px;
            font-size: 0.8rem;
        }
    }
`;
document.head.appendChild(style);


// ============================================================
// 3. SOM E MENU DE NAVEGAÇÃO
// ============================================================
function tocarSomInstrucao() {
    if (somClique.src) somClique.play().catch(()=>{});
    somInstrucao.currentTime = 0;
    somInstrucao.play().catch(()=>{});
}

function alternarMenuAcordeao(e) {
    if (e) e.stopPropagation();
    if (somClique.src) somClique.play().catch(()=>{});
    const menu = document.getElementById('menu-acordeao');
    if (menu) {
        menu.classList.toggle('aberto');
    }
}

function voltarPaginaAnterior() {
    if (somClique.src) somClique.play().catch(()=>{});
    if (DADOS.pagina && DADOS.pagina.urlVoltar) {
        window.location.href = DADOS.pagina.urlVoltar;
    } else {
        window.history.back();
    }
}


// ============================================================
// 4. LÓGICA DO ESTOJO MÁGICO E CURSOR DINÂMICO
// ============================================================
function atualizarCursorPincel() {
    const canvasEl = document.getElementById('paintCanvas');
    if (!canvasEl) return;

    const imgPincel = new Image();
    imgPincel.src = DADOS.icons.pincel;

    imgPincel.onload = function() {
        const cTemp = document.createElement('canvas');
        cTemp.width = 32;
        cTemp.height = 32;
        const ctxTemp = cTemp.getContext('2d');

        ctxTemp.drawImage(imgPincel, 0, 0, 32, 32);

        if (ferramentaAtual === 'lapis' || ferramentaAtual === 'balde') {
            ctxTemp.globalCompositeOperation = 'source-in';
            ctxTemp.fillStyle = corAtual;
            ctxTemp.fillRect(0, 0, 32, 32);
        } else if (ferramentaAtual === 'borracha') {
            ctxTemp.globalCompositeOperation = 'source-in';
            ctxTemp.fillStyle = '#FFFFFF';
            ctxTemp.fillRect(0, 0, 32, 32);
        }

        const urlCursor = cTemp.toDataURL();
        canvasEl.style.cursor = `url(${urlCursor}) 2 29, crosshair`;
    };

    imgPincel.onerror = function() {
        canvasEl.style.cursor = 'crosshair';
    };
}

function iniciarJogoDesenho() {
    if (!document.getElementById('round-feedback')) {
        const feedback = document.createElement('div');
        feedback.id = 'round-feedback';
        document.body.appendChild(feedback);
    }

    const slotTopo = document.getElementById('slot-topo');
    const slotFundo = document.getElementById('slot-fundo');
    const area = document.getElementById('contentor-jogo');
    const feedbackEl = document.getElementById('round-feedback');
    if (feedbackEl) feedbackEl.style.display = 'none';

    if (slotTopo) {
        slotTopo.className = "barra-jogo-topo";
        slotTopo.innerHTML = `
            <button class="btn-capa-som" onclick="tocarSomInstrucao()" title="Ouvir instrução">
                <img src="${DADOS.icons.som}" alt="Som">
            </button>
            <div class="topo-acoes-direita">
                <button class="btn-menu-topo" onclick="limparTelaDesenho()" title="Limpar folha">
                    <i class="fas fa-rotate-left"></i> Limpar
                </button>
                <button class="btn-menu-topo" id="btnAbrirMenu" onclick="alternarMenuAcordeao(event)" title="Menu">
                    <i class="fas fa-bars"></i> Menu
                </button>
            </div>
        `;
    }

    if (area) {
        area.innerHTML = `
            <div class="desenho-container">
                <div class="canvas-wrapper" id="canvasWrapper">
                    <canvas id="paintCanvas"></canvas>
                </div>

                <div class="painel-estojo">
                    <div class="painel-cores-box">
                        <span class="titulo-cores">Cores</span>
                        <div class="grid-cores">
                            <div class="lapis-btn ativo" style="background:#000000;" onclick="mudarCor('#000000', this)" title="Preto"></div>
                            <div class="lapis-btn" style="background:#fbb1bd;" onclick="mudarCor('#fbb1bd', this)" title="Rosa Claro"></div>
                            <div class="lapis-btn" style="background:#f272a1;" onclick="mudarCor('#f272a1', this)" title="Rosa Chiclete"></div>
                            <div class="lapis-btn" style="background:#d91424;" onclick="mudarCor('#d91424', this)" title="Vermelho"></div>
                            <div class="lapis-btn" style="background:#f37022;" onclick="mudarCor('#f37022', this)" title="Laranja"></div>
                            <div class="lapis-btn" style="background:#ffeb00;" onclick="mudarCor('#ffeb00', this)" title="Amarelo Canário"></div>
                            <div class="lapis-btn" style="background:#23aa45;" onclick="mudarCor('#23aa45', this)" title="Verde"></div>
                            <div class="lapis-btn" style="background:#0a683e;" onclick="mudarCor('#0a683e', this)" title="Verde Escuro"></div>
                            <div class="lapis-btn" style="background:#009fe3;" onclick="mudarCor('#009fe3', this)" title="Azul Claro"></div>
                            <div class="lapis-btn" style="background:#1d3d88;" onclick="mudarCor('#1d3d88', this)" title="Azul Escuro"></div>
                            <div class="lapis-btn" style="background:#752358;" onclick="mudarCor('#752358', this)" title="Roxo"></div>
                            <div class="lapis-btn" style="background:#9c4820;" onclick="mudarCor('#9c4820', this)" title="Castanho"></div>
                        </div>
                    </div>

                    <div class="painel-rodape-acoes" style="width:100%; display:flex; flex-direction:column; gap:10px;">
                        <div class="linha-ferramentas">
                            <div class="dropdown-container">
                                <div class="lapis-dropdown-btn ativo" id="btnMenuGrossura" onclick="toggleDropdownGrossura(event)" title="Escolher Traço">
                                    <img src="../../icons/lapiscolorir.png" alt="Lápis Traço" style="filter: drop-shadow(0 0 0 ${corAtual});">
                                </div>
                                <div class="dropdown-content" id="dropdownGrossura">
                                    <div class="opcao-traco" onclick="selecionarTraco(4, this)">
                                        <span>Fino</span>
                                        <span class="linha-amostra" style="height: 3px;"></span>
                                    </div>
                                    <div class="opcao-traco" onclick="selecionarTraco(10, this)">
                                        <span>Médio</span>
                                        <span class="linha-amostra" style="height: 6px;"></span>
                                    </div>
                                    <div class="opcao-traco" onclick="selecionarTraco(18, this)">
                                        <span>Grosso</span>
                                        <span class="linha-amostra" style="height: 10px;"></span>
                                    </div>
                                </div>
                            </div>

                            <div class="btn-ferramenta-img" id="btnBorracha" onclick="ativarBorracha(this)" title="Borracha">
                                <img src="../../icons/borracha.png" alt="Borracha">
                            </div>
                            <div class="btn-ferramenta-img" id="btnBalde" onclick="ativarBalde(this)" title="Balde de Tinta">
                                <img src="../../icons/balde_tinta.png" alt="Balde de Tinta">
                            </div>
                            <div class="btn-ferramenta-img" id="btnAnular" onclick="anularUltimaAcao()" title="Anular">
                                <img src="../../icons/anular.png" alt="Anular">
                            </div>
                        </div>

                        <button class="btn-ferramenta-texto" onclick="concluirDesenho()">
                            <i class="fas fa-check"></i> Pronto!
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    if (slotFundo) {
        slotFundo.className = "barrita-fundo-cartao";
        slotFundo.innerHTML = "";
    }

    // Adapta layout do rodapé de ações no mobile portrait
    ajustarLayoutMobile();

    document.addEventListener("click", (event) => {
        if (!event.target.closest('.dropdown-container')) {
            const drop = document.getElementById('dropdownGrossura');
            if (drop) drop.classList.remove('mostrar');
        }
        const menu = document.getElementById('menu-acordeao');
        const btnMenu = document.getElementById('btnAbrirMenu');
        if (menu && menu.classList.contains('aberto') && !menu.contains(event.target) && (!btnMenu || !btnMenu.contains(event.target))) {
            menu.classList.remove('aberto');
        }
    });

    historicoCanvas = [];
    requestAnimationFrame(() => configurarCanvas(true));
}

function ajustarLayoutMobile() {
    const rodapeAcoes = document.querySelector('.painel-rodape-acoes');
    if (!rodapeAcoes) return;
    const isMobilePortrait = window.matchMedia("(max-width: 820px) and (orientation: portrait), (max-width: 640px)").matches;
    rodapeAcoes.style.flexDirection = isMobilePortrait ? "row" : "column";
}

function limparTelaDesenho() {
    if (somClique.src) somClique.play().catch(()=>{});
    if (!canvas || !ctx) return;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    salvarEstadoHistorico();
}

function toggleDropdownGrossura(e) {
    e.stopPropagation();
    if (somClique.src) somClique.play().catch(()=>{});
    const drop = document.getElementById('dropdownGrossura');
    if (drop) drop.classList.toggle('mostrar');
}

function selecionarTraco(tamanho) {
    if (somClique.src) somClique.play().catch(()=>{});
    tamanhoPincel = tamanho;
    if (ctx) ctx.lineWidth = tamanhoPincel;

    const drop = document.getElementById('dropdownGrossura');
    if (drop) drop.classList.remove('mostrar');

    ferramentaAtual = 'lapis';
    document.getElementById('btnBorracha').classList.remove('ativo');
    document.getElementById('btnBalde').classList.remove('ativo');
    document.getElementById('btnMenuGrossura').classList.add('ativo');
    atualizarCursorPincel();
}

function configurarCanvas(inicial = false) {
    canvas = document.getElementById('paintCanvas');
    const wrapper = document.getElementById('canvasWrapper');
    if (!canvas || !wrapper) return;

    const novaLargura = Math.max(1, wrapper.clientWidth);
    const novaAltura = Math.max(1, wrapper.clientHeight);

    const tempCanvas = document.createElement('canvas');
    const temConteudoAnterior = !inicial && ctx && canvas.width > 0 && canvas.height > 0;
    if (temConteudoAnterior) {
        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height;
        tempCanvas.getContext('2d').drawImage(canvas, 0, 0);
    }

    canvas.width = novaLargura;
    canvas.height = novaAltura;

    ctx = canvas.getContext('2d');
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (temConteudoAnterior) {
        ctx.drawImage(tempCanvas, 0, 0, tempCanvas.width, tempCanvas.height, 0, 0, canvas.width, canvas.height);
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = tamanhoPincel;
    ctx.strokeStyle = corAtual;

    if (inicial || historicoCanvas.length === 0) {
        salvarEstadoHistorico();
    }
    setTimeout(atualizarCursorPincel, 50);

    const getPos = (e) => {
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        return {
            x: Math.floor((clientX - rect.left) * scaleX),
            y: Math.floor((clientY - rect.top) * scaleY)
        };
    };

    const startDraw = (e) => {
        const pos = getPos(e);
        if (ferramentaAtual === 'balde') {
            preencherAreaComCor(pos.x, pos.y);
            e.preventDefault();
            return;
        }

        isDrawing = true;
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
        e.preventDefault();
    };

    const draw = (e) => {
        if (!isDrawing || ferramentaAtual === 'balde') return;
        const pos = getPos(e);

        if (ferramentaAtual === 'borracha') {
            ctx.strokeStyle = '#FFFFFF';
        } else {
            ctx.strokeStyle = corAtual;
        }

        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
        e.preventDefault();
    };

    const endDraw = () => {
        if (isDrawing) {
            isDrawing = false;
            salvarEstadoHistorico();
        }
    };

    canvas.onmousedown = startDraw;
    canvas.onmousemove = draw;
    canvas.onmouseup = endDraw;
    canvas.onmouseleave = endDraw;

    canvas.ontouchstart = startDraw;
    canvas.ontouchmove = draw;
    canvas.ontouchend = endDraw;
}

let resizeTimer = null;
window.addEventListener('resize', () => {
    ajustarLayoutMobile();
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        if (document.getElementById('paintCanvas')) {
            configurarCanvas(false);
        }
    }, 100);
});

function salvarEstadoHistorico() {
    if (!canvas || !ctx) return;
    if (historicoCanvas.length >= 12) {
        historicoCanvas.shift();
    }
    historicoCanvas.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
}

function anularUltimaAcao() {
    if (somClique.src) somClique.play().catch(()=>{});
    if (historicoCanvas.length > 1) {
        historicoCanvas.pop();
        const estadoAnterior = historicoCanvas[historicoCanvas.length - 1];
        ctx.putImageData(estadoAnterior, 0, 0);
    }
}

function mudarCor(novaCor, el) {
    if (somClique.src) somClique.play().catch(()=>{});
    corAtual = novaCor;
    ferramentaAtual = 'lapis';
    if (ctx) ctx.strokeStyle = corAtual;

    document.querySelectorAll('.lapis-btn').forEach(b => b.classList.remove('ativo'));
    document.getElementById('btnBorracha').classList.remove('ativo');
    document.getElementById('btnBalde').classList.remove('ativo');
    document.getElementById('btnMenuGrossura').classList.add('ativo');

    if (el) el.classList.add('ativo');

    const iconeLapis = document.querySelector('#btnMenuGrossura img');
    if (iconeLapis) {
        iconeLapis.style.filter = `drop-shadow(0 0 0 ${corAtual})`;
    }

    atualizarCursorPincel();
}

function ativarBorracha(el) {
    if (somClique.src) somClique.play().catch(()=>{});
    ferramentaAtual = 'borracha';
    document.querySelectorAll('.lapis-btn').forEach(b => b.classList.remove('ativo'));
    document.getElementById('btnBalde').classList.remove('ativo');
    document.getElementById('btnMenuGrossura').classList.remove('ativo');
    if (el) el.classList.add('ativo');
    atualizarCursorPincel();
}

function ativarBalde(el) {
    if (somClique.src) somClique.play().catch(()=>{});
    ferramentaAtual = 'balde';
    document.querySelectorAll('.lapis-btn').forEach(b => b.classList.remove('ativo'));
    document.getElementById('btnBorracha').classList.remove('ativo');
    document.getElementById('btnMenuGrossura').classList.remove('ativo');
    if (el) el.classList.add('ativo');
    atualizarCursorPincel();
}

function hexToRgba(hex) {
    let c = hex.replace('#', '');
    if (c.length === 3) {
        c = c.split('').map(x => x + x).join('');
    }
    const num = parseInt(c, 16);
    return [
        (num >> 16) & 255,
        (num >> 8) & 255,
        num & 255,
        255
    ];
}

function preencherAreaComCor(startX, startY) {
    if (!ctx || !canvas) return;
    if (somClique.src) somClique.play().catch(()=>{});

    const width = canvas.width;
    const height = canvas.height;
    if (startX < 0 || startX >= width || startY < 0 || startY >= height) return;

    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;

    const fillColor = hexToRgba(corAtual);
    const pos = (startY * width + startX) * 4;
    const targetColor = [data[pos], data[pos + 1], data[pos + 2], data[pos + 3]];

    if (
        targetColor[0] === fillColor[0] &&
        targetColor[1] === fillColor[1] &&
        targetColor[2] === fillColor[2] &&
        targetColor[3] === fillColor[3]
    ) {
        return;
    }

    function colorMatch(idx) {
        const diff = Math.abs(data[idx] - targetColor[0]) +
                     Math.abs(data[idx + 1] - targetColor[1]) +
                     Math.abs(data[idx + 2] - targetColor[2]) +
                     Math.abs(data[idx + 3] - targetColor[3]);
        return diff < 60;
    }

    const pixelStack = [[startX, startY]];

    while (pixelStack.length > 0) {
        const newPos = pixelStack.pop();
        const x = newPos[0];
        let y = newPos[1];

        let pixelPos = (y * width + x) * 4;

        while (y >= 0 && colorMatch(pixelPos)) {
            y--;
            pixelPos -= width * 4;
        }

        pixelPos += width * 4;
        y++;

        let reachLeft = false;
        let reachRight = false;

        while (y < height && colorMatch(pixelPos)) {
            data[pixelPos] = fillColor[0];
            data[pixelPos + 1] = fillColor[1];
            data[pixelPos + 2] = fillColor[2];
            data[pixelPos + 3] = fillColor[3];

            if (x > 0) {
                if (colorMatch(pixelPos - 4)) {
                    if (!reachLeft) {
                        pixelStack.push([x - 1, y]);
                        reachLeft = true;
                    }
                } else if (reachLeft) {
                    reachLeft = false;
                }
            }

            if (x < width - 1) {
                if (colorMatch(pixelPos + 4)) {
                    if (!reachRight) {
                        pixelStack.push([x + 1, y]);
                        reachRight = true;
                    }
                } else if (reachRight) {
                    reachRight = false;
                }
            }

            y++;
            pixelPos += width * 4;
        }
    }

    ctx.putImageData(imgData, 0, 0);
    salvarEstadoHistorico();
}

function concluirDesenho() {
    if (somAcerto.src) somAcerto.play().catch(()=>{});
    const overlay = document.getElementById('round-feedback');
    const iconeFeedback = DADOS.icons.feedbacks.feedback1;

    if (overlay) {
        overlay.style.display = 'flex';
        overlay.innerHTML = `
            <div style="width: 100%; display: flex; justify-content: center; align-items: center; flex: 1;">
                <div class="vitoria-card">
                    <img src="${iconeFeedback}" alt="Parabéns">
                    <h1>QUE OBRA DE ARTE MÁGICA!</h1>
                    <p>Fizeste um desenho maravilhoso!</p>
                    <div class="vitoria-botoes">
                        <button class="btn-final-roxo" onclick="iniciarJogoDesenho()">Desenhar Outro</button>
                        <button class="btn-final-branco" onclick="voltarPaginaAnterior()">Outro Jogo</button>
                    </div>
                </div>
            </div>
            <div class="feedback-bottom-bar"></div>`;
    }
}

// Inicia imediatamente o jogo em ecrã inteiro ao abrir a página
iniciarJogoDesenho();
