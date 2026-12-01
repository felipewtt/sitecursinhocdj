const form = document.getElementById('cadastroForm');
const nomeInput = document.getElementById('nome');
const emailInput = document.getElementById('email');
const senhaInput = document.getElementById('senha');
const confirmarInput = document.getElementById('confirmar');
const termosInput = document.getElementById('termos');

const nomeError = document.getElementById('nomeError');
const emailError = document.getElementById('emailError');
const senhaError = document.getElementById('senhaError');
const confirmarError = document.getElementById('confirmarError');
const termosError = document.getElementById('termosError');
const cargoError = document.getElementById('cargoError');
const cargoCampo = document.getElementById('cargoCampo');
const cargoRadios = document.querySelectorAll('input[name="cargo"]');

const feedback = document.getElementById('feedback');
const btn = document.getElementById('btnCadastrar');
const toggles = document.querySelectorAll('.toggle-pass');
const forcaBarra = document.getElementById('forcaBarra');
const forcaTexto = document.getElementById('forcaTexto');


const conviteBanner = document.getElementById('conviteBanner');
const NOMES_CARGO = { professor: 'professor', coordenacao: 'coordenação' };
const convite = (new URLSearchParams(window.location.search).get('convite') || '').trim();
let cargoConvite = ''; 

function cargoSelecionado() {
  const marcado = document.querySelector('input[name="cargo"]:checked');
  return cargoConvite || (marcado ? marcado.value : '');
}

function bloquearFormulario(mensagem) {
  conviteBanner.textContent = mensagem;
  conviteBanner.classList.add('show');
  conviteBanner.style.background = '#fee2e2';
  conviteBanner.style.color = '#991b1b';
  form.querySelectorAll('input, button').forEach((el) => (el.disabled = true));
}

function verificarConvite() {
  if (!convite) return;

  try {
    const dados = Usuarios.buscarConvite(convite);

    const cargo = NOMES_CARGO[dados.cargo] || dados.cargo;
    conviteBanner.textContent = 'Você foi convidado para entrar como ' + cargo + '.';
    conviteBanner.classList.add('show');

    cargoConvite = dados.cargo;
    cargoRadios.forEach((radio) => {
      radio.checked = radio.value === dados.cargo;
      radio.disabled = !radio.checked;
    });
    cargoCampo.hidden = !Array.from(cargoRadios).some((radio) => radio.checked);

    if (dados.email) {
      emailInput.value = dados.email;
      emailInput.readOnly = true;
    }
  } catch (e) {
    bloquearFormulario(e.message);
  }
}

verificarConvite();

toggles.forEach((botao) => {
  botao.addEventListener('click', () => {
    const input = document.getElementById(botao.dataset.alvo);
    const mostrando = input.type === 'text';
    input.type = mostrando ? 'password' : 'text';
    botao.textContent = mostrando ? 'Mostrar' : 'Ocultar';
    botao.setAttribute('aria-label', mostrando ? 'Mostrar senha' : 'Ocultar senha');
  });
});

function calcularForca(senha) {
  let pontos = 0;
  if (senha.length >= 8) pontos++;
  if (senha.length >= 12) pontos++;
  if (/[a-z]/.test(senha) && /[A-Z]/.test(senha)) pontos++;
  if (/\d/.test(senha)) pontos++;
  if (/[^A-Za-z0-9]/.test(senha)) pontos++;
  return pontos; 
}

senhaInput.addEventListener('input', () => {
  const senha = senhaInput.value;
  if (!senha) {
    forcaBarra.style.width = '0';
    forcaTexto.textContent = '';
    return;
  }
  const pontos = calcularForca(senha);
  const niveis = [
    { texto: 'Muito fraca', cor: '#dc2626' },
    { texto: 'Fraca', cor: '#ea580c' },
    { texto: 'Razoável', cor: '#ca8a04' },
    { texto: 'Boa', cor: '#65a30d' },
    { texto: 'Forte', cor: '#16a34a' },
    { texto: 'Muito forte', cor: '#15803d' }
  ];
  const nivel = niveis[pontos];
  forcaBarra.style.width = ((pontos + 1) / 6 * 100) + '%';
  forcaBarra.style.background = nivel.cor;
  forcaTexto.textContent = 'Força da senha: ' + nivel.texto;
});

function erro(input, elementoErro, mensagem) {
  elementoErro.textContent = mensagem;
  if (input) input.classList.add('invalid');
}

function validar() {
  let ok = true;
  const nome = nomeInput.value.trim();
  const email = emailInput.value.trim();
  const senha = senhaInput.value;
  const confirmar = confirmarInput.value;

  [cargoError, nomeError, emailError, senhaError, confirmarError, termosError].forEach((el) => (el.textContent = ''));
  [nomeInput, emailInput, senhaInput, confirmarInput].forEach((el) => el.classList.remove('invalid'));

  if (!cargoSelecionado()) {
    cargoError.textContent = 'Escolha Aluno ou Professor.'; ok = false;
  }

  if (!nome) {
    erro(nomeInput, nomeError, 'Informe seu nome.'); ok = false;
  } else if (nome.length < 3) {
    erro(nomeInput, nomeError, 'O nome deve ter pelo menos 3 caracteres.'); ok = false;
  }

  if (!email) {
    erro(emailInput, emailError, 'Informe seu e-mail.'); ok = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    erro(emailInput, emailError, 'E-mail inválido.'); ok = false;
  }

  if (!senha) {
    erro(senhaInput, senhaError, 'Crie uma senha.'); ok = false;
  } else if (senha.length < 8) {
    erro(senhaInput, senhaError, 'A senha deve ter pelo menos 8 caracteres.'); ok = false;
  } else if (!/[A-Za-z]/.test(senha) || !/\d/.test(senha)) {
    erro(senhaInput, senhaError, 'Use letras e números na senha.'); ok = false;
  }

  if (!confirmar) {
    erro(confirmarInput, confirmarError, 'Confirme sua senha.'); ok = false;
  } else if (senha !== confirmar) {
    erro(confirmarInput, confirmarError, 'As senhas não coincidem.'); ok = false;
  }

  if (!termosInput.checked) {
    termosError.textContent = 'Você precisa aceitar os termos para continuar.'; ok = false;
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
  btn.textContent = 'Criando conta...';

  try {
    await Usuarios.cadastrar({
      nome: nomeInput.value.trim(),
      email: emailInput.value.trim(),
      senha: senhaInput.value,
      cargo: cargoSelecionado(),
      convite: convite || undefined
    });

    mostrarFeedback('Conta criada com sucesso! ', 'success');
    const linkLogin = document.createElement('a');
    linkLogin.href = 'login.html';
    linkLogin.textContent = 'Ir para o login';
    feedback.appendChild(document.createElement('br'));
    feedback.appendChild(linkLogin);

    btn.textContent = 'Conta criada!';

  } catch (err) {
    mostrarFeedback(err.message || 'Não foi possível criar a conta. Tente novamente.', 'error');
    btn.disabled = false;
    btn.textContent = 'Criar conta';
  }
});