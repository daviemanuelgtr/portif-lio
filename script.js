/*
  ============================================================
  AULA 3: O QUE É JAVASCRIPT?
  ============================================================
  HTML é a estrutura, CSS é o visual, e JavaScript (JS) é o
  COMPORTAMENTO: o que acontece quando a pessoa rola, clica, digita.

  Pensando como designer: é o "Prototype" do Figma, só que de verdade.

  Este arquivo faz 6 coisas:
    0. Desenha a linha laranja que entrelaça o título enquanto você rola
    1. Revela os projetos quando eles entram na tela
    2. "Acende" as palavras do manifesto conforme você rola
    3. Copia o e-mail quando alguém clica em "Copiar"
    4. Troca os papéis do Sobre, com letras embaralhadas
    5. Pinta a tinta que se mexe com o mouse

  Comentários em JS começam com duas barras, ou ficam entre
  barra-asterisco e asterisco-barra, como este bloco.
  ============================================================
*/

// Avisa ao CSS que o JavaScript carregou (veja a seção 12 do style.css).
document.documentElement.classList.add('js');

// "const" cria uma VARIÁVEL: um nome que guarda um valor para usar depois.
// matchMedia pergunta ao navegador: a pessoa pediu menos movimento?
const menosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* ---------- 0. A LINHA QUE ENTRELAÇA O TÍTULO ----------
   Duas etapas:
     A) MONTAR o caminho: medimos onde cada palavra está e marcamos
        pontos por onde a linha deve passar. Depois ligamos os pontos
        com curvas suaves. (Refazemos isso quando a tela muda de tamanho.)
     B) DESENHAR conforme a rolagem: quanto mais você rola, mais da
        linha aparece. */
const abertura = document.querySelector('.abertura');
const trilho = document.querySelector('.abertura-trilho');
const caminhos = document.querySelectorAll('.fio-caminho');
const recorte = document.querySelector('#recorte-frente');
const inicio = document.querySelector('.fio-inicio');
const pontoFinal = document.querySelector('.ponto-final');

// Mede uma palavra: devolve posição e tamanho dela DENTRO da abertura.
function medir(elemento) {
  const a = abertura.getBoundingClientRect();
  const r = elemento.getBoundingClientRect();
  return {
    esq: r.left - a.left, dir: r.right - a.left,
    topo: r.top - a.top, base: r.bottom - a.top,
    larg: r.width, alt: r.height,
    cx: r.left - a.left + r.width / 2,
    cy: r.top - a.top + r.height / 2
  };
}

// Liga uma lista de pontos com curvas suaves (curva "Catmull-Rom" convertida em Bézier,
// as mesmas curvas da caneta do Figma/Illustrator).
function curvaSuave(pts) {
  let d = 'M' + pts[0][0] + ',' + pts[0][1];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ' C' + c1 + ' ' + c2 + ' ' + p2;
  }
  return d;
}

// O desenho do entrelaçado, palavra por palavra, letra por letra.
// Quer mudar uma letra? Troque f (frente) por t (trás) aqui.
const PADRAO_FIO = {
  'design':    'ftftft',
  'que':       'tft',
  'conta':     'tftft',
  'histórias': 'tfttttttt'
};

