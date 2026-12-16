/* =====================================================================
   Própolis Azul · Tradição à Mesa — main.js
   ÍNDICE: 1. Configuração · 2. Utilitários · 3. Animações de rolagem
           4. Menu · 5. FAQ · 6. CTA fixo · 7. Calculadora de CEP
   ===================================================================== */

/* ---------- 1. CONFIGURAÇÃO (edite aqui) ---------- */
const CONFIG = {
  whatsapp: 'https://wa.me/message/X4A2YK3BTU7PK1',
  preco1: 87,
  // Kit 1: um link do Mercado Pago por região (valor = R$ 87 + frete da região).
  // Kits 3 e 5 usam um link fixo, definido direto no index.html.
  linkKit1: {
    sudeste:  'https://mpago.la/SEU-LINK-KIT1-SUDESTE',
    sul:      'https://mpago.la/SEU-LINK-KIT1-SUL',
    centro:   'https://mpago.la/SEU-LINK-KIT1-CENTRO',
    nordeste: 'https://mpago.la/SEU-LINK-KIT1-NORDESTE',
    norte:    'https://mpago.la/SEU-LINK-KIT1-NORTE'
  },
  // ORIGEM DO ENVIO: Joinville/SC (CEP de postagem na faixa 89200-000 a 89239-999).
  // Os valores abaixo NÃO são cotados automaticamente: são valores fixos por região
  // e de EXEMPLO. Cote no site da transportadora (Correios, Melhor Envio etc.) usando
  // o CEP de Joinville como origem e o CEP de uma cidade grande de cada região como destino.
  // Ordem lógica a partir de SC: Sul < Sudeste < Centro-Oeste < Nordeste < Norte.
  zonas: {
    sul:      { nome: 'Sul',          frete: 16.9, prazo: '2 a 4' },
    sudeste:  { nome: 'Sudeste',      frete: 21.9, prazo: '3 a 6' },
    centro:   { nome: 'Centro-Oeste', frete: 27.9, prazo: '4 a 8' },
    nordeste: { nome: 'Nordeste',     frete: 32.9, prazo: '6 a 11' },
    norte:    { nome: 'Norte',        frete: 42.9, prazo: '8 a 14' }
  }
};

/* ---------- 2. UTILITÁRIOS ---------- */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const scrollBehavior = reduceMotion ? 'auto' : 'smooth';

// UF -> região de frete
const UF_ZONA = {};
[['sudeste', 'SP RJ MG ES'], ['sul', 'PR SC RS'], ['centro', 'DF GO MT MS TO'],
 ['nordeste', 'BA SE AL PE PB RN CE PI MA'], ['norte', 'AC AM AP PA RO RR']]
  .forEach(([zona, ufs]) => ufs.split(' ').forEach(uf => (UF_ZONA[uf] = zona)));
// Plano B (sem internet/ViaCEP): região pelo primeiro dígito do CEP
const DIGITO_ZONA = { 0: 'sudeste', 1: 'sudeste', 2: 'sudeste', 3: 'sudeste', 4: 'nordeste', 5: 'nordeste', 6: 'norte', 7: 'centro', 8: 'sul', 9: 'sul' };

/* ---------- 3. ANIMAÇÕES DE ROLAGEM ----------
   Roda imediatamente (script com defer): os blocos são ocultados antes do
   primeiro desenho e só aparecem quando entram na tela durante a rolagem. */
