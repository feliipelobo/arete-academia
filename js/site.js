// Dados da academia: altere aqui o telefone e os horários do cartão da capa.
// (Os horários da tabela em "Onde fica" ficam no index.html.)
const TELEFONE = '5547992601304';
const HORARIOS = { // minutos desde a meia-noite; 0 = domingo
  1: [330, 1320], 2: [330, 1320], 3: [330, 1320], 4: [330, 1320], 5: [330, 1320],
  6: [480, 720],
};

for (const link of document.querySelectorAll('[data-zap]')) {
  link.href = `https://wa.me/${TELEFONE}?text=${encodeURIComponent(link.dataset.zap)}`;
  link.target = '_blank';
  link.rel = 'noopener';
}

const formatar = (m) => `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}`;

// Usa o fuso da academia, não o do visitante.
function agoraNaAcademia() {
  const partes = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
  }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  return {
    dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(partes.weekday),
    minutos: Number(partes.hour) * 60 + Number(partes.minute),
  };
}

function atualizarSituacao() {
  const { dia, minutos } = agoraNaAcademia();
  const horario = HORARIOS[dia];
  if (!horario) return; // domingo a confirmar: mantém o texto padrão do HTML
  const [abre, fecha] = horario;
  const aberta = minutos >= abre && minutos < fecha;
  const situacao = document.getElementById('situacao');
  situacao.dataset.aberta = aberta ? 'sim' : 'nao';
  situacao.textContent = aberta ? 'Aberta agora' : 'Fechada agora';
  let texto = `até as ${formatar(fecha)}`;
  if (!aberta) {
    if (minutos < abre) texto = `Abre às ${formatar(abre)}`;
    else {
      let d = 1;
      while (!HORARIOS[(dia + d) % 7]) d++;
      const proximo = (dia + d) % 7;
      texto = `Abre ${d === 1 ? 'amanhã' : 'segunda'} às ${formatar(HORARIOS[proximo][0])}`;
    }
  }
  document.getElementById('hora').textContent = texto;
}
atualizarSituacao();
setInterval(atualizarSituacao, 60000);

const barra = document.querySelector('.topo-barra');
const botao = document.querySelector('.menu-botao');
function abrirMenu(aberto) {
  barra.classList.toggle('menu-aberto', aberto);
  botao.setAttribute('aria-expanded', aberto);
  botao.textContent = aberto ? 'Fechar' : 'Menu';
}
botao.addEventListener('click', () => abrirMenu(!barra.classList.contains('menu-aberto')));
document.getElementById('menu').addEventListener('click', (e) => { if (e.target.closest('a')) abrirMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') abrirMenu(false); });
