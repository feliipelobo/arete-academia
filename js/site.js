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
  for (const el of document.querySelectorAll('[data-situacao]')) {
    el.dataset.aberta = aberta ? 'sim' : 'nao';
    el.textContent = aberta ? 'Aberta agora' : 'Fechada agora';
  }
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
  for (const el of document.querySelectorAll('[data-hora]')) el.textContent = texto;
}
atualizarSituacao();
setInterval(atualizarSituacao, 60000);

// Barra fixa: transparente sobre a capa, vidro escuro depois de rolar.
const topo = document.querySelector('.topo');
const botao = document.querySelector('.menu-botao');
const aoRolar = () => topo.classList.toggle('rolou', scrollY > 24);
addEventListener('scroll', aoRolar, { passive: true });
aoRolar();

// Destaca no menu a seção que está no meio da tela.
const links = [...document.querySelectorAll('.menu > a')];
const observador = new IntersectionObserver((entradas) => {
  for (const { isIntersecting, target } of entradas) {
    const link = links.find((l) => l.hash === `#${target.id}`);
    if (isIntersecting) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}, { rootMargin: '-45% 0px -55%' });
for (const link of links) observador.observe(document.querySelector(link.hash));

function abrirMenu(aberto) {
  topo.classList.toggle('aberto', aberto);
  document.body.classList.toggle('travado', aberto);
  for (const el of document.querySelectorAll('main, footer')) el.inert = aberto;
  botao.setAttribute('aria-expanded', aberto);
  botao.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
}
botao.addEventListener('click', () => abrirMenu(!topo.classList.contains('aberto')));
document.getElementById('menu').addEventListener('click', (e) => { if (e.target.closest('a')) abrirMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && topo.classList.contains('aberto')) { abrirMenu(false); botao.focus(); }
});
matchMedia('(min-width: 1101px)').addEventListener('change', () => abrirMenu(false));