const REVEAL = 'ul.strip li,.story__text,.story__img,.prose>*,.cards .card,.tbl tr,.steps li,.alert,.cep,.offer,.guarantee>*,.faq__item';
if (!reduceMotion && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('js');
  const els = $$(REVEAL);
  els.forEach(el => el.classList.add('rv'));

  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    // Atraso escalonado entre irmãos (cards, itens da faixa, perguntas…)
    const irmaos = [...el.parentElement.children].filter(c => c.classList.contains('rv'));
    el.style.transitionDelay = Math.min(irmaos.indexOf(el) * 140, 560) + 'ms';
    el.classList.add('is-in');
    io.unobserve(el);
    // Ao terminar, devolve o elemento ao estilo normal (hover etc. sem atraso)
    setTimeout(() => { el.classList.remove('rv', 'is-in'); el.style.transitionDelay = ''; }, 2000);
  }), { threshold: 0, rootMargin: '0px 0px -18% 0px' }); // dispara com o item 18% acima da borda inferior
  els.forEach(el => io.observe(el));
}

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- 4. MENU E ROLAGEM SUAVE ---------- */
  const btn = $('.menu-btn'), nav = $('#nav');
  const setMenu = open => {
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    nav.classList.toggle('is-open', open);
  };
  btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    setMenu(false);
    const id = a.getAttribute('href'), alvo = id.length > 1 && $(id);
    if (!alvo) return;
    e.preventDefault();
    alvo.scrollIntoView({ behavior: scrollBehavior });
  }));

  /* ---------- 5. FAQ (um item aberto por vez) ---------- */
  const faq = $$('.faq__item');
  faq.forEach(item => $('.faq__q', item).addEventListener('click', () => {
    const abrir = !item.classList.contains('is-open');
    faq.forEach(i => { i.classList.remove('is-open'); $('.faq__q', i).setAttribute('aria-expanded', 'false'); });
    if (abrir) { item.classList.add('is-open'); $('.faq__q', item).setAttribute('aria-expanded', 'true'); }
  }));

  /* ---------- 6. CTA FIXO NO CELULAR ---------- */
  const barra = $('.sticky-cta');
  let passouHero = false, naOferta = false;
  const atualizaBarra = () => barra.classList.toggle('is-on', passouHero && !naOferta);
  new IntersectionObserver(([e]) => { passouHero = !e.isIntersecting; atualizaBarra(); }).observe($('.hero'));
  new IntersectionObserver(([e]) => { naOferta = e.isIntersecting; atualizaBarra(); }).observe($('#ofertas'));

  /* ---------- 7. CALCULADORA DE CEP ---------- */
  const form = $('#cep-form'), campo = $('#cep'), saida = $('#cep-out'), unidade1 = $('[data-kit="1"] [data-unit]');
  let calculo = null; // { cep, zona, z }

  const mostrar = (linhas, erro) => {
    saida.classList.toggle('is-err', !!erro);
    saida.replaceChildren(...[].concat(linhas).map(t => Object.assign(document.createElement('p'), { textContent: t })));
  };

  campo.addEventListener('input', () => { // máscara 00000-000
    const v = campo.value.replace(/\D/g, '').slice(0, 8);
    campo.value = v.length > 5 ? `${v.slice(0, 5)}-${v.slice(5)}` : v;
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const cep = campo.value.replace(/\D/g, '');
    if (cep.length !== 8) return mostrar('Digite um CEP com 8 números.', true);
    mostrar('Calculando…');

    let uf = '', cidade = '';
    try { // ViaCEP é opcional: se falhar, a região é deduzida pelo CEP
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 3500);
      const d = await (await fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal: ctl.signal })).json();
      clearTimeout(t);
      if (!d.erro) { uf = d.uf; cidade = d.localidade; }
    } catch (_) { /* segue com o plano B */ }

    const zona = UF_ZONA[uf] || DIGITO_ZONA[cep[0]], z = CONFIG.zonas[zona];
    calculo = { cep, zona, z };
    const total = money(CONFIG.preco1 + z.frete);
    mostrar([
      `Entrega para ${cidade ? `${cidade}/${uf}` : `região ${z.nome}`}: prazo estimado de ${z.prazo} dias úteis.`,
      `Kit 1 frasco: frete ${money(z.frete)} · total ${total}`,
      'Kits de 3 e 5 frascos: frete grátis.'
    ]);
    unidade1.textContent = `+ frete ${money(z.frete)} · total ${total}`;
  });

  // Botão "Comprar 1 frasco": exige CEP; abre o link da região ou, na falta dele, o WhatsApp
  $('[data-buy="1"]').addEventListener('click', () => {
    if (!calculo) {
      mostrar('Informe seu CEP para calcular o frete do kit de 1 frasco.', true);
      form.scrollIntoView({ block: 'center', behavior: scrollBehavior });
      campo.focus({ preventScroll: true });
      return;
    }
    const link = CONFIG.linkKit1[calculo.zona];
    if (link && !link.includes('SEU-LINK')) {
      window.open(link, '_blank', 'noopener');
    } else {
      mostrar(`Abrindo o WhatsApp. Informe: 1 frasco · CEP ${calculo.cep} · frete ${money(calculo.z.frete)}.`);
      window.open(CONFIG.whatsapp, '_blank', 'noopener');
    }
  });
});