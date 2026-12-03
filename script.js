const TELEFONE_WHATSAPP = '5511999999999'; // Substitua pelo número oficial da Padaria Canaã
const STORAGE_KEY = 'canaa_catalogo_v1';
const SENHA_STORAGE_KEY = 'canaa_equipe_hash_v1';

let PRECO_PAO_UNIDADE = 1.25;
let pontoPaoSelecionado = 'Dourado';
let qtdCustomPao = 5;

const TABELA_FRIOS_PADRAO = {
  mussarela: { nome: 'Queijo Mussarela Fatiado', preco100g: 4.49 },
  presunto: { nome: 'Presunto Cozido Fatiado', preco100g: 3.29 },
  mortadela: { nome: 'Mortadela Fatiada', preco100g: 2.99 }
};
let TABELA_FRIOS = JSON.parse(JSON.stringify(TABELA_FRIOS_PADRAO));
let frioSelecionado = 'mussarela';
let pesoFrioSelecionado = 200;

const CATEGORIAS = [
  { id: 'todos', nome: 'Todos os Itens' },
  { id: 'paes', nome: 'Pães & Salgados' },
  { id: 'bolos', nome: 'Bolos & Doces' },
  { id: 'frios', nome: 'Frios & Laticínios' },
  { id: 'mercado', nome: 'Mini-Mercado' }
];
let categoriaAtiva = 'todos';

const PRODUTOS_PADRAO = [
  {
    id: 'pao-de-queijo',
    nome: 'Pão de Queijo Mineiro (6 un.)',
    categoria: 'paes',
    descricao: 'Assado na hora, casquinha crocante por fora e macio por dentro.',
    preco: 18.00,
    desconto: 0,
    unidade: 'porção 6 un.',
    imagem: 'https://images.unsplash.com/photo-1598142982901-df6cec10ae35?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'bisnaguinha-artesanal',
    nome: 'Bisnaguinha Caseira (Pacote 300g)',
    categoria: 'paes',
    descricao: 'Massa leve e levemente adocicada, ideal para o café das crianças.',
    preco: 9.50,
    desconto: 0,
    unidade: 'pacote',
    imagem: 'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'bolo-cenoura',
    nome: 'Bolo de Cenoura com Chocolate',
    categoria: 'bolos',
    descricao: 'Massa fofinha com cobertura generosa de brigadeiro caseiro.',
    preco: 26.00,
    desconto: 0,
    unidade: 'bolo inteiro',
    imagem: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'bolo-fuba',
    nome: 'Bolo de Fubá Cremoso',
    categoria: 'bolos',
    descricao: 'Receita tradicional de padaria, perfeito para acompanhar café coado.',
    preco: 22.00,
    desconto: 0,
    unidade: 'bolo inteiro',
    imagem: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'requeijao-cremoso',
    nome: 'Requeijão Cremoso Tradicional 200g',
    categoria: 'frios',
    descricao: 'Cremoso e suave para passar no pão francês quentinho.',
    preco: 8.90,
    desconto: 0,
    unidade: 'copo 200g',
    imagem: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'leite-integral',
    nome: 'Leite Integral Caixa 1 Litro',
    categoria: 'mercado',
    descricao: 'Item essencial do mini-mercado sempre disponível gelado ou natural.',
    preco: 5.49,
    desconto: 0,
    unidade: '1L',
    imagem: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'cafe-torrado',
    nome: 'Café Torrado e Moído 500g',
    categoria: 'mercado',
    descricao: 'Torra tradicional encorpada para passar na hora.',
    preco: 17.90,
    desconto: 0,
    unidade: 'pacote 500g',
    imagem: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'ovos-brancos',
    nome: 'Ovos Brancos Selecionados (Dúzia)',
    categoria: 'mercado',
    descricao: 'Cartela com 12 ovos frescos selecionados.',
    preco: 11.50,
    desconto: 0,
    unidade: '12 un.',
    imagem: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'coxinha-frango',
    nome: 'Coxinha de Frango com Catupiry',
    categoria: 'paes',
    descricao: 'Massa dourada sequinha e recheio bem temperado.',
    preco: 7.50,
    desconto: 0,
    unidade: 'unidade',
    imagem: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=700&q=80'
  }
];

