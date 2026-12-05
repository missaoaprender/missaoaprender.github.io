// ============================================================
// 1. ESTADO GLOBAL E SONS (Lidos de DADOS)
// ============================================================
const JOGO_CONFIG = {
    nomeDoJogo: DADOS.animacaoCapa ? DADOS.animacaoCapa.titulo : "Desenho Criativo",
    instrucaoCapa: DADOS.animacaoCapa ? DADOS.animacaoCapa.instrucaoTexto : "Cria a tua obra de arte!",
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
// 2. CONFIGURAÇÃO VISUAL (CAPA ANIMADA + JOGO FULLSCREEN)
// ============================================================
const style = document.createElement('style');
style.innerHTML = `
    @keyframes cardPop {
        0% { transform: scale(0.94); opacity: 0; }
        100% { transform: scale(1); opacity: 1; }
    }

    /* BOTÕES DA BARRA SUPERIOR */
    .btn-capa-som {
        width: clamp(36px, 4.6vmin, 46px);
        height: clamp(36px, 4.6vmin, 46px);
        background: rgba(255,255,255,0.95);
        border: 2px solid #FFFFFF;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: transform 0.18s ease;
        box-shadow: 0 3px 8px rgba(0,0,0,0.14);
        flex-shrink: 0;
    }
    .btn-capa-som:hover { transform: scale(1.08); }
    .btn-capa-som:active { transform: scale(0.92); }
    .btn-capa-som img { width: 52%; height: 52%; object-fit: contain; }

    .topo-acoes-direita {
        display: flex;
        align-items: center;
        gap: clamp(6px, 0.9vw, 10px);
    }

    .btn-menu-topo {
        height: clamp(34px, 4.4vmin, 42px);
        background: #FFFFFF;
        color: #262638;
        border: 2px solid rgba(255,255,255,0.9);
        padding: 0 clamp(10px, 1.4vw, 16px);
        border-radius: 20px;
        font-weight: 800;
        font-size: clamp(0.75rem, 1vw, 0.9rem);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        box-shadow: 0 2px 6px rgba(0,0,0,0.12);
        transition: transform 0.16s ease, background 0.16s ease;
        white-space: nowrap;
    }
    .btn-menu-topo:hover { transform: scale(1.04); background: #FFF9E6; }
    .btn-menu-topo:active { transform: scale(0.95); }

    .btn-fechar-topo {
        width: clamp(34px, 4.4vmin, 42px);
        height: clamp(34px, 4.4vmin, 42px);
        background: #FFFFFF;
        color: #262638;
        border: 2px solid rgba(255,255,255,0.9);
        border-radius: 50%;
        font-weight: 900;
        font-size: clamp(0.85rem, 1.1vw, 1rem);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 6px rgba(0,0,0,0.12);
        transition: transform 0.16s ease, background 0.16s ease;
        flex-shrink: 0;
    }
    .btn-fechar-topo:hover { transform: scale(1.06); background: #FFF2F2; color: #D91424; }
    .btn-fechar-topo:active { transform: scale(0.94); }

    /* ============================================================
       CAPA COM ANIMAÇÃO DE COMO SE JOGA
       ============================================================ */
    .capa-jogo-container {
        width: 100%;
        height: 100%;
        flex: 1;
        min-height: 0;
        background: #FFFFFF;
        border: 3px solid #E2D3AB;
        border-radius: clamp(12px, 1.8vmin, 18px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        padding: clamp(12px, 2.2vmin, 28px) clamp(14px, 3vw, 36px);
        gap: clamp(8px, 1.5vh, 18px);
        animation: cardPop 0.3s ease forwards;
    }

    .capa-cabecalho {
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        flex-shrink: 0;
    }

    .capa-titulo {
        margin: 0;
        font-size: clamp(1.45rem, 3.8vw, 2.8rem);
        font-weight: 900;
        letter-spacing: -0.5px;
        line-height: 1.05;
        text-transform: uppercase;
        color: #FFD447;
        -webkit-text-stroke: 2px #B37D00;
        paint-order: stroke fill;
        text-shadow: 0 4px 0 #B37D00, 0 6px 12px rgba(0,0,0,0.12);
    }

    .capa-subtitulo {
        margin: 0;
        font-size: clamp(0.85rem, 1.5vw, 1.15rem);
        font-weight: 800;
        color: #3E3E59;
    }

    .palco-como-jogar {
        flex: 1;
        width: 100%;
        max-width: 780px;
        min-height: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: clamp(8px, 1.4vh, 14px);
    }

    .animacao-tutorial-box {
        position: relative;
        width: clamp(175px, 34vmin, 290px);
        height: clamp(175px, 34vmin, 290px);
        background: #FFFDF7;
        border: 3px solid #E2D3AB;
        border-radius: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 8px 22px rgba(236,166,7,0.16);
        overflow: hidden;
    }

    .casa-tutorial-svg {
        width: 76%;
        height: 76%;
        z-index: 2;
    }

    .traco-casa-animado {
        stroke: #262638;
        stroke-width: 3.2;
        fill: none;
        stroke-linecap: round;
        stroke-linejoin: round;
        stroke-dasharray: 460;
        stroke-dashoffset: 460;
        animation: animarTracoCasa 6s infinite ease-in-out;
    }

    .cores-casa-animada {
        opacity: 0;
        animation: animarPreenchimentoCasa 6s infinite ease-in-out;
    }

    .pincel-tutorial {
        position: absolute;
        width: clamp(34px, 7vmin, 54px);
        height: clamp(34px, 7vmin, 54px);
        object-fit: contain;
        z-index: 10;
        pointer-events: none;
        filter: drop-shadow(2px 4px 6px rgba(0,0,0,0.25));
        animation: animarPincelTutorial 6s infinite ease-in-out;
    }

    .legenda-passos {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: clamp(6px, 1.2vw, 12px);
        flex-wrap: wrap;
        font-size: clamp(0.75rem, 1.2vw, 0.92rem);
        font-weight: 800;
        color: #7A5800;
    }

    .passo-badge {
        background: #FFF7DC;
        border: 1.5px solid #E2D3AB;
        padding: 4px 10px;
        border-radius: 999px;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        animation: destacarPasso 6s infinite ease-in-out;
    }
    .passo-badge:nth-child(2) { animation-delay: 2s; }
    .passo-badge:nth-child(3) { animation-delay: 4s; }

    @keyframes destacarPasso {
        0%, 28% { background: #ECA607; color: #FFFFFF; border-color: #B37D00; transform: scale(1.04); }
        33%, 100% { background: #FFF7DC; color: #7A5800; border-color: #E2D3AB; transform: scale(1); }
    }

    @keyframes animarTracoCasa {
        0% { stroke-dashoffset: 460; }
        55% { stroke-dashoffset: 0; }
        100% { stroke-dashoffset: 0; }
    }

    @keyframes animarPreenchimentoCasa {
        0%, 55% { opacity: 0; }
        75%, 95% { opacity: 1; }
        100% { opacity: 0; }
    }

    @keyframes animarPincelTutorial {
        0%   { top: 68%; left: 16%; transform: rotate(-18deg); }
        18%  { top: 18%; left: 48%; transform: rotate(8deg); }
        36%  { top: 68%; left: 74%; transform: rotate(22deg); }
        55%  { top: 76%; left: 45%; transform: rotate(-6deg); }
        75%  { top: 44%; left: 42%; transform: scale(1.12); }
        100% { top: 68%; left: 16%; transform: rotate(-18deg); }
    }

    .capa-barra-inferior {
        width: 100%;
        background: #ECA607;
        border-radius: clamp(12px, 1.8vmin, 18px);
        padding: clamp(7px, 1.1vmin, 12px) clamp(12px, 2vw, 22px);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        box-shadow: inset 0 2px 4px rgba(0,0,0,0.14);
        flex-shrink: 0;
    }

    .btn-comecar-capa {
        margin: 0 auto;
        background: #FFFFFF;
        color: #219653;
        border: 3px solid #27AE60;
        padding: clamp(8px, 1.3vmin, 14px) clamp(26px, 5vw, 54px);
        border-radius: 999px;
        font-weight: 900;
        font-size: clamp(0.95rem, 1.6vw, 1.25rem);
        letter-spacing: 0.5px;
        text-transform: uppercase;
        cursor: pointer;
        box-shadow: 0 4px 0 #1E8449, 0 6px 14px rgba(0,0,0,0.14);
        transition: transform 0.16s ease, background 0.16s ease;
    }
    .btn-comecar-capa:hover { transform: translateY(-2px) scale(1.03); background: #F4FFF8; }
    .btn-comecar-capa:active { transform: translateY(2px); box-shadow: 0 2px 0 #1E8449; }

    .espacador-simetrico {
        width: clamp(36px, 4.6vmin, 46px);
        height: clamp(36px, 4.6vmin, 46px);
        flex-shrink: 0;
    }

    /* ============================================================
       ÁREA DO JOGO - COMPUTADOR & TABLET HORIZONTAL
       ============================================================ */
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
        gap: clamp(8px, 1.3vw, 16px);
        animation: cardPop 0.25s ease forwards;
    }

    .canvas-wrapper {
        background: #FFFFFF;
        border: 3px solid #E2D3AB;
        border-radius: clamp(12px, 1.8vmin, 18px);
        box-shadow: 0 4px 14px rgba(0,0,0,0.06);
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

    .painel-estojo {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        gap: clamp(8px, 1.2vh, 14px);
        width: clamp(190px, 21vw, 265px);
        height: 100%;
        background: #FFFFFF;
        padding: clamp(8px, 1.3vmin, 14px);
        border-radius: clamp(12px, 1.8vmin, 18px);
        border: 2.5px solid #E2D3AB;
        flex-shrink: 0;
        box-shadow: 0 4px 14px rgba(0,0,0,0.05);
    }

    .painel-cores-box {
        width: 100%;
        background: #FFFDF7;
        border: 2px solid #E2D3AB;
        border-radius: 14px;
        padding: clamp(8px, 1.2vmin, 12px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: clamp(6px, 1vh, 10px);
        flex: 1;
        min-height: 0;
    }

    .titulo-cores {
        font-size: clamp(0.72rem, 1vw, 0.88rem);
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
        width: clamp(28px, 3.2vw, 44px);
        height: clamp(28px, 3.2vw, 44px);
        border-radius: 50%;
        border: 3px solid #FFFFFF;
        cursor: pointer;
        box-shadow: 0 2px 6px rgba(0,0,0,0.16);
        transition: transform 0.16s ease, box-shadow 0.16s ease;
    }
    .lapis-btn:hover { transform: scale(1.08); }
    .lapis-btn.ativo {
        transform: scale(1.14);
        border-color: #262638;
        box-shadow: 0 4px 10px rgba(0,0,0,0.28);
    }

    .painel-ferramentas-box {
        width: 100%;
        background: #FFFDF7;
        border: 2px solid #E2D3AB;
        border-radius: 14px;
        padding: clamp(7px, 1vmin, 11px);
        display: flex;
        flex-direction: column;
        gap: clamp(6px, 0.9vh, 10px);
        flex-shrink: 0;
    }

    .linha-ferramentas {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        align-items: center;
        justify-items: center;
        gap: clamp(4px, 0.7vw, 8px);
        width: 100%;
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
        background: #FFFFFF;
        border: 2px solid #ECA607;
        width: clamp(36px, 3.4vw, 48px);
        height: clamp(36px, 3.4vw, 48px);
        border-radius: 11px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 6px rgba(0,0,0,0.08);
        transition: transform 0.16s ease, background 0.16s ease;
        padding: 4px;
    }
    .lapis-dropdown-btn:hover,
    .btn-ferramenta-img:hover { transform: scale(1.06); }
    .lapis-dropdown-btn.ativo {
        background: #FFF9E6;
        border-color: #262638;
    }
    .btn-ferramenta-img.ativo {
        background: #ECA607;
        border-color: #262638;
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
        background: #FFFFFF;
        min-width: 132px;
        box-shadow: 0 8px 20px rgba(0,0,0,0.18);
        border-radius: 14px;
        border: 2px solid #E2D3AB;
        z-index: 600;
        padding: 7px;
        flex-direction: column;
        gap: 5px;
    }
    .dropdown-content.mostrar { display: flex; }

    .opcao-traco {
        background: #FFFDF0;
        border: 1.5px solid #ECA607;
        border-radius: 9px;
        padding: 6px 8px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        cursor: pointer;
        font-weight: 800;
        font-size: 0.78rem;
        color: #C2890B;
    }
    .opcao-traco:hover { background: #FFF3CC; }
    .linha-amostra { display: block; background: #C2890B; border-radius: 4px; width: 42px; }

    .barra-espessuras-rapida {
        display: flex;
        align-items: center;
        justify-content: space-around;
        width: 100%;
        padding: 2px 4px;
        gap: 6px;
    }

    .ponto-espessura {
        border: none;
        background: transparent;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 3px;
        border-radius: 50%;
        transition: transform 0.15s ease, background 0.15s ease;
    }
    .ponto-espessura:hover { transform: scale(1.15); background: #FFF3CC; }
    .ponto-espessura.ativo { background: #FFF0C2; outline: 2px solid #C2890B; }
    .ponto-espessura span {
        display: block;
        border-radius: 50%;
        background: #262638;
    }

    .btn-ferramenta-texto {
        background: #27AE60;
        color: #FFFFFF;
        border: 2px solid #219653;
        padding: clamp(9px, 1.3vh, 14px) 14px;
        border-radius: 14px;
        font-weight: 900;
        font-size: clamp(0.85rem, 1.15vw, 1.05rem);
        cursor: pointer;
        box-shadow: 0 4px 0 #1E8449, 0 6px 12px rgba(39,174,96,0.28);
        transition: transform 0.16s ease, background 0.16s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        width: 100%;
        text-transform: uppercase;
        flex-shrink: 0;
    }
    .btn-ferramenta-texto:hover { transform: translateY(-1px); background: #2ECC71; }
    .btn-ferramenta-texto:active { transform: translateY(2px); box-shadow: 0 2px 0 #1E8449; }

    /* ============================================================
       TABLET HORIZONTAL (PAINEL INFERIOR COM CORES + FERRAMENTAS + PRONTO)
       ============================================================ */
    @media (min-width: 821px) and (max-width: 1180px) and (orientation: landscape) {
        .desenho-container {
            flex-direction: column;
            gap: 8px;
        }
        .painel-estojo {
            width: 100%;
            height: auto;
            flex-direction: row;
            align-items: center;
            justify-content: space-between;
            padding: 8px 12px;
            gap: 10px;
        }
        .painel-cores-box {
            flex: 1;
            flex-direction: row;
            padding: 6px 10px;
        }
        .titulo-cores { display: none; }
        .grid-cores {
            grid-template-columns: repeat(12, 1fr);
            gap: 5px;
        }
        .lapis-btn {
            width: 28px;
            height: 28px;
            border-width: 2px;
        }
        .painel-ferramentas-box {
            width: auto;
            flex-direction: row;
            align-items: center;
            padding: 6px 8px;
            gap: 8px;
        }
        .linha-ferramentas {
            width: auto;
            grid-template-columns: repeat(4, 38px);
            gap: 6px;
        }
        .lapis-dropdown-btn,
        .btn-ferramenta-img {
            width: 36px;
            height: 36px;
        }
        .barra-espessuras-rapida {
            width: auto;
            gap: 6px;
        }
        .btn-ferramenta-texto {
            width: auto;
            padding: 10px 18px;
            white-space: nowrap;
        }
    }

    /* ============================================================
       TABLET VERTICAL & TELEMÓVEL VERTICAL (PORTRAIT)
       ============================================================ */
    @media (max-width: 820px) and (orientation: portrait), (max-width: 640px) {
        .desenho-container {
            flex-direction: column;
            gap: 8px;
        }
        .canvas-wrapper {
            flex: 1;
            min-height: 0;
        }
        .painel-estojo {
            width: 100%;
            max-width: 100%;
            height: auto;
            flex-direction: column;
            padding: 8px;
            gap: 7px;
        }
        .painel-cores-box {
            padding: 7px 8px;
            flex: none;
        }
        .titulo-cores { display: none; }
        .grid-cores {
            grid-template-columns: repeat(6, 1fr);
            gap: 6px;
        }
        .lapis-btn {
            width: clamp(28px, 7.2vw, 38px);
            height: clamp(28px, 7.2vw, 38px);
            border-width: 2px;
        }
        .painel-ferramentas-box {
            padding: 7px 8px;
            gap: 7px;
        }
        .linha-ferramentas {
            grid-template-columns: repeat(4, 1fr) auto;
            gap: 6px;
        }
        .lapis-dropdown-btn,
        .btn-ferramenta-img {
            width: clamp(36px, 9vw, 44px);
            height: clamp(36px, 9vw, 44px);
        }
        .btn-ferramenta-texto {
            width: auto;
            padding: 9px 14px;
            font-size: 0.85rem;
            white-space: nowrap;
        }
        .capa-titulo {
            font-size: clamp(1.3rem, 6.2vw, 2.1rem);
        }
    }

    /* ============================================================
       TELEMÓVEL HORIZONTAL (LANDSCAPE BAIXO)
       ============================================================ */
    @media (max-height: 500px) and (orientation: landscape) {
        .painel-estojo {
            width: 205px;
            padding: 6px 8px;
            gap: 6px;
        }
        .titulo-cores { display: none; }
        .painel-cores-box { padding: 5px; }
        .grid-cores {
            grid-template-columns: repeat(4, 1fr);
            gap: 4px;
        }
        .lapis-btn {
            width: 24px;
            height: 24px;
            border-width: 2px;
        }
        .painel-ferramentas-box { padding: 5px 6px; gap: 5px; }
        .lapis-dropdown-btn,
        .btn-ferramenta-img {
            width: 32px;
            height: 32px;
        }
        .barra-espessuras-rapida { display: none; }
        .btn-ferramenta-texto {
            padding: 6px 10px;
            font-size: 0.78rem;
        }
        .animacao-tutorial-box {
            width: 145px;
            height: 145px;
        }
        .legenda-passos { display: none; }
    }

    /* ============================================================
       ECRÃ DE CONCLUSÃO / VITÓRIA
       ============================================================ */
    #round-feedback {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        height: 100dvh;
        background: rgba(255, 255, 255, 0.97);
        backdrop-filter: blur(8px);
        z-index: 2000;
        display: none;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        padding: clamp(14px, 2vmin, 24px);
    }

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
        width: clamp(115px, 22vmin, 185px);
        height: clamp(115px, 22vmin, 185px);
        object-fit: contain;
        filter: drop-shadow(0 6px 12px rgba(0,0,0,0.15));
    }
    .vitoria-card h1 {
        color: #C2890B;
        font-size: clamp(1.2rem, 3vw, 1.75rem);
        font-weight: 900;
        margin: 0;
        text-transform: uppercase;
    }
    .vitoria-card p {
        color: #555;
        font-weight: 800;
        margin: 0;
        font-size: clamp(0.85rem, 1.7vw, 1.05rem);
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
        padding: clamp(11px, 1.5vh, 15px) 20px;
        border-radius: 25px;
        font-weight: 900;
        font-size: clamp(0.88rem, 1.4vw, 1.05rem);
        cursor: pointer;
        flex: 1 1 160px;
        text-align: center;
        transition: transform 0.16s ease;
    }
    .btn-final-roxo {
        background: #27AE60;
        color: #FFFFFF;
        border: none;
        box-shadow: 0 5px 14px rgba(39,174,96,0.32);
    }
    .btn-final-branco {
        background: #FFFFFF;
        color: #C2890B;
        border: 2px solid #ECA607;
        box-shadow: 0 5px 12px rgba(0,0,0,0.08);
    }
`;
document.head.appendChild(style);


// ============================================================
// 3. CAPA ANIMADA DE COMO SE JOGA + NAVEGAÇÃO
// ============================================================
function mostrarCapa() {
    if (!document.getElementById('round-feedback')) {
        const feedback = document.createElement('div');
        feedback.id = 'round-feedback';
        document.body.appendChild(feedback);
    }
    const feedbackEl = document.getElementById('round-feedback');
    if (feedbackEl) feedbackEl.style.display = 'none';

    const slotTopo = document.getElementById('slot-topo');
    const slotFundo = document.getElementById('slot-fundo');
    const area = document.getElementById('contentor-jogo');

    if (slotTopo) {
        slotTopo.className = "barra-jogo-topo";
        slotTopo.innerHTML = `
            <button class="btn-capa-som" onclick="tocarSomInstrucao()" title="Ouvir instrução">
                <img src="${DADOS.icons.som}" alt="Som">
            </button>
            <div class="topo-acoes-direita">
                <button class="btn-menu-topo" id="btnAbrirMenu" onclick="alternarMenuAcordeao(event)" title="Menu">
                    <i class="fas fa-bars"></i> Menu
                </button>
                <button class="btn-fechar-topo" onclick="voltarPaginaAnterior()" title="Sair">
                    <i class="fas fa-xmark"></i>
                </button>
            </div>
        `;
    }

    if (area) {
        area.innerHTML = `
            <div class="capa-jogo-container">
                <div class="capa-cabecalho">
                    <h1 class="capa-titulo">${JOGO_CONFIG.nomeDoJogo}</h1>
                    <p class="capa-subtitulo">${JOGO_CONFIG.instrucaoCapa}</p>
                </div>

                <div class="palco-como-jogar">
                    <div class="animacao-tutorial-box">
                        <img src="${DADOS.icons.pincel}" alt="Pincel" class="pincel-tutorial">
                        <svg class="casa-tutorial-svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                            <g class="cores-casa-animada">
                                <rect x="26" y="46" width="48" height="43" fill="#ffeb00" />
                                <polygon points="17,45 50,17 83,45" fill="#d91424" />
                                <rect x="42" y="65" width="16" height="24" fill="#9c4820" />
                                <rect x="33" y="52" width="12" height="12" fill="#009fe3" />
                                <rect x="55" y="52" width="12" height="12" fill="#009fe3" />
                            </g>
                            <rect class="traco-casa-animado" x="25" y="45" width="50" height="45" rx="2" />
                            <polygon class="traco-casa-animado" points="15,45 50,15 85,45" />
                            <rect class="traco-casa-animado" x="42" y="65" width="16" height="25" rx="1" />
                            <rect class="traco-casa-animado" x="33" y="52" width="12" height="12" rx="1" />
                            <rect class="traco-casa-animado" x="55" y="52" width="12" height="12" rx="1" />
                        </svg>
                    </div>

                    <div class="legenda-passos">
                        <span class="passo-badge"><i class="fas fa-palette"></i> 1. Escolhe a cor</span>
                        <span class="passo-badge"><i class="fas fa-pencil"></i> 2. Desenha ou pinta</span>
                        <span class="passo-badge"><i class="fas fa-check"></i> 3. Carrega em Pronto!</span>
                    </div>
                </div>

                <div class="capa-barra-inferior">
                    <div class="espacador-simetrico"></div>
                    <button class="btn-comecar-capa" onclick="iniciarJogoDesenho()">COMEÇAR</button>
                    <button class="btn-capa-som" onclick="tocarSomInstrucao()" title="Ouvir instrução">
                        <img src="${DADOS.icons.som}" alt="Som">
                    </button>
                </div>
            </div>
        `;
    }

    if (slotFundo) {
        slotFundo.className = "barrita-fundo-cartao";
        slotFundo.innerHTML = "";
    }
}

function tocarSomInstrucao() {
    if (somClique.src) somClique.play().catch(()=>{});
    somInstrucao.currentTime = 0;
    somInstrucao.play().catch(()=>{});
}

function alternarMenuAcordeao(e) {
    if (e) e.stopPropagation();
    if (somClique.src) somClique.play().catch(()=>{});
    const menu = document.getElementById('menu-acordeao');
    if (menu) menu.classList.toggle('aberto');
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
    if (somClique.src) somClique.play().catch(()=>{});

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
                <button class="btn-fechar-topo" onclick="mostrarCapa()" title="Voltar à capa">
                    <i class="fas fa-xmark"></i>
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
                        <span class="titulo-cores">CORES</span>
                        <div class="grid-cores">
                            <div class="lapis-btn ativo" style="background:#000000;" onclick="mudarCor('#000000', this)" title="Preto"></div>
                            <div class="lapis-btn" style="background:#fbb1bd;" onclick="mudarCor('#fbb1bd', this)" title="Rosa Claro"></div>
                            <div class="lapis-btn" style="background:#f272a1;" onclick="mudarCor('#f272a1', this)" title="Rosa Chiclete"></div>
                            <div class="lapis-btn" style="background:#d91424;" onclick="mudarCor('#d91424', this)" title="Vermelho"></div>
                            <div class="lapis-btn" style="background:#f37022;" onclick="mudarCor('#f37022', this)" title="Laranja"></div>
                            <div class="lapis-btn" style="background:#ffeb00;" onclick="mudarCor('#ffeb00', this)" title="Amarelo"></div>
                            <div class="lapis-btn" style="background:#23aa45;" onclick="mudarCor('#23aa45', this)" title="Verde"></div>
                            <div class="lapis-btn" style="background:#0a683e;" onclick="mudarCor('#0a683e', this)" title="Verde Escuro"></div>
                            <div class="lapis-btn" style="background:#009fe3;" onclick="mudarCor('#009fe3', this)" title="Azul Claro"></div>
                            <div class="lapis-btn" style="background:#1d3d88;" onclick="mudarCor('#1d3d88', this)" title="Azul Escuro"></div>
                            <div class="lapis-btn" style="background:#752358;" onclick="mudarCor('#752358', this)" title="Roxo"></div>
                            <div class="lapis-btn" style="background:#9c4820;" onclick="mudarCor('#9c4820', this)" title="Castanho"></div>
                        </div>
                    </div>

                    <div class="painel-ferramentas-box">
                        <div class="linha-ferramentas">
                            <div class="dropdown-container">
                                <div class="lapis-dropdown-btn ativo" id="btnMenuGrossura" onclick="toggleDropdownGrossura(event)" title="Escolher Traço">
                                    <img src="../../icons/lapiscolorir.png" alt="Lápis Traço" style="filter: drop-shadow(0 0 0 ${corAtual});">
                                </div>
                                <div class="dropdown-content" id="dropdownGrossura">
                                    <div class="opcao-traco" onclick="selecionarTraco(4, 0)">
                                        <span>Fino</span>
                                        <span class="linha-amostra" style="height: 3px;"></span>
                                    </div>
                                    <div class="opcao-traco" onclick="selecionarTraco(10, 1)">
                                        <span>Médio</span>
                                        <span class="linha-amostra" style="height: 6px;"></span>
                                    </div>
                                    <div class="opcao-traco" onclick="selecionarTraco(18, 2)">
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

                            <button class="btn-ferramenta-texto btn-pronto-mobile" style="display:none;" onclick="concluirDesenho()">
                                <i class="fas fa-check"></i> PRONTO!
                            </button>
                        </div>

                        <div class="barra-espessuras-rapida" aria-label="Espessura do traço">
                            <button type="button" class="ponto-espessura" onclick="selecionarTraco(4, 0)" title="Traço fino">
                                <span style="width: 7px; height: 7px;"></span>
                            </button>
                            <button type="button" class="ponto-espessura ativo" onclick="selecionarTraco(10, 1)" title="Traço médio">
                                <span style="width: 12px; height: 12px;"></span>
                            </button>
                            <button type="button" class="ponto-espessura" onclick="selecionarTraco(18, 2)" title="Traço grosso">
                                <span style="width: 18px; height: 18px;"></span>
                            </button>
                        </div>
                    </div>

                    <button class="btn-ferramenta-texto btn-pronto-desktop" onclick="concluirDesenho()">
                        <i class="fas fa-check"></i> PRONTO!
                    </button>
                </div>
            </div>
        `;
    }

    if (slotFundo) {
        slotFundo.className = "barrita-fundo-cartao";
        slotFundo.innerHTML = "";
    }

    sincronizarBotoesPronto();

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

function sincronizarBotoesPronto() {
    const isMobilePortrait = window.matchMedia("(max-width: 820px) and (orientation: portrait), (max-width: 640px)").matches;
    const btnDesktop = document.querySelector('.btn-pronto-desktop');
    const btnMobile = document.querySelector('.btn-pronto-mobile');
    if (btnDesktop) btnDesktop.style.display = isMobilePortrait ? "none" : "flex";
    if (btnMobile) btnMobile.style.display = isMobilePortrait ? "flex" : "none";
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

function selecionarTraco(tamanho, indicePonto = 1) {
    if (somClique.src) somClique.play().catch(()=>{});
    tamanhoPincel = tamanho;
    if (ctx) ctx.lineWidth = tamanhoPincel;

    const drop = document.getElementById('dropdownGrossura');
    if (drop) drop.classList.remove('mostrar');

    document.querySelectorAll('.ponto-espessura').forEach((p, idx) => {
        p.classList.toggle('ativo', idx === indicePonto);
    });

    ferramentaAtual = 'lapis';
    const btnBorracha = document.getElementById('btnBorracha');
    const btnBalde = document.getElementById('btnBalde');
    const btnMenuGrossura = document.getElementById('btnMenuGrossura');
    if (btnBorracha) btnBorracha.classList.remove('ativo');
    if (btnBalde) btnBalde.classList.remove('ativo');
    if (btnMenuGrossura) btnMenuGrossura.classList.add('ativo');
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
    sincronizarBotoesPronto();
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

// Abre logo a capa animada em ecrã inteiro ao carregar o ficheiro
mostrarCapa();
