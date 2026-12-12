/*  convites.js — tela "Convidar professor"
    Precisa de js/auth.js e js/usuarios.js carregados antes.
    Só professores logados chegam aqui (a página se protege no <head>).
*/
const form = document.getElementById('conviteForm');
const emailInput = document.getElementById('emailConvidado');
const validadeSelect = document.getElementById('validade');
const emailError = document.getElementById('emailError');
const feedback = document.getElementById('feedback');
const btn = document.getElementById('btnGerar');
const resultado = document.getElementById('resultado');
const linkInput = document.getElementById('linkConvite');
const btnCopiar = document.getElementById('btnCopiar');
const validadeTexto = document.getElementById('validadeTexto');

// ===== MODO DE TESTE =====
// true  = o convite é criado no navegador (js/usuarios.js). Só para o protótipo.
// false = o convite é pedido ao servidor. DEIXE false QUANDO O SITE FOR PARA O AR.
const MODO_TESTE = true;

function mostrarFeedback(msg, tipo) {
  feedback.textContent = msg;
  feedback.className = 'form-feedback ' + tipo;
}

// Devolve { codigo } nos dois modos
async function gerarConvite({ email, validadeDias }) {
  if (MODO_TESTE) {
    return Usuarios.criarConvite({ email, validadeDias });
  }

  // ===== TROQUE PELA URL DO SEU BACK-END =====
  // O servidor precisa confirmar que quem chama esta rota é professor.
  const resposta = await fetch('/api/convites', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cargo: 'professor', email: email || undefined, validadeDias })
  });

  if (resposta.status === 401 || resposta.status === 403) {
    throw new Error('Apenas professores podem gerar convites. Faça login novamente.');
  }
  if (!resposta.ok) {
    const dados = await resposta.json().catch(() => ({}));
    throw new Error(dados.mensagem || 'Não foi possível gerar o convite.');
  }
  return resposta.json();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  feedback.className = 'form-feedback';
  resultado.classList.remove('show');
  emailError.textContent = '';
  emailInput.classList.remove('invalid');

  // O e-mail é opcional: se preenchido, o convite só funciona para ele
  const email = emailInput.value.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    emailError.textContent = 'E-mail inválido.';
    emailInput.classList.add('invalid');
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Gerando...';

  try {
    const dias = Number(validadeSelect.value);
    const convite = await gerarConvite({ email, validadeDias: dias });

    // o link aponta para o cadastro.html, no mesmo lugar onde está este site
    linkInput.value = Auth.url('cadastro.html') + '?convite=' + encodeURIComponent(convite.codigo);
    validadeTexto.textContent = 'Válido por ' + dias + ' dia(s), uso único'
      + (email ? ', somente para ' + email : '') + '.';
    resultado.classList.add('show');
    btnCopiar.textContent = 'Copiar';
  } catch (err) {
    mostrarFeedback(err.message || 'Erro ao conectar. Tente novamente.', 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Gerar convite';
  }
});

btnCopiar.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(linkInput.value);
  } catch (e) {
    linkInput.select();
    document.execCommand('copy');
  }
  btnCopiar.textContent = 'Copiado!';
});