function montarLinha() {
  if (!abertura) return;
  const palavras = document.querySelectorAll('.palavra-fio');
  const D = medir(palavras[0]);   // DESIGN
  const Q = medir(palavras[1]);   // QUE
  const C = medir(palavras[2]);   // CONTA
  const H = medir(palavras[3]);   // HISTÓRIAS
  const P = medir(pontoFinal);    // o ponto final
  const h = D.alt;                // altura de uma linha de texto: nossa "régua"

  const larguraTela = abertura.clientWidth;

  // Os pontos por onde a linha passa, em ordem. Mude os números e veja o que acontece!
  // (h é a altura de uma linha do título; usar h deixa tudo proporcional ao tamanho da letra)
  const pontos = [
    [D.esq + D.larg * 0.06, Math.max(90, D.topo - h * 1.3)],   // começa lá em cima
    [D.esq + D.larg * 0.18, D.topo - h * 0.15],
    [D.esq + D.larg * 0.42, D.cy],                             // atravessa DESIGN (por cima)
    [D.dir, D.cy + h * 0.12],
    [Q.esq + Q.larg * 0.55, Q.cy - h * 0.05],                  // entra no QUE (por trás)
    [Q.dir + h * 0.18, Q.topo + h * 0.15],
    [Q.dir - Q.larg * 0.15, Q.topo - h * 0.22],                // faz um laço em volta
    [Q.esq + Q.larg * 0.6, Q.cy + h * 0.15],
    [C.esq + C.larg * 0.1, C.cy - h * 0.05],                   // desce para o CONTA (por cima)
    [C.esq + C.larg * 0.6, C.cy + h * 0.1],
    [C.dir - C.larg * 0.05, C.cy - h * 0.15],
    [C.dir - C.larg * 0.1, C.base + h * 0.02],                 // dá a volta no fim do CONTA
    [H.esq + H.larg * 0.4, C.base + h * 0.08],                 // volta varrendo para a esquerda
    [H.esq - h * 0.15, H.cy],
    [H.esq + H.larg * 0.35, H.cy + h * 0.15],                  // atravessa HISTÓRIAS (por trás)
    [H.dir - H.larg * 0.12, H.cy - h * 0.05],
    [P.cx, H.base - h * 0.2]                                   // termina no ponto final
  ].map(function (p) {
    // Math.min/Math.max "prendem" o ponto dentro da tela, para a linha não vazar pelos lados.
    const x = Math.min(Math.max(p[0], 12), larguraTela - 12);
    return [Math.round(x), Math.round(p[1])];
  });

  const d = curvaSuave(pontos);
  caminhos.forEach(function (c) { c.setAttribute('d', d); });
  // getTotalLength mede o comprimento da linha em pixels.
  abertura.style.setProperty('--comp', Math.ceil(caminhos[0].getTotalLength()));
  inicio.setAttribute('cx', pontos[0][0]);
  inicio.setAttribute('cy', pontos[0][1]);

  // O recorte da linha da frente, LETRA POR LETRA: a linha passa pela frente das letras
  // de posição par (1ª, 3ª, 5ª...) e por trás das ímpares. É isso que dá o efeito de
  // tecido, a linha "entrelaçada" entre as letras. Medimos cada letra com um Range.
  recorte.innerHTML = '';
  const a = abertura.getBoundingClientRect();
  document.querySelectorAll('.palavra-fio').forEach(function (palavra) {
    const texto = palavra.firstChild;
    if (!texto || texto.nodeType !== 3) return;
    // Para cada letra: "f" = a linha passa na FRENTE, "t" = passa por TRÁS (escondida pela letra).
    const regra = PADRAO_FIO[palavra.textContent.trim().toLowerCase()] || '';
    for (let i = 0; i < texto.length; i++) {
      if (regra[i] !== 'f') continue;
      if (texto.data[i].trim() === '') continue;
      const faixa = document.createRange();
      faixa.setStart(texto, i);
      faixa.setEnd(texto, i + 1);
      const m = faixa.getBoundingClientRect();
      const ret = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      ret.setAttribute('x', m.left - a.left);
      ret.setAttribute('y', m.top - a.top);
      ret.setAttribute('width', m.width);
      ret.setAttribute('height', m.height);
      recorte.appendChild(ret);
    }
  });
}

function desenharLinha() {
  if (!trilho) return;
  // progresso: 0 no topo da página, 1 quando o trilho termina.
  const total = trilho.offsetHeight - window.innerHeight;
  let progresso = menosMovimento || total <= 0 ? 1 : window.scrollY / (total * 0.85);
  progresso = Math.min(Math.max(progresso, 0), 1);

  // Passamos o valor para o CSS por meio de variáveis (--desenho e --ponto).
  abertura.style.setProperty('--desenho', 1 - progresso);
  abertura.style.setProperty('--ponto', progresso > 0.97 ? 1 : 0);
}

