const form = document.getElementById('conviteForm');
const emailInput = document.getElementById('emailConvidado');
const validadeSelect = document.getElementById('validade');
const emailError = document.getElementById('emailError');
const feedback = document.getElementById('feedback');
const resultado = document.getElementById('resultado');
const linkInput = document.getElementById('linkConvite');
const btnCopiar = document.getElementById('btnCopiar');
const validadeTexto = document.getElementById('validadeTexto');

function mostrarFeedback(msg, tipo) {
  feedback.textContent = msg;
  feedback.className = 'form-feedback ' + tipo;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  feedback.className = 'form-feedback';
  resultado.classList.remove('show');
  emailError.textContent = '';
  emailInput.classList.remove('invalid');

  const email = emailInput.value.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    emailError.textContent = 'E-mail inválido.';
    emailInput.classList.add('invalid');
    return;
  }

  try {
    const convite = Usuarios.criarConvite({
      email: email,
      validadeDias: Number(validadeSelect.value)
    });

    const link = new URL('cadastro.html', window.location.href);
    link.searchParams.set('convite', convite.codigo);

    linkInput.value = link.href;
    validadeTexto.textContent = 'Válido por ' + validadeSelect.value + ' dia(s), uso único'
      + (email ? ', somente para ' + email : '') + '. Funciona apenas neste navegador.';
    resultado.classList.add('show');
    btnCopiar.textContent = 'Copiar';
  } catch (err) {
    mostrarFeedback(err.message || 'Não foi possível gerar o convite.', 'error');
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
