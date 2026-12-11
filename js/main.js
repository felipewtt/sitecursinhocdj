/*  ---------------------------------------------------
    Theme Name: Cake
    Description: Cake e-commerce tamplate
    Author: Colorib
    Author URI: https://www.colorib.com/
    Version: 1.0
    Created: Colorib
---------------------------------------------------------  */

'use strict';

(function ($) {

    /*------------------
        Preloader
    --------------------*/
    $(window).on('load', function () {
        $(".loader").fadeOut();
        $("#preloder").delay(200).fadeOut("slow");
    });

    /*------------------
        Background Set
    --------------------*/
    $('.set-bg').each(function () {
        var bg = $(this).data('setbg');
        $(this).css('background-image', 'url(' + bg + ')');
    });

    //Search Switch
    $('.search-switch').on('click', function () {
        $('.search-model').fadeIn(400);
    });

    $('.search-close-switch').on('click', function () {
        $('.search-model').fadeOut(400, function () {
            $('#search-input').val('');
        });
    });

    //Canvas Menu
    $(".canvas__open").on('click', function () {
        $(".offcanvas-menu-wrapper").addClass("active");
        $(".offcanvas-menu-overlay").addClass("active");
    });

    $(".offcanvas-menu-overlay").on('click', function () {
        $(".offcanvas-menu-wrapper").removeClass("active");
        $(".offcanvas-menu-overlay").removeClass("active");
    });

    // itens do menu que só abrem lista (href="#") não devem rolar a página
    $('.header__menu a[href="#"]').on('click', function (e) {
        e.preventDefault();
    });

    //Menu Minha conta (Entrar / Cadastre-se)
    $('.conta-menu__botao').on('click', function (e) {
        e.stopPropagation();
        var $menu = $(this).closest('.conta-menu');
        var abrir = !$menu.hasClass('aberto');

        $('.conta-menu').removeClass('aberto')
            .find('.conta-menu__botao').attr('aria-expanded', 'false');

        if (abrir) {
            $menu.addClass('aberto');
            $(this).attr('aria-expanded', 'true');
        }
    });

    $(document).on('click', function () {
        $('.conta-menu').removeClass('aberto')
            .find('.conta-menu__botao').attr('aria-expanded', 'false');
    });

    // ajusta o menu conforme a pessoa esteja logada ou não (js/auth.js)
    if (window.Auth) {
        Auth.ajustarCabecalho();
    }

    /*------------------
        Navigation
    --------------------*/
    $(".mobile-menu").slicknav({
        prependTo: '#mobile-menu-wrap',
        allowParentLinks: true
    });

    /*-----------------------
        Hero Slider
    ------------------------*/
    $(".hero__slider").owlCarousel({
        loop: true,
        margin: 0,
        items: 1,
        dots: false,
        nav: true,
        navText: ["<i class='fa fa-angle-left'><i/>", "<i class='fa fa-angle-right'><i/>"],
        animateOut: 'fadeOut',
        animateIn: 'fadeIn',
        smartSpeed: 1200,
        autoHeight: false,
        autoplay: false
    });

    /*--------------------------
        Categories Slider
    ----------------------------*/
    $(".categories__slider").owlCarousel({
        loop: true,
        margin: 22,
        items: 5,
        dots: false,
        nav: true,
        navText: ["<span class='arrow_carrot-left'><span/>", "<span class='arrow_carrot-right'><span/>"],
        smartSpeed: 1200,
        autoHeight: false,
        autoplay: false,
        responsive: {
            0: {
                items: 1,
                margin: 0
            },
            480: {
                items: 2
            },
            768: {
                items: 3
            },
            992: {
                items: 4
            },
            1200: {
                items: 5
            }
        }
    });

    $(".categories__item").on("click", function () {

        var category = $(this).data("category");

        if (category === "all") {
            $(".product-filter").show();
        } else {
            $(".product-filter").hide();
            $('.product-filter[data-category="' + category + '"]').show();
        }

    });

    /*-----------------------------
        Testimonial Slider
    -------------------------------*/
    $(".testimonial__slider").owlCarousel({
        loop: true,
        margin: 0,
        items: 2,
        dots: true,
        smartSpeed: 1200,
        autoHeight: false,
        autoplay: true,
        responsive: {
            0: {
                items: 1
            },
            768: {
                items: 2
            }
        }
    });

    /*---------------------------------
        Related Products Slider
    ----------------------------------*/
    $(".related__products__slider").owlCarousel({
        loop: true,
        margin: 0,
        items: 4,
        dots: false,
        nav: true,
        navText: ["<span class='arrow_carrot-left'><span/>", "<span class='arrow_carrot-right'><span/>"],
        smartSpeed: 1200,
        autoHeight: false,
        autoplay: true,
        responsive: {
            0: {
                items: 1
            },
            480: {
                items: 2
            },
            768: {
                items: 3
            },
            992: {
                items: 4
            },
        }
    });

    /*-----------------------------------------
        Página da disciplina: título, filtro e busca
    ------------------------------------------*/
    if ($('.material-filtro').length) {
        var NOMES_DISCIPLINAS = {
            'portugues': 'Português',
            'interpretacao-de-texto': 'Interpretação de Texto',
            'ingles': 'Inglês',
            'espanhol': 'Espanhol',
            'matematica': 'Matemática',
            'fisica': 'Física',
            'quimica': 'Química',
            'biologia': 'Biologia',
            'historia': 'História',
            'filosofia': 'Filosofia',
            'sociologia': 'Sociologia',
            'geografia': 'Geografia'
        };

        // título da página conforme o ?d= da URL
        var nomeDisciplina = NOMES_DISCIPLINAS[new URLSearchParams(window.location.search).get('d')];
        if (nomeDisciplina) {
            $('#disciplina-nome, #disciplina-nome-trilha').text(nomeDisciplina);
            document.title = nomeDisciplina + ' | Cursinho Carolina Maria de Jesus';
        }

        // filtro por tipo e busca por título
        var filtrarMateriais = function () {
            var tipo = $('#filtro-tipo').val();
            var busca = $('#filtro-busca').val().toLowerCase().trim();
            var visiveis = 0;

            $('.material-filtro').each(function () {
                var $cartao = $(this);
                var okTipo = !tipo || $cartao.data('tipo') === tipo;
                var okBusca = !busca || $cartao.find('h6').text().toLowerCase().indexOf(busca) !== -1;
                var mostrar = okTipo && okBusca;
                $cartao.toggle(mostrar);
                if (mostrar) { visiveis++; }
            });

            $('#materiais-contagem').text(visiveis + (visiveis === 1 ? ' material encontrado' : ' materiais encontrados'));
            $('#materiais-vazio').toggle(visiveis === 0);
        };

        $('#filtro-tipo').on('change', filtrarMateriais);
        $('#filtro-busca').on('input', filtrarMateriais);
        $('.shop__option__search form').on('submit', function (e) {
            e.preventDefault();
            filtrarMateriais();
        });
        filtrarMateriais();
    }

    /*-----------------------------------------
    Temas de redação: eixos e busca
------------------------------------------*/
    if ($('.tema-filtro').length) {
        var eixoAtual = new URLSearchParams(window.location.search).get('eixo') || '';

        var temEixo = function ($cartao, eixo) {
            return (' ' + ($cartao.data('eixos') || '') + ' ').indexOf(' ' + eixo + ' ') !== -1;
        };

        // contagem de temas por eixo, calculada a partir dos cartões
        $('#lista-eixos a').each(function () {
            var eixo = $(this).data('eixo') || '';
            var total = !eixo
                ? $('.tema-filtro').length
                : $('.tema-filtro').filter(function () { return temEixo($(this), eixo); }).length;
            $(this).find('span').text(total < 10 ? '0' + total : total);
        });

        var filtrarTemas = function () {
            var busca = $('#busca-tema').val().toLowerCase().trim();
            var visiveis = 0;

            $('.tema-filtro').each(function () {
                var $cartao = $(this);
                var okEixo = !eixoAtual || temEixo($cartao, eixoAtual);
                var okBusca = !busca || $cartao.find('h2').text().toLowerCase().indexOf(busca) !== -1;
                var mostrar = okEixo && okBusca;
                $cartao.toggle(mostrar);
                if (mostrar) { visiveis++; }
            });

            $('#temas-vazio').toggle(visiveis === 0);

            $('#lista-eixos a').removeClass('ativo').filter(function () {
                return ($(this).data('eixo') || '') === eixoAtual;
            }).addClass('ativo');
        };

        $('#lista-eixos a').on('click', function (e) {
            e.preventDefault();
            eixoAtual = $(this).data('eixo') || '';
            filtrarTemas();
        });
        $('#busca-tema').on('input', filtrarTemas);
        $('#form-busca-tema').on('submit', function (e) {
            e.preventDefault();
            filtrarTemas();
        });

        filtrarTemas();
    }

    /*--------------------------
        Select
    ----------------------------*/
    $("select").not(".sem-nice").niceSelect();

    /*-----------------------------------
    Avaliação: anos disponíveis
------------------------------------*/
    var $selectAno = $('#av-ano');
    if ($selectAno.length) {
        var PRIMEIRO_ANO = 2020; // primeiro ano do cursinho
        var MES_FIM = 10;        // 10 = novembro (0 = janeiro). Para dezembro, use 11
        var hoje = new Date();
        var ultimoAno = hoje.getMonth() >= MES_FIM ? hoje.getFullYear() : hoje.getFullYear() - 1;

        for (var ano = PRIMEIRO_ANO; ano <= ultimoAno; ano++) {
            $selectAno.append($('<option>', { value: ano, text: ano }));
        }
    }

    /*------------------
        Magnific
    --------------------*/
    $('.video-popup').magnificPopup({
        type: 'iframe'
    });

    /*------------------
        Barfiller
    --------------------*/
    $('#bar1').barfiller({
        barColor: '#111111',
        duration: 2000
    });
    $('#bar2').barfiller({
        barColor: '#111111',
        duration: 2000
    });
    $('#bar3').barfiller({
        barColor: '#111111',
        duration: 2000
    });


    /*------------------
        Single Product
    --------------------*/
    $('.product__details__thumb img').on('click', function () {
        $('.product__details__thumb .pt__item').removeClass('active');
        $(this).addClass('active');
        var imgurl = $(this).data('imgbigurl');
        var bigImg = $('.big_img').attr('src');
        if (imgurl != bigImg) {
            $('.big_img').attr({
                src: imgurl
            });
        }
    });

    /*-------------------
        Quantity change
    --------------------- */
    var proQty = $('.pro-qty');
    proQty.prepend('<span class="dec qtybtn">-</span>');
    proQty.append('<span class="inc qtybtn">+</span>');
    proQty.on('click', '.qtybtn', function () {
        var $button = $(this);
        var oldValue = $button.parent().find('input').val();
        if ($button.hasClass('inc')) {
            var newVal = parseFloat(oldValue) + 1;
        } else {
            // Don't allow decrementing below zero
            if (oldValue > 0) {
                var newVal = parseFloat(oldValue) - 1;
            } else {
                newVal = 0;
            }
        }
        $button.parent().find('input').val(newVal);
    });



    $(".product__details__thumb").niceScroll({
        cursorborder: "",
        cursorcolor: "rgba(0, 0, 0, 0.5)",
        boxzoom: false
    });

})(jQuery);