let PRODUTOS = JSON.parse(JSON.stringify(PRODUTOS_PADRAO));
let sacola = [];
let sessaoEquipeLiberada = false;

// --- CRIPTOGRAFIA SIMPLES DA SENHA ---
async function gerarHashSenha(texto) {
  if (window.crypto && window.crypto.subtle) {
    const dados = new TextEncoder().encode('canaa_maua_salt_' + texto);
    const hashBuffer = await crypto.subtle.digest('SHA-256', dados);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return btoa('canaa_maua_salt_' + texto);
}

// --- PERSISTÊNCIA LOCAL ---
function carregarDadosSalvos() {
  try {
    const salvo = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!salvo) return;
    if (typeof salvo.precoPao === 'number' && salvo.precoPao > 0) {
      PRECO_PAO_UNIDADE = salvo.precoPao;
    }
    if (salvo.frios) {
      TABELA_FRIOS = salvo.frios;
    }
    if (Array.isArray(salvo.produtos)) {
      PRODUTOS = salvo.produtos;
    }
  } catch (e) {
    console.warn('Não foi possível carregar dados salvos:', e);
  }
}

function salvarDadosLocais() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      precoPao: PRECO_PAO_UNIDADE,
      frios: TABELA_FRIOS,
      produtos: PRODUTOS
    }));
  } catch (e) {
    console.warn('Erro ao salvar no navegador:', e);
  }
}

function formatarMoeda(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function calcularPrecoFinal(prod) {
  const desc = Number(prod.desconto) || 0;
  if (desc <= 0) return prod.preco;
  return Math.round(prod.preco * (1 - desc / 100) * 100) / 100;
}

function gerarImagemFallback(titulo, subtitulo) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
    <rect width="800" height="500" fill="#F3EFEA"/>
    <text x="50%" y="46%" dominant-baseline="middle" text-anchor="middle" fill="#7E1919" font-family="Georgia, serif" font-size="34" font-weight="bold">${titulo}</text>
    <text x="50%" y="56%" dominant-baseline="middle" text-anchor="middle" fill="#686058" font-family="sans-serif" font-size="18">${subtitulo}</text>
  </svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

function mostrarToast(mensagem) {
  const toast = document.getElementById('toastAviso');
  if (!toast) return;
  toast.textContent = mensagem;
  toast.classList.remove('opacity-0');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => toast.classList.add('opacity-0'), 2400);
}

// --- BALCÃO DE PÃES ---
function atualizarDisplayPao() {
  const elUn = document.getElementById('precoPaoUnidadeDisplay');
  if (elUn) elUn.textContent = formatarMoeda(PRECO_PAO_UNIDADE);
  document.getElementById('qtdCustomPaoDisplay').textContent = qtdCustomPao;
  document.getElementById('qtdBotaoPaoLabel').textContent = `${qtdCustomPao} ${qtdCustomPao === 1 ? 'pão' : 'pães'}`;
  document.getElementById('valorBotaoPaoLabel').textContent = formatarMoeda(qtdCustomPao * PRECO_PAO_UNIDADE);
}

function selecionarPontoPao(ponto, botao) {
  pontoPaoSelecionado = ponto;
  document.querySelectorAll('.btn-ponto').forEach((btn) => {
    btn.className = 'btn-ponto btn-tatil py-2.5 px-3 rounded-lg text-xs font-semibold bg-papel border border-borda text-espresso hover:border-trigo cursor-pointer';
  });
  botao.className = 'btn-ponto btn-tatil py-2.5 px-3 rounded-lg text-xs font-bold bg-espresso text-white cursor-pointer';
}

function alterarQtdCustomPao(delta) {
  qtdCustomPao = Math.max(1, Math.min(50, qtdCustomPao + delta));
  atualizarDisplayPao();
}

function adicionarPaes(quantidade) {
  const id = `pao-frances-${pontoPaoSelecionado.toLowerCase()}`;
  adicionarItemSacola({
    id,
    nome: `Pão Francês (${pontoPaoSelecionado})`,
    preco: PRECO_PAO_UNIDADE,
    quantidade
  });
}

function adicionarPaesCustom() {
  adicionarPaes(qtdCustomPao);
}

