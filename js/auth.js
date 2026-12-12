/*  auth.js — controle de acesso do site
    Cursinho Popular Carolina Maria de Jesus
 
    MODO_TESTE = true  →  a "sessão" é SIMULADA no navegador. Serve só para o
    protótipo e para a apresentação: não protege nada de verdade.
*/
(function (global) {
    'use strict';

    var MODO_TESTE = true;
    var CHAVE = 'cursinho_sessao';
    var TRINTA_DIAS = 30 * 24 * 60 * 60 * 1000;

    // raiz do site, descoberta pelo endereço deste arquivo (<raiz>/js/auth.js)
    var RAIZ = document.currentScript
        ? new URL('../', document.currentScript.src).href
        : window.location.origin + '/';

    // para onde cada tipo de conta vai depois do login
    // (enquanto não existir uma área do professor, ele usa a mesma área do aluno;
    //  quando existir, troque para 'professor/index.html')
    var PAINEIS = {
        aluno: 'Aluno/index.html',
        professor: 'Aluno/index.html'
    };

    function url(caminho) {
        return new URL(caminho, RAIZ).href;
    }

    function painel(perfil) {
        return PAINEIS[perfil] || 'login.html';
    }

    function limpar() {
        try {
            sessionStorage.removeItem(CHAVE);
            localStorage.removeItem(CHAVE);
        } catch (e) { /* armazenamento indisponível */ }
    }

    /* ---------------------------------------------------------------
       [TROCAR] sessao(): quem está logado agora? (ou null)
       No Supabase: supabase.auth.getSession() + perfil vindo da tabela usuario
    ---------------------------------------------------------------- */
    function sessao() {
        var bruto = null;
        try {
            bruto = sessionStorage.getItem(CHAVE) || localStorage.getItem(CHAVE);
        } catch (e) { return null; }
        if (!bruto) { return null; }

        try {
            var s = JSON.parse(bruto);
            if (s.expira && Date.now() > s.expira) {
                limpar();
                return null;
            }
            return s;
        } catch (e) {
            limpar();
            return null;
        }
    }

    /* ---------------------------------------------------------------
       [TROCAR] entrar(): cria a sessão depois de conferir e-mail e senha
       No Supabase: supabase.auth.signInWithPassword({ email, password })
       "lembrar" = true  → a sessão sobrevive ao fechamento do navegador
    ---------------------------------------------------------------- */
    function entrar(dados, lembrar) {
        var s = {
            nome: dados.nome,
            email: dados.email,
            perfil: dados.perfil,
            expira: lembrar ? Date.now() + TRINTA_DIAS : null
        };
        limpar();
        try {
            (lembrar ? localStorage : sessionStorage).setItem(CHAVE, JSON.stringify(s));
        } catch (e) { /* armazenamento indisponível */ }
        return s;
    }

    /* [TROCAR] sair(): No Supabase: supabase.auth.signOut() */
    function sair() {
        limpar();
    }

    function irPara(caminho) {
        // replace: o botão "voltar" não cai de novo na página protegida
        window.location.replace(url(caminho));
    }

    /* Protege uma página. Use no <head>, antes do conteúdo aparecer.
       perfis (opcional) = lista dos tipos de conta que podem entrar.
       Sem lista, qualquer pessoa logada entra. */
    function exigirLogin(perfis) {
        var s = sessao();
        if (!s) {
            irPara('login.html');
            return false;
        }
        if (perfis && perfis.indexOf(s.perfil) === -1) {
            irPara(painel(s.perfil));
            return false;
        }
        return true;
    }

    /* Páginas públicas de entrada (início, login, cadastro): quem já está
       logado vai direto para o painel do seu tipo de conta. */
    function redirecionarSeLogado() {
        var s = sessao();
        if (s && PAINEIS[s.perfil]) {
            irPara(PAINEIS[s.perfil]);
            return true;
        }
        return false;
    }

    /* Ajusta o cabeçalho. Chamado pelo main.js ANTES do menu do celular ser
       copiado (slicknav), para o menu lateral ficar igual ao do topo. */
    function ajustarCabecalho() {
        var s = sessao();
        var itens = document.querySelectorAll('[data-requer-login]');

        // visitante: some com o que é só para quem tem conta
        if (!s) {
            Array.prototype.forEach.call(itens, function (el) {
                el.parentNode.removeChild(el);
            });
            return;
        }

        var primeiroNome = (s.nome || '').split(' ')[0] || 'você';

        // "Minha conta" vira "Olá, Nome" com Meu painel e Sair
        Array.prototype.forEach.call(document.querySelectorAll('.conta-menu'), function (menu) {
            var botao = menu.querySelector('.conta-menu__botao');
            var lista = menu.querySelector('ul');
            if (!botao || !lista) { return; }

            botao.textContent = 'Olá, ' + primeiroNome + ' ';
            var seta = document.createElement('span');
            seta.className = 'arrow_carrot-down';
            botao.appendChild(seta);

            lista.innerHTML = '';

            var liPainel = document.createElement('li');
            var aPainel = document.createElement('a');
            aPainel.href = url(painel(s.perfil));
            aPainel.textContent = 'Meu painel';
            liPainel.appendChild(aPainel);

            var liSair = document.createElement('li');
            var aSair = document.createElement('a');
            aSair.href = '#';
            aSair.textContent = 'Sair';
            aSair.addEventListener('click', function (e) {
                e.preventDefault();
                sair();
                irPara('index.html');
            });
            liSair.appendChild(aSair);

            lista.appendChild(liPainel);

            // só professores veem o atalho para gerar convites
            if (s.perfil === 'professor') {
                var liConvite = document.createElement('li');
                var aConvite = document.createElement('a');
                aConvite.href = url('convites.html');
                aConvite.textContent = 'Convidar professor';
                liConvite.appendChild(aConvite);
                lista.appendChild(liConvite);
            }

            lista.appendChild(liSair);
        });

        // nome na faixa de boas-vindas: <span id="nome-aluno">
        var nomeNaPagina = document.getElementById('nome-aluno');
        if (nomeNaPagina) { nomeNaPagina.textContent = primeiroNome; }
    }

    global.Auth = {
        MODO_TESTE: MODO_TESTE,
        url: url,
        painel: painel,
        sessao: sessao,
        entrar: entrar,
        sair: sair,
        exigirLogin: exigirLogin,
        redirecionarSeLogado: redirecionarSeLogado,
        ajustarCabecalho: ajustarCabecalho
    };

    if (MODO_TESTE && global.console) {
        console.warn('[auth] MODO DE TESTE ligado: a sessão é simulada e não oferece segurança real.');
    }
})(window);