montarLinha();
desenharLinha();
// As fontes demoram um pouco para carregar e mudam o tamanho das palavras: medimos de novo.
document.fonts.ready.then(montarLinha);
window.addEventListener('resize', montarLinha);
window.addEventListener('scroll', desenharLinha, { passive: true });


/* ---------- 1. REVELAR AO ROLAR ----------
   IntersectionObserver é um "vigia": ele avisa quando um elemento
   aparece na tela. Quando aparece, colocamos a classe "visivel",
   e o CSS cuida da animação. */
const vigia = new IntersectionObserver(function (entradas) {
  entradas.forEach(function (entrada) {
    if (entrada.isIntersecting) {                 // "se" o elemento está na tela...
      entrada.target.classList.add('visivel');    // ...adiciona a classe
      vigia.unobserve(entrada.target);            // e para de vigiar (anima só uma vez)
    }
  });
}, { threshold: 0.15 });                          // dispara quando 15% do elemento aparece

// querySelectorAll encontra todos os elementos com a classe "revelar".
document.querySelectorAll('.revelar').forEach(function (elemento) {
  vigia.observe(elemento);
});


/* ---------- EMBARALHAR LETRAS (usado na parte 4) ----------
   Faz um texto virar outro passando por símbolos aleatórios, letra por letra,
   como no vídeo da Vandana. Cada letra "trava" no lugar certo num momento
   diferente, por isso parece que o texto está sendo decodificado. */
const SIMBOLOS = '</>{}[]=_;:#*+01';

function embaralhar(elemento, textoFinal, duracao) {
  const textoInicial = elemento.textContent;
  const tamanho = Math.max(textoInicial.length, textoFinal.length);
  // Sorteia em que momento (de 0 a 1) cada letra vai travar.
  const travas = [];
  for (let i = 0; i < tamanho; i++) {
    travas.push(0.25 + Math.random() * 0.75);
  }
  const comeco = performance.now();
  elemento.classList.add('embaralhando');

  // requestAnimationFrame pede ao navegador para rodar a função no próximo quadro
  // (uns 60 por segundo). É o "motor" de toda animação feita em JavaScript.
  function quadro(agora) {
    const t = Math.min((agora - comeco) / duracao, 1);
    let texto = '';
    for (let i = 0; i < tamanho; i++) {
      const letraFinal = textoFinal[i] || '';
      if (t >= travas[i]) {
        texto += letraFinal;                                   // já travou: letra certa
      } else if (letraFinal === ' ') {
        texto += ' ';                                          // espaços ficam quietos
      } else if (t < travas[i] * 0.3 && textoInicial[i]) {
        texto += textoInicial[i];                              // começo: letra antiga
      } else {
        texto += SIMBOLOS[Math.floor(Math.random() * SIMBOLOS.length)];  // no meio: símbolo
      }
    }
    elemento.textContent = texto;
    if (t < 1) {
      requestAnimationFrame(quadro);
    } else {
      elemento.textContent = textoFinal;
      elemento.classList.remove('embaralhando');
    }
  }
  requestAnimationFrame(quadro);
}


/* ---------- 2. PALAVRAS QUE ACENDEM ---------- */
const manifesto = document.querySelector('[data-preencher]');

if (manifesto && !menosMovimento) {
  // Separa o texto em palavras e embrulha cada uma num <span class="palavra">.
  const palavras = manifesto.textContent.trim().split(/\s+/);
  manifesto.innerHTML = palavras
    .map(function (p) { return '<span class="palavra">' + p + '</span>'; })
    .join(' ');

  const spans = manifesto.querySelectorAll('.palavra');

  function atualizar() {
    // getBoundingClientRect diz onde o elemento está na tela agora.
    const caixa = manifesto.getBoundingClientRect();
    const altura = window.innerHeight;

    // progresso vai de 0 (texto entrando por baixo) a 1 (texto no meio da tela).
    let progresso = (altura - caixa.top) / (altura * 0.5 + caixa.height * 0.5);
    progresso = Math.min(Math.max(progresso, 0), 1);   // trava entre 0 e 1

    const quantas = Math.round(progresso * spans.length);
    spans.forEach(function (span, i) {
      span.classList.toggle('acesa', i < quantas);       // acende as primeiras "quantas"
    });
  }

  // Roda "atualizar" toda vez que a página rolar ou mudar de tamanho.
  window.addEventListener('scroll', atualizar, { passive: true });
  window.addEventListener('resize', atualizar);
  atualizar();
}


