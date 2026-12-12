
const Usuarios = (() => {
  const CHAVE_USUARIOS = 'cdj_usuarios';
  const CHAVE_CONVITES = 'cdj_convites';
  const CARGOS_CADASTRO = ['aluno', 'professor'];
  const CONVITE_INVALIDO = 'Este convite é inválido, já foi usado ou expirou. Peça um novo à coordenação.';

  const normalizar = (email) => email.trim().toLowerCase();
  const paraHex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  const aleatorio = () => paraHex(crypto.getRandomValues(new Uint8Array(16)));

  function ler(chave) {
    try {
      return JSON.parse(localStorage.getItem(chave)) || [];
    } catch (e) {
      throw new Error('Não foi possível acessar os dados salvos neste navegador.');
    }
  }

  function gravar(chave, lista) {
    try {
      localStorage.setItem(chave, JSON.stringify(lista));
    } catch (e) {
      throw new Error('Não foi possível salvar os dados neste navegador.');
    }
  }

  const buscar = (email) => ler(CHAVE_USUARIOS).find((u) => u.email === normalizar(email));

  // A senha nunca é salva em texto puro: guardamos um hash SHA-256 com "sal"
  async function gerarHash(senha, sal) {
    if (!window.crypto || !crypto.subtle) {
      throw new Error('Abra o site por localhost ou HTTPS para usar o login.');
    }
    const dados = new TextEncoder().encode(sal + senha);
    return paraHex(new Uint8Array(await crypto.subtle.digest('SHA-256', dados)));
  }

  // Devolve o convite se ele existir, não tiver sido usado e estiver no prazo
  function buscarConvite(codigo) {
    const convite = ler(CHAVE_CONVITES).find((c) => c.codigo === codigo);
    if (!convite || convite.usado || Date.now() > convite.expiraEm) {
      throw new Error(CONVITE_INVALIDO);
    }
    return convite;
  }

  function criarConvite({ email, validadeDias }) {
    const convite = {
      codigo: aleatorio(),
      cargo: 'professor',
      email: email ? normalizar(email) : '',
      expiraEm: Date.now() + validadeDias * 24 * 60 * 60 * 1000,
      usado: false
    };
    gravar(CHAVE_CONVITES, [...ler(CHAVE_CONVITES), convite]);
    return convite;
  }

  async function cadastrar({ nome, email, senha, cargo, convite }) {
    if (!CARGOS_CADASTRO.includes(cargo)) {
      throw new Error('Escolha Aluno ou Professor.');
    }

    const sal = aleatorio();
    const hash = await gerarHash(senha, sal);

    // As conferências ficam depois do hash para valer o estado mais recente
    if (convite) {
      const dados = buscarConvite(convite);
      if (dados.email && dados.email !== normalizar(email)) {
        throw new Error('Este convite foi gerado para outro e-mail.');
      }
      cargo = dados.cargo;
    }
    if (buscar(email)) {
      throw new Error('Este e-mail já está cadastrado.');
    }

    const novo = { nome, email: normalizar(email), cargo, sal, hash };
    gravar(CHAVE_USUARIOS, [...ler(CHAVE_USUARIOS), novo]);

    // Convite vale para um único cadastro
    if (convite) {
      gravar(CHAVE_CONVITES, ler(CHAVE_CONVITES).map((c) =>
        c.codigo === convite ? { ...c, usado: true } : c));
    }
  }

  async function autenticar({ email, senha }) {
    const usuario = buscar(email);
    if (!usuario || (await gerarHash(senha, usuario.sal)) !== usuario.hash) {
      throw new Error('E-mail ou senha incorretos.');
    }
    return { nome: usuario.nome, cargo: usuario.cargo };
  }

  // Cria uma conta de professor no navegador na primeira vez que a página carrega.
  const CRIAR_PROFESSOR_TESTE = true;
  const PROFESSOR_TESTE = { nome: 'Professor Teste', email: 'professor@teste.com', senha: 'Teste1234' };

  async function criarProfessorTeste() {
    if (!CRIAR_PROFESSOR_TESTE || buscar(PROFESSOR_TESTE.email)) return;
    const sal = aleatorio();
    const hash = await gerarHash(PROFESSOR_TESTE.senha, sal);
    gravar(CHAVE_USUARIOS, [...ler(CHAVE_USUARIOS), {
      nome: PROFESSOR_TESTE.nome,
      email: PROFESSOR_TESTE.email,
      cargo: 'professor',
      sal,
      hash
    }]);
  }
  criarProfessorTeste().catch(() => { });

  return { cadastrar, autenticar, criarConvite, buscarConvite };
})();