// --- BALCÃO DE FRIOS (por 100g) ---
function formatarPeso(gramas) {
  return gramas >= 1000 ? `${gramas / 1000} kg` : `${gramas}g`;
}

function calcularPorcaoFrio(info, gramas) {
  return Math.round(info.preco100g * gramas) / 100;
}

function atualizarCalculoFrio() {
  const info = TABELA_FRIOS[frioSelecionado];
  document.getElementById('precoKgFrioDisplay').textContent = formatarMoeda(info.preco100g);
  document.getElementById('valorPorcaoFrioDisplay').textContent =
    formatarMoeda(calcularPorcaoFrio(info, pesoFrioSelecionado));
}

function selecionarFrio(tipo, botao) {
  frioSelecionado = tipo;
  document.querySelectorAll('.btn-frio').forEach((btn) => {
    btn.className = 'btn-frio btn-tatil py-2.5 px-2.5 rounded-lg text-xs font-semibold bg-papel border border-borda text-espresso hover:border-trigo cursor-pointer';
  });
  botao.className = 'btn-frio btn-tatil py-2.5 px-2.5 rounded-lg text-xs font-bold bg-espresso text-white cursor-pointer';
  atualizarCalculoFrio();
}

function selecionarPeso(gramas, botao) {
  pesoFrioSelecionado = gramas;
  document.querySelectorAll('.btn-peso').forEach((btn) => {
    btn.className = 'btn-peso btn-tatil py-2.5 rounded-lg text-xs font-semibold bg-papel border border-borda text-espresso cursor-pointer';
  });
  botao.className = 'btn-peso btn-tatil py-2.5 rounded-lg text-xs font-bold bg-trigoSuave border border-trigo text-espresso cursor-pointer';
  atualizarCalculoFrio();
}

function adicionarFrioSacola() {
  const info = TABELA_FRIOS[frioSelecionado];
  adicionarItemSacola({
    id: `frio-${frioSelecionado}-${pesoFrioSelecionado}`,
    nome: `${info.nome} (${formatarPeso(pesoFrioSelecionado)})`,
    preco: calcularPorcaoFrio(info, pesoFrioSelecionado),
    quantidade: 1
  });
}

// --- VITRINE & FILTROS ---
function renderizarFiltros() {
  const barra = document.getElementById('barraFiltros');
  barra.innerHTML = CATEGORIAS.map((cat) => {
    const ativo = cat.id === categoriaAtiva;
    const classes = ativo
      ? 'bg-espresso text-white border-espresso font-bold'
      : 'bg-creme text-espresso border-borda hover:border-trigo font-semibold';
    return `<button type="button" onclick="filtrarPorCategoria('${cat.id}')" class="btn-tatil shrink-0 px-4 py-2 rounded-full border text-xs cursor-pointer ${classes}">${cat.nome}</button>`;
  }).join('');
}

function filtrarPorCategoria(catId) {
  categoriaAtiva = catId;
  renderizarFiltros();
  renderizarVitrine();
}

function limparBusca() {
  document.getElementById('campoBusca').value = '';
  renderizarVitrine();
}