/* ---------- 3. BOTÃO COPIAR E-MAIL ---------- */
document.querySelectorAll('[data-copiar]').forEach(function (botao) {
  // addEventListener('click', ...) = "quando clicar, faça isso".
  botao.addEventListener('click', function () {
    const texto = botao.dataset.copiar;
    navigator.clipboard.writeText(texto)
      .then(function () {
        botao.textContent = 'Copiado ✓';
      })
      .catch(function () {
        botao.textContent = 'Não deu, copie à mão';
      })
      .finally(function () {
        // setTimeout espera 2 segundos e volta o texto original.
        setTimeout(function () { botao.textContent = 'Copiar'; }, 2000);
      });
  });
});


/* ---------- 4. PAPÉIS QUE TROCAM ---------- */
document.querySelectorAll('[data-trocar]').forEach(function (elemento) {
  // split('|') corta o texto em pedaços onde houver "|", virando uma lista.
  const papeis = elemento.dataset.trocar.split('|');
  if (menosMovimento || papeis.length < 2) return;

  let atual = 0;
  // setInterval repete uma função a cada X milissegundos (aqui, 2,8 segundos).
  setInterval(function () {
    atual = (atual + 1) % papeis.length;      // % faz voltar ao primeiro depois do último
    embaralhar(elemento, papeis[atual], 900);
  }, 2800);
});


/* ---------- 5. TINTA QUE SE MEXE ----------
   Cada "gota" é um círculo macio com posição, velocidade, tamanho e vida.
   A cada quadro: apagamos um pouquinho do que foi pintado (assim a tinta
   some devagar), movemos as gotas e pintamos de novo.

   Existem DOIS estilos. Você escolhe no HTML, no próprio <canvas>:
     <canvas class="tinta" data-estilo="fumaca">   → fumaça levada pelo vento
     <canvas class="tinta" data-estilo="nanquim">  → traço que segue o mouse
                                                    certinho e depois se espalha */
const ESTILOS = {
  fumaca: {
    apagar: 0.035,     // quanto some a cada quadro
    vento: 0.18,       // força do redemoinho
    atrito: 0.96,
    espalhar: 0.25,    // quanto a gota cresce por quadro
    envelhecer: 0.012, // quanto de vida perde por quadro
    escuro: 0.09       // opacidade da tinta
  },
  nanquim: {
    apagar: 0.02,
    vento: 0,          // sem vento: a tinta fica onde o mouse passou
    atrito: 0.9,
    espalhar: 0.06,
    envelhecer: 0.004,
    escuro: 0.008
  }
};

