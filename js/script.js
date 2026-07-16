/* ==========================================
   SISTEMA DE ALTERNAÇÃO DE TEMA (CLARO/ESCURO)
   ========================================== */

function toggleTheme() {
    const body = document.body;
    const themeBtn = document.getElementById('theme-toggle');
    const themeText = themeBtn.querySelector('.theme-text');

    if (body.classList.contains('light-mode')) {
        // Mudar para o Modo Escuro
        body.classList.remove('light-mode');
        body.classList.add('dark-mode');
        themeText.innerText = "Modo Claro";
        localStorage.setItem('theme', 'dark');
    } else {
        // Mudar para o Modo Claro
        body.classList.remove('dark-mode');
        body.classList.add('light-mode');
        themeText.innerText = "Modo Escuro";
        localStorage.setItem('theme', 'light');
    }
}

function aplicarTemaSalvo() {
    const temaSalvo = localStorage.getItem('theme');
    const body = document.body;
    const themeBtn = document.getElementById('theme-toggle');
    if (!themeBtn) return;
    const themeText = themeBtn.querySelector('.theme-text');

    if (temaSalvo === 'dark') {
        body.classList.remove('light-mode');
        body.classList.add('dark-mode');
        themeText.innerText = "Modo Claro";
    } else {
        body.classList.remove('dark-mode');
        body.classList.add('light-mode');
        themeText.innerText = "Modo Escuro";
    }
}


/* ==========================================
   SISTEMA DO LIVRO (FLIPBOOK INTERATIVO)
   ========================================== */

const book = document.getElementById('book');
const papers = document.querySelectorAll('.paper');
const prevBtn = document.querySelector('#prev-btn');
const nextBtn = document.querySelector('#next-btn');

let currentIdx = 0;
const maxIdx = papers.length;

function inicializarZIndex() {
    for (let i = 0; i < papers.length; i++) {
        papers[i].style.zIndex = maxIdx - i;
        papers[i].classList.remove('flipped');
    }
    configurarCliquesNasPaginas();
    atualizarControles();
    atualizarPosicaoLivro();
}

window.onload = function() {
    aplicarTemaSalvo();
    inicializarZIndex();
};

function atualizarControles() {
    if (prevBtn) prevBtn.disabled = currentIdx === 0;
    if (nextBtn) nextBtn.disabled = currentIdx === maxIdx;
}

function proximaPagina() {
    if (currentIdx < maxIdx) {
        const paper = papers[currentIdx];
        paper.classList.add('flipped');
        paper.style.zIndex = currentIdx + 1;
        currentIdx++;
        atualizarControles();
        atualizarPosicaoLivro();
    }
}

function voltarPagina() {
    if (currentIdx > 0) {
        currentIdx--;
        const paper = papers[currentIdx];
        paper.classList.remove('flipped');
        paper.style.zIndex = maxIdx - currentIdx;
        atualizarControles();
        atualizarPosicaoLivro();
    }
}

function irParaPagina(indexAlvo) {
    while (currentIdx < indexAlvo && currentIdx < maxIdx) {
        proximaPagina();
    }
    while (currentIdx > indexAlvo && currentIdx > 0) {
        voltarPagina();
    }
}

function atualizarPosicaoLivro() {
    if (currentIdx > 0 && currentIdx < maxIdx) {
        book.style.transform = "translateX(50%)";
    } else {
        book.style.transform = "translateX(0%)";
    }
}

/* FUNÇÃO DE CLIQUE DIRETO NA PÁGINA PARA VIRAR */
function configurarCliquesNasPaginas() {
    papers.forEach((paper) => {
        const frontFace = paper.querySelector('.front');
        const backFace = paper.querySelector('.back');

        const ignorarClique = (e) => {
            return e.target.tagName.toLowerCase() === 'button' || 
                   e.target.closest('.narrator-header-widget') || 
                   e.target.closest('.chatbot-wrapper') ||
                   e.target.closest('#theme-toggle');
        };

        if (frontFace) {
            frontFace.addEventListener('click', (e) => {
                if (ignorarClique(e)) return;
                proximaPagina();
            });
        }

        if (backFace) {
            backFace.addEventListener('click', (e) => {
                if (ignorarClique(e)) return;
                voltarPagina();
            });
        }
    });
}

// Detecção de Gestos para telas Touch
let touchStartX = 0;
let touchEndX = 0;

