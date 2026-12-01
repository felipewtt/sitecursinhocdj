const form = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const senhaInput = document.getElementById('senha');
const emailError = document.getElementById('emailError');
const senhaError = document.getElementById('senhaError');
const feedback = document.getElementById('feedback');
const btn = document.getElementById('btnEntrar');
const toggle = document.getElementById('togglePass');
const lembrar = document.getElementById('lembrar');
const cargoError = document.getElementById('cargoError');

const CARGOS_VALIDOS = ['aluno', 'professor', 'coordenacao'];
const PAGINA_INICIAL = 'index.html';

function cargoSelecionado() {
  const marcado = document.querySelector('input[name="cargo"]:checked');
  return marcado ? marcado.value : '';
}


try {
  const salvo = localStorage.getItem('emailLembrado');
  if (salvo) { emailInput.value = salvo; lembrar.checked = true; }

  const cargoSalvo = localStorage.getItem('cargoLembrado');
  const radio = cargoSalvo && document.querySelector('input[name="cargo"][value="' + cargoSalvo + '"]');
  if (radio) radio.checked = true;
} catch (e) {}

toggle.addEventListener('click', () => {
  const mostrando = senhaInput.type === 'text';
  senhaInput.type = mostrando ? 'password' : 'text';
  toggle.textContent = mostrando ? 'Mostrar' : 'Ocultar';
  toggle.setAttribute('aria-label', mostrando ? 'Mostrar senha' : 'Ocultar senha');
});

function validar() {
  let ok = true;
  const email = emailInput.value.trim();
  const senha = senhaInput.value;

  cargoError.textContent = '';
  emailError.textContent = '';
  senhaError.textContent = '';
  emailInput.classList.remove('invalid');
  senhaInput.classList.remove('invalid');

  if (!CARGOS_VALIDOS.includes(cargoSelecionado())) {
    cargoError.textContent = 'Selecione como deseja entrar.';
    ok = false;
  }

  if (!email) {
    emailError.textContent = 'Informe seu e-mail.';
    emailInput.classList.add('invalid'); ok = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    emailError.textContent = 'E-mail inválido.';
    emailInput.classList.add('invalid'); ok = false;
  }

  if (!senha) {
    senhaError.textContent = 'Informe sua senha.';
    senhaInput.classList.add('invalid'); ok = false;
  } else if (senha.length < 6) {
    senhaError.textContent = 'A senha deve ter pelo menos 6 caracteres.';
    senhaInput.classList.add('invalid'); ok = false;
  }
  return ok;
}

function mostrarFeedback(msg, tipo) {
  feedback.textContent = msg;
  feedback.className = 'form-feedback ' + tipo;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  feedback.className = 'form-feedback';
  if (!validar()) return;

  btn.disabled = true;
  btn.textContent = 'Entrando...';

  const cargo = cargoSelecionado();

  try {
    const usuario = await Usuarios.autenticar({
      email: emailInput.value.trim(),
      senha: senhaInput.value
    });

    if (usuario.cargo !== cargo) {
      throw new Error('Esta conta não está cadastrada como ' + cargo + '.');
    }

    // Lembrar e-mail e cargo (nunca a senha)
    try {
      if (lembrar.checked) {
        localStorage.setItem('emailLembrado', emailInput.value.trim());
        localStorage.setItem('cargoLembrado', cargo);
      } else {
        localStorage.removeItem('emailLembrado');
        localStorage.removeItem('cargoLembrado');
      }
    } catch (e) {}

    mostrarFeedback('Login realizado com sucesso! Redirecionando...', 'success');
    setTimeout(() => { window.location.href = PAGINA_INICIAL; }, 1000);

  } catch (erro) {
    mostrarFeedback(erro.message || 'Não foi possível entrar. Tente novamente.', 'error');
    btn.disabled = false;
    btn.textContent = 'Entrar';
  }
});