document.querySelectorAll('.tinta').forEach(function (canvas) {
  const secao = canvas.parentElement;
  const ctx = canvas.getContext('2d');
  const nome = canvas.dataset.estilo === 'nanquim' ? 'nanquim' : 'fumaca';
  const estilo = ESTILOS[nome];
  const gotas = [];
  let largura = 0, altura = 0, rodando = false, ultimoMouse = 0, tempo = 0, quadros = 0;
  let anterior = null;      // último ponto do mouse (ou da "caneta" automática)
  let automatico = false;   // a "caneta" automática está desenhando?

  // Ajusta o tamanho da "tela de pintura" ao tamanho da seção.
  // RESOLUÇÃO: pintamos a tinta em baixa resolução de propósito (fumaça: 60% do tamanho).
  // O navegador amplia o canvas e as bordas ficam macias, como se tivessem blur,
  // mas sem pesar. (O blur do CSS numa seção alta deixava pedaços da página sem textura.)
  const escala = nome === 'nanquim' ? 0.85 : 0.6;

  function ajustar() {
    largura = secao.clientWidth;
    altura = secao.clientHeight;
    canvas.width = Math.round(largura * escala);
    canvas.height = Math.round(altura * escala);
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
  }

  function pingar(x, y, vx, vy, raio) {
    gotas.push({ x: x, y: y, vx: vx, vy: vy, r: raio, vida: 1 });
    if (gotas.length > 600) gotas.shift();     // limite, para não pesar
  }

  // Leva a tinta de um ponto até outro.
  function arrastar(x, y) {
    if (!anterior) { anterior = { x: x, y: y }; return; }
    const dx = x - anterior.x, dy = y - anterior.y;
    const distancia = Math.hypot(dx, dy);   // hypot = distância entre os dois pontos

    if (nome === 'nanquim') {
      // NANQUIM: enche o caminho de gotinhas a cada 3px, sem buraco nenhum.
      // Mouse rápido = traço mais grosso, como um pincel.
      const raio = 5 + Math.min(distancia, 50) * 0.3;
      const passos = Math.max(1, Math.ceil(distancia / 3));
      for (let k = 1; k <= passos; k++) {
        pingar(anterior.x + dx * k / passos, anterior.y + dy * k / passos, 0, 0, raio);
      }
    } else {
      // FUMAÇA: uma gota que ganha o impulso do mouse e sai voando.
      pingar(x, y, dx * 0.25 + (Math.random() - 0.5) * 1.5, dy * 0.25 + (Math.random() - 0.5) * 1.5,
        10 + Math.random() * 20);
    }
    anterior = { x: x, y: y };
  }

  function quadro() {
    if (!rodando) return;
    tempo += 0.01;

    // 1) Apaga um pouco do quadro anterior.
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0, 0, 0, ' + estilo.apagar + ')';
    ctx.fillRect(0, 0, largura, altura);
    // A cada 6 quadros, uma apagada um pouco mais forte. Sem ela, os restos bem
    // clarinhos da tinta nunca somem (o arredondamento das cores "trava" neles)
    // e ficam rastros cinza parados no fundo.
    quadros++;
    if (quadros % 6 === 0) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
      ctx.fillRect(0, 0, largura, altura);
    }
    ctx.globalCompositeOperation = 'source-over';

    // 2) Se ninguém mexe o mouse há 2 segundos, uma "caneta" passeia sozinha.
    if (performance.now() - ultimoMouse > 2000) {
      if (!automatico) { anterior = null; automatico = true; }   // começa um traço novo
      arrastar(
        largura * (0.5 + 0.38 * Math.sin(tempo * 1.3)),
        altura * (0.5 + 0.3 * Math.sin(tempo * 2.1 + 1))
      );
    }

    // 3) Move e pinta cada gota.
    for (let i = gotas.length - 1; i >= 0; i--) {
      const g = gotas[i];
      // Redemoinho (só na fumaça): a direção muda conforme a posição (seno e cosseno).
      g.vx += Math.sin(g.y * 0.012 + tempo * 3) * estilo.vento;
      g.vy += Math.cos(g.x * 0.012 + tempo * 3) * estilo.vento;
      g.vx *= estilo.atrito;            // atrito: a gota vai perdendo velocidade
      g.vy *= estilo.atrito;
      g.x += g.vx;
      g.y += g.vy;
      g.r += estilo.espalhar;           // a tinta se espalha
      g.vida -= estilo.envelhecer;
      if (g.vida <= 0) { gotas.splice(i, 1); continue; }

      // Perto do topo e do pé da seção a tinta vai sumindo (faixa de 20% da altura),
      // para não ser cortada numa linha reta na troca de seção.
      const borda = Math.min(Math.max(Math.min(g.y, altura - g.y) / (altura * 0.2), 0), 1);
      if (borda <= 0) continue;

      // Um círculo com degradê: escuro no meio, transparente na borda.
      const grad = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r);
      grad.addColorStop(0, 'rgba(18, 18, 18, ' + (estilo.escuro * g.vida * borda) + ')');
      grad.addColorStop(1, 'rgba(18, 18, 18, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(quadro);
  }

  // Mouse (ou dedo) se mexendo sobre a seção.
  secao.addEventListener('pointermove', function (e) {
    const caixa = secao.getBoundingClientRect();
    if (automatico) { anterior = null; automatico = false; }   // o mouse assume a caneta
    ultimoMouse = performance.now();
    arrastar(e.clientX - caixa.left, e.clientY - caixa.top);
  });
  secao.addEventListener('pointerleave', function () { anterior = null; });

  // Clique: pinga um punhado de gotas de uma vez.
  secao.addEventListener('click', function (e) {
    const caixa = secao.getBoundingClientRect();
    for (let i = 0; i < 14; i++) {
      const angulo = Math.random() * Math.PI * 2;
      const forca = nome === 'nanquim' ? 1.5 : 4;
      pingar(e.clientX - caixa.left, e.clientY - caixa.top,
        Math.cos(angulo) * forca, Math.sin(angulo) * forca, 12 + Math.random() * 24);
    }
    ultimoMouse = performance.now();
  });

  ajustar();
  window.addEventListener('resize', ajustar);

  if (menosMovimento) {
    // Sem animação: pinta umas manchas paradas, só como textura.
    for (let k = 0; k < 120; k++) {
      tempo += 0.05;
      const x = largura * (0.5 + 0.4 * Math.sin(tempo * 1.3));
      const y = altura * (0.5 + 0.3 * Math.sin(tempo * 2.1));
      const grad = ctx.createRadialGradient(x, y, 0, x, y, 40);
      grad.addColorStop(0, 'rgba(18, 18, 18, 0.05)');
      grad.addColorStop(1, 'rgba(18, 18, 18, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(x - 40, y - 40, 80, 80);
    }
    return;
  }

  // Só anima quando a seção está na tela (economiza bateria e processador).
  const vigiaTinta = new IntersectionObserver(function (entradas) {
    const visivel = entradas[0].isIntersecting;
    if (visivel && !rodando) { rodando = true; anterior = null; requestAnimationFrame(quadro); }
    if (!visivel) rodando = false;
  });
  vigiaTinta.observe(secao);
});