function renderizarVitrine() {
  const termo = document.getElementById('campoBusca').value.trim().toLowerCase();
  const btnLimpar = document.getElementById('btnLimparBusca');
  btnLimpar.classList.toggle('hidden', termo.length === 0);

  const filtrados = PRODUTOS.filter((p) => {
    const bateCategoria = categoriaAtiva === 'todos' || p.categoria === categoriaAtiva;
    const bateTexto = !termo || p.nome.toLowerCase().includes(termo) || p.descricao.toLowerCase().includes(termo);
    return bateCategoria && bateTexto;
  });

  const grade = document.getElementById('gradeProdutos');
  if (filtrados.length === 0) {
    grade.innerHTML = `
      <div class="col-span-full text-center py-12 bg-creme rounded-2xl border border-borda space-y-2">
        <p class="font-serif text-xl font-bold text-espresso">Nenhum item encontrado</p>
        <p class="text-xs text-argila">Tente buscar outro nome ou limpe o filtro.</p>
      </div>`;
    return;
  }

  grade.innerHTML = filtrados.map((prod) => {
    const desc = Number(prod.desconto) || 0;
    const precoFinal = calcularPrecoFinal(prod);
    const imgSrc = prod.imagem || gerarImagemFallback(prod.nome, 'Padaria Canaã');

    return `
      <article class="card-produto rounded-2xl overflow-hidden flex flex-col justify-between relative">
        ${desc > 0 ? `<span class="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full bg-bordo text-white text-[10px] font-extrabold uppercase tracking-wider shadow-sm">-${desc}% OFF</span>` : ''}
        <div>
          <div class="aspect-[16/10] bg-creme overflow-hidden">
            <img
              src="${imgSrc}"
              alt="${prod.nome}"
              loading="lazy"
              onerror="this.onerror=null; this.src=gerarImagemFallback('${prod.nome}', 'Padaria Canaã');"
              class="foto-produto w-full h-full object-cover"
            />
          </div>
          <div class="p-5 space-y-2">
            <span class="text-[10px] font-extrabold uppercase tracking-wider text-trigo">${prod.unidade}</span>
            <h3 class="font-serif text-lg font-bold text-espresso leading-snug">${prod.nome}</h3>
            <p class="text-xs text-argila leading-relaxed">${prod.descricao}</p>
          </div>
        </div>
        <div class="px-5 pb-5 pt-2 flex items-center justify-between gap-3 border-t border-borda/60">
          <div>
            ${desc > 0 ? `<span class="block text-[11px] text-argila line-through">${formatarMoeda(prod.preco)}</span>` : ''}
            <strong class="font-serif text-lg font-bold ${desc > 0 ? 'text-salvia' : 'text-bordo'}">${formatarMoeda(precoFinal)}</strong>
          </div>
          <button
            type="button"
            onclick="adicionarProdutoVitrine('${prod.id}')"
            class="btn-brilho px-4 py-2 rounded-lg bg-espresso hover:bg-bordo text-white text-xs font-bold cursor-pointer"
          >
            + Sacola
          </button>
        </div>
      </article>
    `;
  }).join('');
}

function adicionarProdutoVitrine(id) {
  const prod = PRODUTOS.find((p) => p.id === id);
  if (!prod) return;
  const precoFinal = calcularPrecoFinal(prod);
  const desc = Number(prod.desconto) || 0;
  const nomeItem = desc > 0 ? `${prod.nome} (-${desc}%)` : prod.nome;
  adicionarItemSacola({ id: prod.id, nome: nomeItem, preco: precoFinal, quantidade: 1 });
}

// --- SACOLA ---
function adicionarItemSacola({ id, nome, preco, quantidade }) {
  const existente = sacola.find((item) => item.id === id);
  if (existente) {
    existente.quantidade += quantidade;
    existente.preco = preco;
    existente.nome = nome;
  } else {
    sacola.push({ id, nome, preco, quantidade });
  }
  atualizarSacolaUI();
  mostrarToast(`Adicionado: ${quantidade}x ${nome}`);
}

function alterarQtdSacola(id, delta) {
  const idx = sacola.findIndex((item) => item.id === id);
  if (idx === -1) return;
  sacola[idx].quantidade += delta;
  if (sacola[idx].quantidade <= 0) {
    sacola.splice(idx, 1);
  }
  atualizarSacolaUI();
}

