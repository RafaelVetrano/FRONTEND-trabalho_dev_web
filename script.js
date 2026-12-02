// URL pública da API hospedada no Render (produção).
// Ao abrir o site localmente (localhost), usa a API local para desenvolvimento.
const API_PRODUCAO = 'https://eight41382-841631-eventos-academicos-api.onrender.com';
const API_LOCAL = 'http://localhost:3000';

const API_URL = ['localhost', '127.0.0.1'].includes(window.location.hostname)
  ? API_LOCAL
  : API_PRODUCAO;

const form = document.getElementById('form-evento');
const mensagem = document.getElementById('mensagem');
const btnSalvar = document.getElementById('btn-salvar');
const btnAtualizar = document.getElementById('btn-atualizar');
const lista = document.getElementById('lista-eventos');
const estadoLista = document.getElementById('estado-lista');

// "2026-11-20" (input date) -> "20/11/2026" (formato da tabela)
function paraDataBR(iso) {
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
}

function mostrarMensagem(texto, tipo) {
  mensagem.textContent = texto;
  mensagem.className = `mensagem ${tipo}`;
}

function criarItemEvento(evento) {
  const li = document.createElement('li');
  li.className = 'evento';

  const titulo = document.createElement('h3');
  titulo.textContent = evento.titulo;
  li.appendChild(titulo);

  if (evento.descricao) {
    const descricao = document.createElement('p');
    descricao.textContent = evento.descricao;
    li.appendChild(descricao);
  }

  const meta = document.createElement('div');
  meta.className = 'meta';
  const data = document.createElement('span');
  data.textContent = `📅 ${evento.data_evento}`;
  const local = document.createElement('span');
  local.textContent = `📍 ${evento.local}`;
  meta.append(data, local);
  li.appendChild(meta);

  return li;
}

async function carregarEventos() {
  estadoLista.textContent = 'Carregando eventos...';
  estadoLista.className = 'estado';
  try {
    const resposta = await fetch(`${API_URL}/eventos`);
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    const eventos = await resposta.json();

    lista.replaceChildren(...eventos.map(criarItemEvento));
    estadoLista.textContent = eventos.length ? '' : 'Nenhum evento cadastrado.';
  } catch (erro) {
    console.error(erro);
    lista.replaceChildren();
    estadoLista.textContent = 'Não foi possível carregar os eventos. A API pode estar iniciando, tente novamente em alguns segundos.';
    estadoLista.className = 'estado erro';
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const dados = new FormData(form);
  const titulo = dados.get('titulo').trim();
  const local = dados.get('local').trim();
  const data = dados.get('data_evento');

  if (!titulo || !local || !data) {
    mostrarMensagem('Preencha título, data e local.', 'erro');
    return;
  }

  const evento = {
    titulo,
    descricao: dados.get('descricao').trim(),
    data_evento: paraDataBR(data),
    local,
  };

  btnSalvar.disabled = true;
  mostrarMensagem('Salvando...', '');
  try {
    const resposta = await fetch(`${API_URL}/eventos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(evento),
    });
    const corpo = await resposta.json().catch(() => ({}));
    if (!resposta.ok) throw new Error(corpo.erro || `HTTP ${resposta.status}`);

    form.reset();
    mostrarMensagem('Evento cadastrado com sucesso!', 'sucesso');
    await carregarEventos();
  } catch (erro) {
    mostrarMensagem(`Erro ao cadastrar: ${erro.message}`, 'erro');
  } finally {
    btnSalvar.disabled = false;
  }
});

btnAtualizar.addEventListener('click', carregarEventos);

carregarEventos();