// ============ 6. BOLINHA QUE SEGUE O MOUSE NOS PROJETOS ============
// Quando o mouse está em cima de um cartão, a bolinha laranja aparece e segue a ponta dele.
const bolinha = document.querySelector('.cursor-projeto');
if (bolinha && window.matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.cartao').forEach(function (cartao) {
    cartao.addEventListener('mouseenter', function () { bolinha.classList.add('ativo'); });
    cartao.addEventListener('mouseleave', function () { bolinha.classList.remove('ativo'); });
  });
  window.addEventListener('mousemove', function (evento) {
    // translate move a bolinha sem "empurrar" o resto da página
    bolinha.style.translate = evento.clientX + 'px ' + evento.clientY + 'px';
  });
}


// ============ 7. TRANSIÇÃO ENTRE PÁGINAS ============
// Ao clicar num link que leva para OUTRA página do site, seguramos a troca por meio segundo:
// a cortina laranja sobe e cobre a tela (classe "saindo"), e só depois o navegador troca de página.
// Na página nova, a cortina já começa cobrindo e sobe sozinha (isso é só CSS).
document.querySelectorAll('a[href]').forEach(function (link) {
  link.addEventListener('click', function (evento) {
    const destino = new URL(link.href, location.href);
    const mesmaPagina = destino.pathname === location.pathname;          // links como #contato
    const outroSite = destino.origin !== location.origin;               // Behance, Instagram...
    const novaAba = link.target === '_blank' || evento.metaKey || evento.ctrlKey || evento.shiftKey;
    if (mesmaPagina || outroSite || novaAba || menosMovimento) return;  // deixa o link agir normal

    evento.preventDefault();               // "espera aí, navegador"
    document.documentElement.classList.add('saindo');
    setTimeout(function () { location.href = link.href; }, 550);
  });
});