function atualizarSacolaUI() {
  const totalItens = sacola.reduce((acc, item) => acc + item.quantidade, 0);
  const totalValor = sacola.reduce((acc, item) => acc + item.preco * item.quantidade, 0);

  document.getElementById('contadorSacolaTopo').textContent = totalItens;
  document.getElementById('totalSacolaDisplay').textContent = formatarMoeda(totalValor);
  document.getElementById('resumoMobileSacola').textContent =
    `${totalItens} ${totalItens === 1 ? 'item' : 'itens'} • ${formatarMoeda(totalValor)}`;

  const lista = document.getElementById('listaItensSacola');
  if (sacola.length === 0) {
    lista.innerHTML = `
      <div class="text-center py-14 space-y-2">
        <p class="font-serif text-lg font-bold text-espresso">Sua sacola está vazia</p>
        <p class="text-xs text-argila">Adicione pães quentinhos, frios fatiados ou itens do mini-mercado.</p>
      </div>`;
    return;
  }

  lista.innerHTML = sacola.map((item) => `
    <div class="p-3.5 rounded-xl bg-creme border border-borda flex items-center justify-between gap-3">
      <div class="min-w-0">
        <strong class="block text-xs sm:text-sm font-bold text-espresso truncate">${item.nome}</strong>
        <span class="text-xs text-argila">${formatarMoeda(item.preco)} un. • Subtotal: <strong class="text-bordo">${formatarMoeda(item.preco * item.quantidade)}</strong></span>
      </div>
      <div class="inline-flex items-center rounded-lg bg-papel border border-borda shrink-0">
        <button type="button" onclick="alterarQtdSacola('${item.id}', -1)" class="w-7 h-7 font-bold text-espresso cursor-pointer">-</button>
        <span class="w-7 text-center text-xs font-extrabold">${item.quantidade}</span>
        <button type="button" onclick="alterarQtdSacola('${item.id}', 1)" class="w-7 h-7 font-bold text-espresso cursor-pointer">+</button>
      </div>
    </div>
  `).join('');
}

function abrirSacola() {
  document.getElementById('overlaySacola').classList.remove('hidden');
  const gaveta = document.getElementById('gavetaSacola');
  gaveta.classList.remove('gaveta-oculta');
  gaveta.classList.add('gaveta-visivel');
}

function fecharSacola() {
  document.getElementById('overlaySacola').classList.add('hidden');
  const gaveta = document.getElementById('gavetaSacola');
  gaveta.classList.remove('gaveta-visivel');
  gaveta.classList.add('gaveta-oculta');
}

// --- AUTENTICAÇÃO E PAINEL RESTRITO DA EQUIPE (CLICAR E SEGURAR) ---
function configurarPressionarESegurar(elemento, callback, tempoMs = 1500) {
  if (!elemento) return;
  let timer = null;
  let ativadoPorSegurar = false;

  const iniciar = (e) => {
    if (e.type === 'mousedown' && e.button !== 0) return;
    ativadoPorSegurar = false;
    clearTimeout(timer);
    timer = setTimeout(() => {
      ativadoPorSegurar = true;
      callback();
    }, tempoMs);
  };

  const cancelar = () => {
    clearTimeout(timer);
  };

  elemento.addEventListener('mousedown', iniciar);
  elemento.addEventListener('touchstart', iniciar, { passive: true });

  ['mouseup', 'mouseleave', 'touchend', 'touchcancel', 'touchmove'].forEach((ev) => {
    elemento.addEventListener(ev, cancelar);
  });

  // Evita que o link role a página para o topo logo após segurar para abrir o painel
  elemento.addEventListener('click', (e) => {
    if (ativadoPorSegurar) {
      e.preventDefault();
      e.stopPropagation();
      ativadoPorSegurar = false;
    }
  });
}

function solicitarAcessoEquipe() {
  if (sessaoEquipeLiberada) {
    abrirConteudoPainelGerente();
    return;
  }

  const hashSalvo = localStorage.getItem(SENHA_STORAGE_KEY);
  const modalAuth = document.getElementById('modalAuthGerente');
  const formCriar = document.getElementById('formCriarSenhaGerente');
  const formLogin = document.getElementById('formLoginGerente');
  const titulo = document.getElementById('tituloAuthGerente');

  formCriar.reset();
  formLogin.reset();

  if (!hashSalvo) {
    titulo.textContent = 'Criar Senha da Padaria';
    formCriar.classList.remove('hidden');
    formLogin.classList.add('hidden');
  } else {
    titulo.textContent = 'Área Exclusiva da Padaria';
    formCriar.classList.add('hidden');
    formLogin.classList.remove('hidden');
  }

  modalAuth.classList.remove('hidden');
  modalAuth.classList.add('flex');
}

function fecharAuthGerente() {
  const modalAuth = document.getElementById('modalAuthGerente');
  modalAuth.classList.add('hidden');
  modalAuth.classList.remove('flex');
}