if (book) {
    book.addEventListener('touchstart', e => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    book.addEventListener('touchend', e => {
        touchEndX = e.changedTouches[0].screenX;
        processarGesto();
    }, { passive: true });
}

function processarGesto() {
    const diferenca = touchStartX - touchEndX;
    if (diferenca > 70) proximaPagina();
    else if (diferenca < -70) voltarPagina();
}

/* ==========================================
   SISTEMA DE CHATBOT CONCIERGE
   ========================================== */

function toggleChat() {
    const chatBox = document.getElementById('chatbotBox');
    chatBox.style.display = (chatBox.style.display === 'flex') ? 'none' : 'flex';
    
    const messagesDiv = document.getElementById('chatMessages');
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function perguntaPronta(tema) {
    const messagesDiv = document.getElementById('chatMessages');
    
    let textoPergunta = "";
    switch(tema) {
        case 'masp': textoPergunta = "Me fale sobre o MASP"; break;
        case 'liberdade': textoPergunta = "O que tem na Liberdade?"; break;
        case 'historia': textoPergunta = "Como surgiu São Paulo?"; break;
        case 'gastronomia': textoPergunta = "Onde comer bem em SP?"; break;
        case 'curiosidade': textoPergunta = "Conte uma curiosidade!"; break;
    }

    const userMsg = document.createElement('div');
    userMsg.className = 'message user';
    userMsg.innerText = textoPergunta;
    messagesDiv.appendChild(userMsg);

    messagesDiv.scrollTop = messagesDiv.scrollHeight;
    
    const buttons = document.querySelectorAll('.chat-menu-options button');
    buttons.forEach(btn => btn.disabled = true);

    setTimeout(() => {
        const botMsg = document.createElement('div');
        botMsg.className = 'message bot';
        botMsg.innerHTML = obterRespostaConcierge(tema);
        messagesDiv.appendChild(botMsg);
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
        
        buttons.forEach(btn => btn.disabled = false);
    }, 800);
}

function obterRespostaConcierge(tema) {
    const respostas = {
        'masp': "O <strong>MASP</strong> é um ícone mundial! Projetado por Lina Bo Bardi, ele possui o maior vão livre da América Latina. Dica: Na terça-feira a entrada costuma ser gratuita! 🎨",
        'liberdade': "A <strong>Liberdade</strong> é o pedaço do oriente em SP. Não deixe de provar o Lamen e visitar a feirinha de artesanato aos sábados e domingos! ⛩️🍣",
        'historia': "SP nasceu no <strong>Pátio do Colégio</strong> em 1554. Começou como uma pequena missão jesuíta e hoje é essa selva de pedra gigante! 📜",
        'gastronomia': "SP é a capital da gastronomia! Você precisa provar o <strong>Sanduíche de Mortadela</strong> no Mercadão e a pizza do Bixiga, considerada uma das melhores do mundo! 🍕🥪",
        'curiosidade': "Sabia que São Paulo tem a maior frota de helicópteros do mundo? É tanta gente querendo fugir do trânsito que o céu fica movimentado! 🚁🏙️"
    };
    return respostas[tema] || "Essa é uma ótima escolha! São Paulo sempre surpreende.";
}

/* ==========================================
   SISTEMA DE NARRAÇÃO ADAPTADO (TTS)
   ========================================= */

let narratorActive = false;
const synth = window.speechSynthesis;
let currentUtterance = null;

const equalizer = document.getElementById('equalizer');
const btnActivate = document.getElementById('btn-activate');
const btnDeactivate = document.getElementById('btn-deactivate');
const voiceSelect = document.getElementById('voice-select');

function ativarNarrador() {
    narratorActive = true;
    if (btnActivate) btnActivate.classList.add('active-btn');
    if (btnDeactivate) btnDeactivate.classList.remove('active-btn');
}

function desativarNarrador() {
    narratorActive = false;
    if (btnDeactivate) btnDeactivate.classList.add('active-btn');
    if (btnActivate) btnActivate.classList.remove('active-btn');
    pararLeitura();
}

function pararLeitura() {
    if (synth && synth.speaking) {
        synth.cancel();
    }
    if (equalizer) equalizer.classList.remove('playing');
}

function lerTexto(texto) {
    if (!narratorActive || !texto.trim() || !synth) return;

    pararLeitura();

    currentUtterance = new SpeechSynthesisUtterance(texto);
    currentUtterance.lang = 'pt-BR';

    const voices = synth.getVoices();
    const selectedVoiceType = voiceSelect ? voiceSelect.value : 'female';
    const ptVoices = voices.filter(voice => voice.lang.includes('pt'));

    if (ptVoices.length > 0) {
        if (selectedVoiceType === 'female') {
            const femaleVoice = ptVoices.find(v => v.name.toLowerCase().includes('maria') || v.name.toLowerCase().includes('google')) || ptVoices[0];
            currentUtterance.voice = femaleVoice;
        } else {
            const maleVoice = ptVoices.find(v => v.name.toLowerCase().includes('daniel') || v.name.toLowerCase().includes('francisco')) || ptVoices[ptVoices.length - 1];
            currentUtterance.voice = maleVoice;
        }
    }

    currentUtterance.onstart = () => {
        if (equalizer) equalizer.classList.add('playing');
    };

    currentUtterance.onend = () => {
        if (equalizer) equalizer.classList.remove('playing');
    };

    currentUtterance.onerror = () => {
        if (equalizer) equalizer.classList.remove('playing');
    };

    synth.speak(currentUtterance);
}

if (typeof speechSynthesis !== 'undefined' && speechSynthesis.onvoiceschanged !== undefined) {
    speechSynthesis.onvoiceschanged = () => synth.getVoices();
}

document.addEventListener('mouseover', (event) => {
    if (!narratorActive) return;

    const target = event.target;
    const tag = target.tagName.toLowerCase();

    if (tag === 'img') {
        const altText = target.getAttribute('alt');
        if (altText) {
            lerTexto("Imagem: " + altText);
        }
        return;
    }

    const tagsParaLer = ['h1', 'h2', 'h3', 'p', 'span', 'li', 'blockquote'];
    if (tagsParaLer.includes(tag)) {
        if (target.closest('.narrator-header-widget') || target.closest('.chatbot-wrapper') || target.closest('#theme-toggle')) return;
        const textoParaLer = target.innerText || target.textContent;
        lerTexto(textoParaLer);
    }
});

document.addEventListener('mouseout', (event) => {
    if (!narratorActive) return;
    const target = event.target;
    const tag = target.tagName.toLowerCase();
    const tagsParaLer = ['h1', 'h2', 'h3', 'p', 'span', 'li', 'blockquote', 'img'];

    if (tagsParaLer.includes(tag)) {
        pararLeitura();
    }
});