// Se a pessoa voltar com o botão "Voltar", o navegador pode mostrar a página guardada
// ainda coberta pela cortina. Aqui tiramos a classe para a página aparecer de novo.
window.addEventListener('pageshow', function (evento) {
  if (evento.persisted) document.documentElement.classList.remove('saindo');
});


// ============ 8. FILTROS DOS PROJETOS ============
// Cada botão tem data-filtro ("todos", "identidade", "manipulacao").
// Ao clicar: a grade some rapidinho, escondemos os cartões de outra categoria,
// atualizamos o contador ("04 projetos") e a grade volta.
const botoesFiltro = document.querySelectorAll('.filtro');
const grade = document.querySelector('.grade-projetos');
const contador = document.querySelector('.contador-projetos');

// ---- Mosaico: decide o tamanho de cada cartão visível ----
// Blocos de 4: grande, largo, pequeno, pequeno. Em blocos ímpares o grande vai para a direita.
// Se sobrar 1, 2 ou 3 cartões no fim, ajustamos para não ficar buraco:
//   sobra 1 → um grande sozinho
//   sobra 2 → dois grandes lado a lado
//   sobra 3 → um grande e dois largos empilhados
function montarMosaico() {
  if (!grade) return;
  const visiveis = [...grade.querySelectorAll('.cartao')].filter(function (c) { return !c.classList.contains('escondido'); });
  const total = visiveis.length;
  // Monta a lista de blocos. Cada bloco é uma lista de tamanhos.
  //   bloco normal (4 cartões): grande + largo + 2 pequenos
  //   se sobrar 1 cartão, o último bloco vira 5: grande + 4 pequenos (2 × 2 ao lado)
  //   se sobrarem 2: dois grandes lado a lado; se sobrarem 3: grande + 2 largos
  const blocos = [];
  let resto = total;
  while (resto > 0) {
    if (resto === 5) { blocos.push(['tam-grande', 'tam-pequeno', 'tam-pequeno', 'tam-pequeno', 'tam-pequeno']); resto -= 5; }
    else if (resto >= 4) { blocos.push(['tam-grande', 'tam-largo', 'tam-pequeno', 'tam-pequeno']); resto -= 4; }
    else if (resto === 3) { blocos.push(['tam-grande', 'tam-largo', 'tam-largo']); resto = 0; }
    else if (resto === 2) { blocos.push(['tam-grande', 'tam-grande']); resto = 0; }
    else { blocos.push(['tam-grande']); resto = 0; }
  }
  let i = 0;
  blocos.forEach(function (tamanhos, bloco) {
    tamanhos.forEach(function (tamanho) {
      const cartao = visiveis[i++];
      cartao.classList.remove('tam-grande', 'tam-largo', 'tam-pequeno', 'lado-direito');
      cartao.classList.add(tamanho);
      // o grande troca de lado a cada bloco (menos quando são 2 grandes lado a lado)
      if (tamanho === 'tam-grande' && bloco % 2 === 1 && tamanhos.length > 2) cartao.classList.add('lado-direito');
    });
  });
}
montarMosaico();

// Esconde o botão de uma categoria que ainda não tem nenhum projeto (ex.: "Social media").
botoesFiltro.forEach(function (botao) {
  const filtro = botao.dataset.filtro;
  if (filtro !== 'todos' && grade && !grade.querySelector('[data-categoria="' + filtro + '"]')) botao.hidden = true;
});