async function criarSenhaGerente(event) {
  event.preventDefault();
  const s1 = document.getElementById('novaSenhaGerenteInput').value;
  const s2 = document.getElementById('confirmaSenhaGerenteInput').value;

  if (s1.length < 4) {
    mostrarToast('A senha deve ter pelo menos 4 caracteres.');
    return;
  }
  if (s1 !== s2) {
    mostrarToast('As senhas não coincidem.');
    return;
  }

  const hash = await gerarHashSenha(s1);
  localStorage.setItem(SENHA_STORAGE_KEY, hash);
  sessaoEquipeLiberada = true;
  fecharAuthGerente();
  abrirConteudoPainelGerente();
  mostrarToast('Senha criada com sucesso!');
}

async function validarSenhaGerente(event) {
  event.preventDefault();
  const digitada = document.getElementById('senhaLoginGerenteInput').value;
  const hashSalvo = localStorage.getItem(SENHA_STORAGE_KEY);
  const hashDigitada = await gerarHashSenha(digitada);

  if (!hashSalvo || hashDigitada !== hashSalvo) {
    mostrarToast('Senha incorreta. Acesso negado.');
    document.getElementById('senhaLoginGerenteInput').value = '';
    return;
  }

  sessaoEquipeLiberada = true;
  fecharAuthGerente();
  abrirConteudoPainelGerente();
}