botoesFiltro.forEach(function (botao) {
  botao.addEventListener('click', function () {
    const filtro = botao.dataset.filtro;
    botoesFiltro.forEach(function (b) { b.setAttribute('aria-pressed', b === botao ? 'true' : 'false'); });

    function aplicar() {
      let visiveis = 0;
      grade.querySelectorAll('.cartao').forEach(function (cartao) {
        const mostra = filtro === 'todos' || cartao.dataset.categoria === filtro;
        cartao.classList.toggle('escondido', !mostra);
        if (mostra) visiveis++;
      });
      // padStart: transforma 4 em "04"
      if (contador) contador.textContent = String(visiveis).padStart(2, '0');
      const palavra = document.querySelector('.contador-palavra');
      if (palavra) palavra.textContent = visiveis === 1 ? 'projeto' : 'projetos';   // singular ou plural
      montarMosaico();
      grade.classList.remove('trocando');
    }

    if (menosMovimento) { aplicar(); return; }
    grade.classList.add('trocando');
    setTimeout(aplicar, 300);   // espera a grade sumir (0.3s no CSS) antes de trocar
  });
});

/* ============================================================
   9. FORMULÁRIO DE PEDIDO (pedir-servico.html)
   ============================================================
   Quando a pessoa envia, juntamos as respostas numa mensagem e abrimos o WhatsApp
   do Davi com ela já escrita (link wa.me?text=...). Nada é guardado no site.
   encodeURIComponent transforma o texto em algo que pode ir dentro de um link
   (espaços, acentos e quebras de linha viram códigos como %20 e %0A). */
(function () {
  const form = document.getElementById('form-pedido');
  if (!form) return;
  const aviso = document.getElementById('pedido-aviso');

  function mostrarErro(nome, mostrar) {
    const p = form.querySelector('[data-erro-para="' + nome + '"]');
    if (p) p.hidden = !mostrar;
  }

  form.addEventListener('submit', function (evento) {
    evento.preventDefault();                          // não deixa a página recarregar
    const nome = form.nome.value.trim();
    const marca = form.marca.value.trim();
    const detalhes = form.detalhes.value.trim();
    const servicos = [...form.querySelectorAll('input[name="servico"]:checked')].map(function (i) { return i.value; });
    const prazoMarcado = form.querySelector('input[name="prazo"]:checked');

    mostrarErro('nome', !nome);
    mostrarErro('servico', servicos.length === 0);
    if (!nome || servicos.length === 0) {
      (!nome ? form.nome : form.querySelector('input[name="servico"]')).focus();
      return;
    }

    const linhas = [
      'Olá, Davi! Vim pelo seu portfólio e gostaria de pedir um serviço.',
      '',
      'Nome: ' + nome
    ];
    if (marca) linhas.push('Marca: ' + marca);
    linhas.push('Serviços: ' + servicos.join(', '));
    if (prazoMarcado) linhas.push('Prazo: ' + prazoMarcado.value);
    if (detalhes) linhas.push('', 'Sobre o projeto: ' + detalhes);

    // Guarda o pedido no Formspree (se o endereço estiver preenchido). "keepalive" deixa o
    // envio terminar mesmo que o WhatsApp abra na mesma aba. Se falhar, o WhatsApp abre igual.
    if (form.dataset.endpoint) {
      fetch(form.dataset.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ nome: nome, marca: marca, servicos: servicos.join(', '), prazo: prazoMarcado ? prazoMarcado.value : '', detalhes: detalhes }),
        keepalive: true
      }).catch(function () {});
    }

    const url = 'https://wa.me/' + form.dataset.whatsapp + '?text=' + encodeURIComponent(linhas.join('\n'));
    const janela = window.open(url, '_blank', 'noopener');
    if (!janela) window.location.href = url;          // se o navegador bloquear a nova aba
    if (aviso) {
      aviso.hidden = false;
      aviso.textContent = 'Abrindo o WhatsApp… se nada abrir, toque em "Enviar pelo WhatsApp" de novo.';
    }
  });

  // some o aviso de erro assim que a pessoa corrige
  form.nome.addEventListener('input', function () { mostrarErro('nome', false); });
  form.addEventListener('change', function (e) { if (e.target.name === 'servico') mostrarErro('servico', false); });
})();