function abrirConteudoPainelGerente() {
  if (!sessaoEquipeLiberada) {
    solicitarAcessoEquipe();
    return;
  }

  document.getElementById('adminPrecoPao').value = PRECO_PAO_UNIDADE.toFixed(2);
  document.getElementById('adminPrecoMussarela').value = TABELA_FRIOS.mussarela.preco100g.toFixed(2);
  document.getElementById('adminPrecoPresunto').value = TABELA_FRIOS.presunto.preco100g.toFixed(2);
  document.getElementById('adminPrecoMortadela').value = TABELA_FRIOS.mortadela.preco100g.toFixed(2);
  document.getElementById('boxTrocaSenha').classList.add('hidden');

  renderizarListaAdminProdutos();

  const modal = document.getElementById('modalGerente');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function fecharPainelGerente() {
  sessaoEquipeLiberada = false;
  const modal = document.getElementById('modalGerente');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function abrirTrocaSenhaGerente() {
  if (!sessaoEquipeLiberada) return;
  const box = document.getElementById('boxTrocaSenha');
  box.reset();
  box.classList.toggle('hidden');
}

async function salvarNovaSenhaGerente(event) {
  event.preventDefault();
  if (!sessaoEquipeLiberada) return;

  const atual = document.getElementById('trocaSenhaAtual').value;
  const nova = document.getElementById('trocaSenhaNova').value;
  const hashSalvo = localStorage.getItem(SENHA_STORAGE_KEY);
  const hashAtual = await gerarHashSenha(atual);

  if (hashAtual !== hashSalvo) {
    mostrarToast('A senha atual está incorreta.');
    return;
  }
  if (nova.length < 4) {
    mostrarToast('A nova senha deve ter no mínimo 4 caracteres.');
    return;
  }

  const novoHash = await gerarHashSenha(nova);
  localStorage.setItem(SENHA_STORAGE_KEY, novoHash);
  document.getElementById('boxTrocaSenha').classList.add('hidden');
  mostrarToast('Senha da padaria alterada com sucesso!');
}

function salvarPrecosBalcaoAdmin() {
  if (!sessaoEquipeLiberada) return;
  const pao = parseFloat(document.getElementById('adminPrecoPao').value);
  const muss = parseFloat(document.getElementById('adminPrecoMussarela').value);
  const pres = parseFloat(document.getElementById('adminPrecoPresunto').value);
  const mort = parseFloat(document.getElementById('adminPrecoMortadela').value);

  if (pao > 0) PRECO_PAO_UNIDADE = pao;
  if (muss > 0) TABELA_FRIOS.mussarela.preco100g = muss;
  if (pres > 0) TABELA_FRIOS.presunto.preco100g = pres;
  if (mort > 0) TABELA_FRIOS.mortadela.preco100g = mort;

  salvarDadosLocais();
  atualizarDisplayPao();
  atualizarCalculoFrio();
  mostrarToast('Preços do balcão atualizados!');
}

function renderizarListaAdminProdutos() {
  const container = document.getElementById('listaAdminProdutos');
  if (!container) return;

  container.innerHTML = PRODUTOS.map((prod) => {
    const desc = Number(prod.desconto) || 0;
    const precoFinal = calcularPrecoFinal(prod);
    return `
      <div class="p-3.5 rounded-xl bg-creme border border-borda flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="min-w-0 flex-1">
          <strong class="block text-xs sm:text-sm font-bold text-espresso truncate">${prod.nome}</strong>
          <span class="text-[11px] text-argila">
            ${prod.unidade} • Final: <strong class="text-bordo">${formatarMoeda(precoFinal)}</strong>
            ${desc > 0 ? `<span class="text-salvia font-bold">(${desc}% OFF)</span>` : ''}
          </span>
        </div>

        <div class="flex items-center gap-2 shrink-0 flex-wrap">
          <div class="w-24">
            <label class="block text-[9px] font-bold uppercase text-argila">Preço (R$)</label>
            <input
              type="number"
              step="0.01"
              min="0.10"
              value="${prod.preco.toFixed(2)}"
              onchange="atualizarProdutoAdmin('${prod.id}', 'preco', this.value)"
              class="w-full px-2 py-1.5 rounded-lg bg-papel border border-borda text-xs font-bold text-espresso"
            />
          </div>
          <div class="w-20">
            <label class="block text-[9px] font-bold uppercase text-argila">Desc. (%)</label>
            <input
              type="number"
              step="1"
              min="0"
              max="90"
              value="${desc}"
              onchange="atualizarProdutoAdmin('${prod.id}', 'desconto', this.value)"
              class="w-full px-2 py-1.5 rounded-lg bg-papel border border-borda text-xs font-bold text-salvia"
            />
          </div>
          <button
            type="button"
            onclick="removerProdutoAdmin('${prod.id}')"
            title="Remover produto"
            class="mt-3.5 px-2.5 py-1.5 rounded-lg bg-papel border border-borda hover:bg-bordo hover:text-white hover:border-bordo text-xs font-bold text-bordo transition-colors cursor-pointer"
          >
            Remover
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function atualizarProdutoAdmin(id, campo, valor) {
  if (!sessaoEquipeLiberada) return;
  const prod = PRODUTOS.find((p) => p.id === id);
  if (!prod) return;

  if (campo === 'preco') {
    const novoPreco = parseFloat(valor);
    if (!isNaN(novoPreco) && novoPreco > 0) {
      prod.preco = novoPreco;
    }
  } else if (campo === 'desconto') {
    const novoDesc = parseInt(valor, 10);
    prod.desconto = isNaN(novoDesc) ? 0 : Math.max(0, Math.min(90, novoDesc));
  }

  salvarDadosLocais();
  renderizarVitrine();
  renderizarListaAdminProdutos();
  mostrarToast(`Atualizado: ${prod.nome}`);
}

function adicionarNovoProdutoAdmin(event) {
  event.preventDefault();
  if (!sessaoEquipeLiberada) return;

  const nome = document.getElementById('novoProdNome').value.trim();
  const categoria = document.getElementById('novoProdCategoria').value;
  const preco = parseFloat(document.getElementById('novoProdPreco').value);
  const desconto = parseInt(document.getElementById('novoProdDesconto').value, 10) || 0;
  const unidade = document.getElementById('novoProdUnidade').value.trim();
  const descricao = document.getElementById('novoProdDesc').value.trim();
  const imagem = document.getElementById('novoProdImg').value.trim();

  if (!nome || isNaN(preco) || preco <= 0) return;

  PRODUTOS.unshift({
    id: 'prod-' + Date.now(),
    nome,
    categoria,
    descricao,
    preco,
    desconto: Math.max(0, Math.min(90, desconto)),
    unidade,
    imagem
  });

  salvarDadosLocais();
  renderizarVitrine();
  renderizarListaAdminProdutos();
  event.target.reset();
  mostrarToast(`Produto "${nome}" adicionado!`);
}

function removerProdutoAdmin(id) {
  if (!sessaoEquipeLiberada) return;
  const idx = PRODUTOS.findIndex((p) => p.id === id);
  if (idx === -1) return;
  const removido = PRODUTOS[idx].nome;
  PRODUTOS.splice(idx, 1);

  salvarDadosLocais();
  renderizarVitrine();
  renderizarListaAdminProdutos();
  mostrarToast(`Removido: ${removido}`);
}

function resetarCatalogoPadrao() {
  if (!sessaoEquipeLiberada) return;
  if (!confirm('Deseja restaurar todos os preços e produtos originais?')) return;
  localStorage.removeItem(STORAGE_KEY);
  PRECO_PAO_UNIDADE = 1.25;
  TABELA_FRIOS = JSON.parse(JSON.stringify(TABELA_FRIOS_PADRAO));
  PRODUTOS = JSON.parse(JSON.stringify(PRODUTOS_PADRAO));

  atualizarDisplayPao();
  atualizarCalculoFrio();
  renderizarVitrine();
  abrirConteudoPainelGerente();
  mostrarToast('Catálogo original restaurado.');
}

// --- WHATSAPP ---
function abrirWhatsAppDireto() {
  const msg = encodeURIComponent('Olá, Padaria Canaã! Gostaria de fazer um pedido.');
  window.open(`https://wa.me/${TELEFONE_WHATSAPP}?text=${msg}`, '_blank');
}

function finalizarPedidoWhatsApp() {
  if (sacola.length === 0) {
    mostrarToast('Adicione pelo menos 1 item antes de enviar.');
    return;
  }
  const cliente = document.getElementById('nomeClienteSacola').value.trim() || 'Cliente';
  const entrega = document.getElementById('tipoEntregaSacola').value;
  const totalValor = sacola.reduce((acc, item) => acc + item.preco * item.quantidade, 0);

  const linhasItens = sacola
    .map((i) => `• ${i.quantidade}x ${i.nome} — ${formatarMoeda(i.preco * i.quantidade)}`)
    .join('\n');

  const texto = `Olá, *Padaria e Mini-Mercado Canaã*!\nGostaria de fazer o seguinte pedido:\n\n${linhasItens}\n\n*Total estimado:* ${formatarMoeda(totalValor)}\n*Cliente:* ${cliente}\n*Modalidade:* ${entrega}`;
  window.open(`https://wa.me/${TELEFONE_WHATSAPP}?text=${encodeURIComponent(texto)}`, '_blank');
}

function enviarEncomendaWhatsApp(event) {
  event.preventDefault();
  const sabor = document.getElementById('encSabor').value;
  const quando = document.getElementById('encQuando').value.trim();
  const cliente = document.getElementById('encCliente').value.trim();
  const obs = document.getElementById('encObs').value.trim();

  let texto = `Olá, *Padaria Canaã*! Gostaria de solicitar uma *encomenda*:\n\n• *Item:* ${sabor}\n• *Para:* ${quando}\n• *Nome:* ${cliente}`;
  if (obs) texto += `\n• *Observação:* ${obs}`;

  window.open(`https://wa.me/${TELEFONE_WHATSAPP}?text=${encodeURIComponent(texto)}`, '_blank');
}

// --- MODAL PREÇOS & EFEITOS DE SCROLL ---
function abrirPainelBalcao() {
  const modal = document.getElementById('modalBalcao');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function fecharPainelBalcao() {
  const modal = document.getElementById('modalBalcao');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
  carregarDadosSalvos();
  document.getElementById('anoAtual').textContent = new Date().getFullYear();
  atualizarDisplayPao();
  renderizarFiltros();
  renderizarVitrine();
  atualizarSacolaUI();
  atualizarCalculoFrio();

  // Ativa o acesso restrito ao clicar e segurar por 1,5s no emblema do topo ou no nome do rodapé
  configurarPressionarESegurar(document.getElementById('emblemaLogoCanaa'), solicitarAcessoEquipe, 1500);
  configurarPressionarESegurar(document.getElementById('gatilhoEquipeRodape'), solicitarAcessoEquipe, 1500);

  const cabecalho = document.getElementById('cabecalhoPrincipal');
  window.addEventListener('scroll', () => {
    cabecalho.classList.toggle('rolado', window.scrollY > 20);
  }, { passive: true });

  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add('visivel');
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.revelar').forEach((el) => observador.observe(el));
});