
// GAME BURGUER — JavaScript Principal


// ---- Lista de lanches do cardápio ----
// Cada objeto representa um lanche com suas informações
var lanches = [
    {
        id: 1,
        nome: "Burger XP",
        descricao: "Blend artesanal, queijo cheddar duplo e molho especial XP. Suba de nível a cada mordida!",
        preco: 29.90,
        emoji: "🍔",
        tempoPreparo: 8    // minutos de preparo na cozinha
    },
    {
        id: 2,
        nome: "Mega Bacon Boss",
        descricao: "Três camadas de bacon crocante, costela bovina e onion rings. O chefe chegou!",
        preco: 39.90,
        emoji: "🥓",
        tempoPreparo: 14   // mais complexo, leva mais tempo
    },
    {
        id: 3,
        nome: "Double Level Up",
        descricao: "Dois blends suculentos, molho defumado e cebola caramelizada. Duplo poder!",
        preco: 34.90,
        emoji: "🎯",
        tempoPreparo: 10
    },
    {
        id: 4,
        nome: "Combo Final Boss",
        descricao: "O maior de todos! Triplo blend, queijo brie, bacon e cogumelos. Você tem coragem?",
        preco: 49.90,
        emoji: "👾",
        tempoPreparo: 18   // o maior lanche, o mais demorado
    },
    {
        id: 5,
        nome: "Pixel Chicken",
        descricao: "Frango empanado crocante, maionese de alho e alface americana. Um clássico repixelado!",
        preco: 27.90,
        emoji: "🐔",
        tempoPreparo: 9
    },
    {
        id: 6,
        nome: "Smash Player One",
        descricao: "Smash burger fininho e crocante, queijo americano e pepinos em conserva. Simples e viciante!",
        preco: 24.90,
        emoji: "🎮",
        tempoPreparo: 6    // smash é o mais rápido
    }
];


// Guarda os itens que o usuário adicionou
var carrinho = [];

// VARIÁVEIS DO SISTEMA DE LOGIN

// Usuário que está logado no momento (null = ninguém logado)
var usuarioLogado = null;

// Tabela de usuários e senhas (em projeto real, isso fica no servidor!)
var usuarios = [
    { usuario: 'jogador', senha: 'burguer123', tipo: 'cliente', nome: 'Jogador' },
    { usuario: 'admin',   senha: 'admin@2024', tipo: 'admin',   nome: 'Administrador' }
];


// VARIÁVEIS DO PAINEL ADMIN


var lucrosDoDia   = parseFloat(localStorage.getItem('gb_lucros'))   || 0;
var totalPedidos  = parseInt(localStorage.getItem('gb_pedidos'))    || 0;
var clientesHoje  = 0;
// Carrega vendas salvas ou começa com lista vazia
var registroVendas = JSON.parse(localStorage.getItem('gb_vendas') || '[]');




// FUNÇÃO: Mostrar uma página e esconder as outras

function mostrarPagina(nomePagina) {
    // Pega todas as páginas
    var todasPaginas = document.querySelectorAll('.pagina');
    var todosLinks = document.querySelectorAll('.nav-link');

    // Esconde todas as páginas tirando a classe "ativa"
    todasPaginas.forEach(function(pagina) {
        pagina.classList.remove('ativa');
    });

    // Remove o destaque de todos os links do menu
    todosLinks.forEach(function(link) {
        link.classList.remove('ativo');
    });

    // Mostra apenas a página solicitada
    document.getElementById(nomePagina).classList.add('ativa');

    // Destaca o link correspondente no menu
    var indice = ['inicio', 'cardapio', 'pedidos', 'contato'].indexOf(nomePagina);
    if (indice !== -1) {
        todosLinks[indice].classList.add('ativo');
    }

    // Fecha o menu mobile se estiver aberto
    document.getElementById('nav-menu').classList.remove('aberto');

    // Se for a página de pedidos, atualiza a lista
    if (nomePagina === 'pedidos') {
        atualizarPaginaPedidos();
    }

    // Rola a página para o topo
    window.scrollTo(0, 0);
}


// FUNÇÃO: Abrir/fechar menu no celular

function abrirMenu() {
    var menu = document.getElementById('nav-menu');
    menu.classList.toggle('aberto');
}


// FUNÇÃO: Criar os cards do cardápio

function criarCardapio() {
    var grid = document.getElementById('grid-lanches');
    grid.innerHTML = ''; // Limpa antes de criar

    // Para cada lanche, cria um card HTML
    lanches.forEach(function(lanche) {
        var precoFormatado = lanche.preco.toFixed(2).replace('.', ',');

        var card = document.createElement('div');
        card.className = 'card-lanche';
        card.innerHTML = `
            <div class="card-lanche-imagem">
                <span>${lanche.emoji}</span>
            </div>
            <div class="card-lanche-info">
                <h3>${lanche.nome}</h3>
                <p>${lanche.descricao}</p>
                <div class="card-lanche-rodape">
                    <span class="preco">R$ ${precoFormatado}</span>
                    <button class="btn-adicionar" onclick="adicionarAoCarrinho(${lanche.id})">
                        <i class="fas fa-plus"></i> Adicionar
                    </button>
                </div>
            </div>
        `;

        grid.appendChild(card);
    });
}


// FUNÇÃO: Adicionar item ao carrinho

function adicionarAoCarrinho(idLanche) {
    // Encontra o lanche pelo id
    var lanche = lanches.find(function(item) {
        return item.id === idLanche;
    });

    if (!lanche) return;

    // Verifica se o lanche já está no carrinho
    var itemExistente = carrinho.find(function(item) {
        return item.id === idLanche;
    });

    if (itemExistente) {
        // Se já existe, aumenta a quantidade
        itemExistente.quantidade += 1;
    } else {
        // Se não existe, adiciona novo item
        carrinho.push({
            id: lanche.id,
            nome: lanche.nome,
            preco: lanche.preco,
            emoji: lanche.emoji,
            quantidade: 1
        });
    }

    // Atualiza o contador do ícone de carrinho
    atualizarContadorCarrinho();

    // Mostra notificação
    mostrarAlerta(lanche.emoji + ' ' + lanche.nome + ' adicionado ao carrinho!');
}


// FUNÇÃO: Remover item do carrinho

function removerDoCarrinho(idLanche) {
    // Filtra o carrinho removendo o item com esse id
    carrinho = carrinho.filter(function(item) {
        return item.id !== idLanche;
    });

    // Atualiza tudo
    atualizarContadorCarrinho();
    atualizarPaginaPedidos();
}


// FUNÇÃO: Atualizar o número no ícone do carrinho

function atualizarContadorCarrinho() {
    var totalItens = 0;

    carrinho.forEach(function(item) {
        totalItens += item.quantidade;
    });

    document.getElementById('carrinho-contador').textContent = totalItens;
}


// FUNÇÃO: Atualizar a página de pedidos

function atualizarPaginaPedidos() {
    var listaPedido = document.getElementById('lista-pedido');
    var carrinhoVazio = document.getElementById('carrinho-vazio');
    var resumoPedido = document.getElementById('resumo-pedido');

    // Remove SOMENTE os itens do pedido, sem tocar no #carrinho-vazio
    // (usar innerHTML = '' remove o #carrinho-vazio do DOM e quebra chamadas futuras)
    var itensAntigos = listaPedido.querySelectorAll('.item-pedido');
    itensAntigos.forEach(function(el) {
        el.remove();
    });

    // Se o carrinho está vazio, mostra o aviso e esconde o resumo
    if (carrinho.length === 0) {
        carrinhoVazio.style.display = 'block';
        resumoPedido.style.display = 'none';
        return;
    }

    // Se tem itens, esconde o aviso e mostra o resumo
    carrinhoVazio.style.display = 'none';
    resumoPedido.style.display = 'block';

    var totalGeral = 0;
    var totalItens = 0;

    // Cria um elemento HTML para cada item do carrinho
    carrinho.forEach(function(item) {
        var subtotal = item.preco * item.quantidade;
        totalGeral += subtotal;
        totalItens += item.quantidade;

        var precoUnit = item.preco.toFixed(2).replace('.', ',');
        var precoTotal = subtotal.toFixed(2).replace('.', ',');

        var div = document.createElement('div');
        div.className = 'item-pedido';
        div.innerHTML = `
            <span class="item-emoji">${item.emoji}</span>
            <div class="item-info">
                <strong>${item.nome}</strong>
                <span>R$ ${precoUnit} cada — Qtd: ${item.quantidade}</span>
            </div>
            <div class="item-controles">
                <span class="item-preco">R$ ${precoTotal}</span>
                <button class="btn-remover" onclick="removerDoCarrinho(${item.id})" title="Remover item">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;

        listaPedido.appendChild(div);
    });

    // Atualiza os totais no resumo
    document.getElementById('total-itens').textContent = totalItens;
    document.getElementById('total-valor').textContent = 'R$ ' + totalGeral.toFixed(2).replace('.', ',');
}


// FUNÇÃO: Finalizar o pedido


// Guarda uma cópia do último pedido (para mostrar no popup e no acompanhamento)
var ultimoPedido = null;

function finalizarPedido() {
    if (carrinho.length === 0) {
        mostrarAlerta('Adicione itens ao carrinho primeiro!');
        return;
    }

    // Calcula o total
    var totalDaVenda = 0;
    carrinho.forEach(function(item) {
        totalDaVenda += item.preco * item.quantidade;
    });

    // Gera número de pedido
    var numeroPedido = '#' + Math.floor(1000 + Math.random() * 9000);

    // Salva cópia dos itens antes de limpar (o carrinho é limpo só após confirmação)
    ultimoPedido = {
        numero: numeroPedido,
        itens: carrinho.slice(),
        total: totalDaVenda
    };

    // Abre o formulário de dados de entrega (parabéns só aparece após confirmar)
    abrirPopupEntrega();
}


// FUNÇÕES: Popup de dados de entrega

function abrirPopupEntrega() {
    // Limpa erros e campos anteriores
    document.getElementById('entrega-erro').style.display = 'none';
    document.getElementById('popup-entrega').style.display = 'flex';
    document.getElementById('ent-nome').focus();
}

function fecharPopupEntrega() {
    document.getElementById('popup-entrega').style.display = 'none';
}

function fecharEntregaSeClicarFora(evento) {
    if (evento.target.id === 'popup-entrega') {
        fecharPopupEntrega();
    }
}

// Chamada ao clicar em "Confirmar Pedido" no formulário de entrega
function confirmarEntrega(evento) {
    evento.preventDefault();

    var nome        = document.getElementById('ent-nome').value.trim();
    var telefone    = document.getElementById('ent-telefone').value.trim();
    var cep         = document.getElementById('ent-cep').value.trim();
    var rua         = document.getElementById('ent-rua').value.trim();
    var numero      = document.getElementById('ent-numero').value.trim();
    var bairro      = document.getElementById('ent-bairro').value.trim();
    var cidade      = document.getElementById('ent-cidade').value.trim();
    var complemento = document.getElementById('ent-complemento').value.trim();

    var erroDiv   = document.getElementById('entrega-erro');
    var erroTexto = document.getElementById('entrega-erro-texto');

    // Confirmações
    if (!nome || !telefone || !cep || !rua || !numero || !bairro || !cidade) {
        erroTexto.textContent = 'Preencha todos os campos obrigatórios!';
        erroDiv.style.display = 'block';
        return;
    }

    if (cep.replace(/\D/g, '').length < 8) {
        erroTexto.textContent = 'CEP inválido. Use o formato 00000-000.';
        erroDiv.style.display = 'block';
        return;
    }

    // Salva o endereço no pedido para mostrar na tela de acompanhamento
    ultimoPedido.endereco = nome + ' — ' + rua + ', ' + numero
        + (complemento ? ', ' + complemento : '')
        + ' — ' + bairro + ', ' + cidade + ' — CEP ' + cep;

    // Fecha o formulário
    fecharPopupEntrega();

    // Registra a venda no admin
    if (typeof registrarVenda === 'function') {
        registrarVenda(ultimoPedido.total, ultimoPedido.itens);
    }

    // Agora limpa o carrinho
    carrinho = [];
    atualizarContadorCarrinho();
    atualizarPaginaPedidos();

    // Abre o popup de parabéns
    abrirPopupParabens();
}

// Máscara para telefone: (11) 99999-9999
function mascaraTelefone(input) {
    var v = input.value.replace(/\D/g, '');
    if (v.length <= 10) {
        v = v.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
    } else {
        v = v.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
    }
    input.value = v;
}

// Máscara para CEP: 00000-000
function mascaraCep(input) {
    var v = input.value.replace(/\D/g, '');
    v = v.replace(/(\d{5})(\d{0,3})/, '$1-$2');
    input.value = v;
}


// FUNÇÃO: Abrir popup de parabéns

function abrirPopupParabens() {
    if (!ultimoPedido) return;

    // Preenche o número do pedido
    document.getElementById('popup-numero').textContent = ultimoPedido.numero;

    // Preenche os itens no popup
    var listaItens = document.getElementById('popup-itens');
    listaItens.innerHTML = '';
    ultimoPedido.itens.forEach(function(item) {
        var subtotal = (item.preco * item.quantidade).toFixed(2).replace('.', ',');
        var linha = document.createElement('div');
        linha.className = 'popup-item-linha';
        linha.innerHTML = '<span>' + item.emoji + ' ' + item.nome + ' x' + item.quantidade + '</span>'
                        + '<span>R$ ' + subtotal + '</span>';
        listaItens.appendChild(linha);
    });

    // Preenche o total
    var totalFormatado = ultimoPedido.total.toFixed(2).replace('.', ',');
    document.getElementById('popup-total-valor').textContent = 'R$ ' + totalFormatado;

    // Mostra o popup
    document.getElementById('popup-parabens').style.display = 'flex';
}

// Fecha o popup se clicar no fundo escuro
function fecharPopupSeClicarFora(evento) {
    if (evento.target.id === 'popup-parabens') {
        document.getElementById('popup-parabens').style.display = 'none';
    }
}


// FUNÇÃO: Ir para a página de acompanhamento

function irParaAcompanhamento() {
    if (!ultimoPedido) return;

    // Fecha o popup
    document.getElementById('popup-parabens').style.display = 'none';

    // Preenche o número do pedido na página de acompanhamento
    document.getElementById('acomp-numero').textContent = ultimoPedido.numero;

    // Preenche os itens
    var resumoDiv = document.getElementById('acomp-resumo');
    resumoDiv.innerHTML = '';
    ultimoPedido.itens.forEach(function(item) {
        var subtotal = (item.preco * item.quantidade).toFixed(2).replace('.', ',');
        var div = document.createElement('div');
        div.className = 'acomp-item';
        div.innerHTML = '<span>' + item.emoji + ' ' + item.nome + ' x' + item.quantidade + '</span>'
                      + '<span>R$ ' + subtotal + '</span>';
        resumoDiv.appendChild(div);
    });

    // Vai para a página
    mostrarPagina('acompanhar');

    // Inicia a simulação do progresso das etapas
    iniciarProgressoPedido();
}


// FUNÇÃO: Simular o progresso das etapas


// Guarda os IDs dos intervalos de contagem para poder cancelar se necessário
var intervalosContagem = [];

function iniciarProgressoPedido() {
    // Cancela qualquer contagem anterior
    intervalosContagem.forEach(function(id) { clearInterval(id); });
    intervalosContagem = [];

    // ---- Calcula o tempo de preparo com base nos itens do pedido ----
    // Para cada item: busca o tempoPreparo do lanche e multiplica pela quantidade
    var minutosPreparo = 0;
    if (ultimoPedido && ultimoPedido.itens) {
        ultimoPedido.itens.forEach(function(itemPedido) {
            var lancheOriginal = lanches.find(function(l) { return l.id === itemPedido.id; });
            if (lancheOriginal) {
                minutosPreparo += lancheOriginal.tempoPreparo * itemPedido.quantidade;
            }
        });
    }
    // Garante um mínimo de 5 minutos
    if (minutosPreparo < 5) { minutosPreparo = 5; }


    // Base de 15 minutos + 2 minutos por item adicional no pedido
    var totalItensNoPedido = ultimoPedido ? ultimoPedido.itens.reduce(function(soma, i) {
        return soma + i.quantidade;
    }, 0) : 1;
    var minutosEntrega = 15 + (totalItensNoPedido - 1) * 2;

    //Atualiza os subtítulos das etapas com o tempo estimado
    document.querySelector('#etapa-2 .etapa-info span').textContent =
        'Tempo estimado: ' + minutosPreparo + ' min';
    document.querySelector('#etapa-3 .etapa-info span').textContent =
        'Tempo estimado: ' + minutosEntrega + ' min';

    // Reseta todas as etapas para o estado inicial
    ['etapa-1', 'etapa-2', 'etapa-3', 'etapa-4'].forEach(function(id) {
        document.getElementById(id).className = 'etapa-pedido aguardando';
    });
    ['linha-1', 'linha-2', 'linha-3'].forEach(function(id) {
        document.getElementById(id).className = 'linha-timeline';
    });
    ['status-2', 'status-3', 'status-4'].forEach(function(id) {
        var el = document.getElementById(id);
        el.className = 'etapa-status';
        el.textContent = 'Aguardando...';
    });

    // Etapa 1: Pedido recebido concluída imediatamente
    concluirEtapa('etapa-1', null);

    // Etapa 2: Preparando  cronômetro calculado pelos itens
    setTimeout(function() {
        iniciarContagem('etapa-2', 'linha-1', 'status-2', minutosPreparo * 60, function() {
            concluirEtapa('etapa-2', 'status-2');

            // Etapa 3: Saiu para entrega  cronômetro calculado pelo tamanho do pedido
            iniciarContagem('etapa-3', 'linha-2', 'status-3', minutosEntrega * 60, function() {
                concluirEtapa('etapa-3', 'status-3');

                // Etapa 4: Entregue!
                ativarEtapa('etapa-4', 'linha-3', 'status-4');
                setTimeout(function() {
                    concluirEtapa('etapa-4', 'status-4');
                    mostrarAlerta('🏠 Seu pedido foi entregue! Bom apetite!');
                }, 3000);
            });
        });
    }, 2000);
}


// FUNÇÃO: Conta regressiva de uma etapa


function iniciarContagem(etapaId, linhaId, statusId, segundosTotal, callback) {
    // Ativa a etapa visualmente
    ativarEtapa(etapaId, linhaId, statusId);

    var restante = segundosTotal;

    // Converte segundos em formato mm:ss
    function formatarTempo(s) {
        var minutos = Math.floor(s / 60);
        var segs    = s % 60;
        return minutos + ':' + segs.toString().padStart(2, '0');
    }

    // Mostra o tempo inicial imediatamente
    var statusEl = document.getElementById(statusId);
    if (statusEl) {
        statusEl.textContent = '⏱ ' + formatarTempo(restante);
    }

    // Decrementa a cada segundo
    var intervalo = setInterval(function() {
        restante -= 1;

        // Atualiza o badge com o tempo restante
        var el = document.getElementById(statusId);
        if (el) {
            el.textContent = '⏱ ' + formatarTempo(restante);
        }

        // Quando chegar em zero, para o intervalo e chama o próximo passo
        if (restante <= 0) {
            clearInterval(intervalo);
            callback();
        }
    }, 1000);

    // Guarda o ID para poder cancelar se o usuário sair da página
    intervalosContagem.push(intervalo);
}

// Marca uma etapa como "em andamento" (borda amarela)
function ativarEtapa(etapaId, linhaId, statusId) {
    var etapa = document.getElementById(etapaId);
    etapa.classList.remove('aguardando');
    etapa.classList.add('ativo');

    if (linhaId) {
        document.getElementById(linhaId).classList.add('ativa');
    }

    if (statusId) {
        var status = document.getElementById(statusId);
        status.className = 'etapa-status ativo';
        status.textContent = 'Em andamento';
    }
}

// Marca uma etapa como concluída (borda verde)
function concluirEtapa(etapaId, statusId) {
    var etapa = document.getElementById(etapaId);
    etapa.classList.remove('aguardando', 'ativo');
    etapa.classList.add('concluido');

    if (statusId) {
        var status = document.getElementById(statusId);
        status.className = 'etapa-status concluido';
        status.textContent = 'Concluído ✓';
    }
}


// FUNÇÃO: Enviar formulário de contato

function enviarFormulario(evento) {
    
    evento.preventDefault();

    var nome = document.getElementById('nome').value;
    var email = document.getElementById('email').value;
    var mensagem = document.getElementById('mensagem').value;

    // Verifica se os campos estão preenchidos
    if (!nome || !email || !mensagem) {
        mostrarAlerta('Preencha todos os campos!');
        return;
    }

    
    document.getElementById('nome').value = '';
    document.getElementById('email').value = '';
    document.getElementById('mensagem').value = '';

    
    mostrarAlerta('📧 Mensagem enviada! Entraremos em contato em breve.');
}


// FUNÇÃO: Mostrar notificação/alerta

function mostrarAlerta(texto) {
    var alerta = document.getElementById('alerta');
    var alertaTexto = document.getElementById('alerta-texto');

    alertaTexto.textContent = texto;
    alerta.classList.add('visivel');

    
    setTimeout(function() {
        alerta.classList.remove('visivel');
    }, 3000);
}


// FUNÇÕES DE LOGIN E NAVEGAÇÃO


function inicializar() {
    criarCardapio();

    // Se o admin estava logado antes restaura a sessão dele
    if (localStorage.getItem('gb_admin_session') === 'ativo') {
        var adminUser = usuarios.find(function(u) { return u.tipo === 'admin'; });
        if (adminUser) {
            usuarioLogado = adminUser;
            document.getElementById('btn-entrar').style.display = 'none';
            mostrarPainelAdmin();
        }
    }
}

// Abre a tela de login quando o usuário clica em "Entrar"
function abrirLogin() {
    document.getElementById('tela-login').style.display = 'flex';
    document.getElementById('login-usuario').focus();
}

// Fecha a tela pelo botão X
function fecharLogin() {
    document.getElementById('tela-login').style.display = 'none';
    document.getElementById('login-erro').style.display = 'none';
    document.getElementById('cadastro-erro').style.display = 'none';
    // Volta para a tela de login (não de cadastro)
    mostrarLogin();
}

// Fecha a tela se o usuário clicar no fundo escuro (fora da caixinha)
function fecharLoginSeClicarFora(evento) {
    if (evento.target.id === 'tela-login') {
        fecharLogin();
    }
}

// Mostra a seção de login dentro da tela
function mostrarLogin() {
    document.getElementById('secao-login').style.display = 'block';
    document.getElementById('secao-cadastro').style.display = 'none';
    document.getElementById('login-erro').style.display = 'none';
}

// Mostra a seção de cadastro dentro da tela
function mostrarCadastro() {
    document.getElementById('secao-login').style.display = 'none';
    document.getElementById('secao-cadastro').style.display = 'block';
    document.getElementById('cadastro-erro').style.display = 'none';
    document.getElementById('cad-nome').focus();
}

// Faz o cadastro de um novo usuário
function fazerCadastro(evento) {
    evento.preventDefault();

    var nome      = document.getElementById('cad-nome').value.trim();
    var usuario   = document.getElementById('cad-usuario').value.trim();
    var senha     = document.getElementById('cad-senha').value;
    var confirmar = document.getElementById('cad-confirmar').value;
    var erroDiv   = document.getElementById('cadastro-erro');
    var erroTexto = document.getElementById('cadastro-erro-texto');

    // Validações simples
    if (!nome || !usuario || !senha || !confirmar) {
        erroTexto.textContent = 'Preencha todos os campos!';
        erroDiv.style.display = 'block';
        return;
    }

    if (senha !== confirmar) {
        erroTexto.textContent = 'As senhas não coincidem!';
        erroDiv.style.display = 'block';
        return;
    }

    if (senha.length < 6) {
        erroTexto.textContent = 'A senha deve ter pelo menos 6 caracteres.';
        erroDiv.style.display = 'block';
        return;
    }

    // Verifica se o nome de usuário já existe
    var jaExiste = usuarios.find(function(u) {
        return u.usuario === usuario;
    });

    if (jaExiste) {
        erroTexto.textContent = 'Esse nome de usuário já está em uso!';
        erroDiv.style.display = 'block';
        return;
    }

    // Tudo certo: cria o novo usuário e adiciona na lista
    var novoUsuario = {
        usuario: usuario,
        senha: senha,
        tipo: 'cliente',
        nome: nome
    };
    usuarios.push(novoUsuario);

    // Faz o login automático com a conta recém-criada
    usuarioLogado = novoUsuario;
    document.getElementById('btn-entrar').style.display = 'none';
    document.getElementById('tela-login').style.display = 'none';
    mostrarLogin(); // reseta a tela de login para login para próxima vez
    mostrarSiteNormal();
    mostrarAlerta('🎉 Conta criada! Bem-vindo, ' + nome + '!');
}

// Chamada quando o usuário clica em "Entrar"
function fazerLogin(evento) {
    evento.preventDefault(); // impede recarregar a página

    var campoUsuario = document.getElementById('login-usuario').value.trim();
    var campoSenha   = document.getElementById('login-senha').value;
    var erroDiv      = document.getElementById('login-erro');

    // Procura o usuário na lista
    var encontrado = usuarios.find(function(u) {
        return u.usuario === campoUsuario && u.senha === campoSenha;
    });

    if (!encontrado) {
        // Credenciais erradas: mostra a mensagem de erro
        erroDiv.style.display = 'block';
        document.getElementById('login-senha').value = '';
        return;
    }

    // Fecha a tela de login de login
    erroDiv.style.display = 'none';
    document.getElementById('tela-login').style.display = 'none';

    // Salva quem está logado
    usuarioLogado = encontrado;

    // Esconde o botão "Entrar" (o usuário já está logado)
    document.getElementById('btn-entrar').style.display = 'none';

    if (encontrado.tipo === 'admin') {
        // Salva sessão do admin no localStorage para sobreviver ao F5
        localStorage.setItem('gb_admin_session', 'ativo');
        mostrarPainelAdmin();
    } else {
        mostrarSiteNormal();
    }
}

// Mostra o site normal para o usuário cliente
function mostrarSiteNormal() {
    document.querySelector('header').style.display = 'flex';
    document.querySelector('footer').style.display = 'block';
    document.getElementById('painel-admin').style.display = 'none';

    // Mostra o chip com o nome do usuário no header
    var chip = document.getElementById('usuario-chip');
    chip.style.display = 'flex';
    document.getElementById('nome-chip').textContent = usuarioLogado.nome;

    mostrarPagina('inicio');
}

// Mostra o painel administrativo
function mostrarPainelAdmin() {
    // Esconde o site normal (header, footer e todas as páginas ativas)
    document.querySelector('header').style.display = 'none';
    document.querySelector('footer').style.display = 'none';

    // Remove a classe 'ativa' de todas as páginas para não aparecerem atrás do painel
    document.querySelectorAll('.pagina').forEach(function(p) {
        p.classList.remove('ativa');
    });

    document.getElementById('painel-admin').style.display = 'block';

   

    // Atualiza os números do dashboard
    atualizarDashboard();

    // Inicia a simulação do sensor de clientes (Arduino)
    iniciarSimulacaoClientes();
}

// Desloga o usuário atual
function sair() {
    usuarioLogado = null;

    // Remove a sessão do admin do localStorage
    localStorage.removeItem('gb_admin_session');

    // Para as simulações
    pararSimulacoes();

    // Esconde painel admin (se estiver aberto)
    document.getElementById('painel-admin').style.display = 'none';

    // Garante que o site normal esteja visível
    document.querySelector('header').style.display = 'flex';
    document.querySelector('footer').style.display = 'block';

    // Esconde o chip do usuário logado
    document.getElementById('usuario-chip').style.display = 'none';

    // Mostra o botão "Entrar" novamente
    document.getElementById('btn-entrar').style.display = 'inline-flex';

   

    // Limpa os campos mas NÃO abre a tela de login automaticamente
    document.getElementById('login-usuario').value = '';
    document.getElementById('login-senha').value = '';

    // Volta para a página inicial
    mostrarPagina('inicio');
}


// FUNÇÕES DO PAINEL ADMIN


// Registra uma venda e atualiza o dashboard
function registrarVenda(total, itens) {
    lucrosDoDia += total;
    totalPedidos += 1;

    // Monta a descrição dos itens
    var descricao = itens.map(function(item) {
        return item.quantidade + 'x ' + item.nome;
    }).join(', ');

    // Pega a hora atual
    var agora  = new Date();
    var horas  = agora.getHours().toString().padStart(2, '0');
    var minutos = agora.getMinutes().toString().padStart(2, '0');
    var horario = horas + ':' + minutos;

    // Adiciona no início da lista (mais recentes primeiro)
    registroVendas.unshift({
        horario: horario,
        descricao: descricao,
        total: total
    });

    // Mantém só as últimas 10 vendas na lista
    if (registroVendas.length > 10) {
        registroVendas.pop();
    }

    // Persiste os dados no localStorage para sobreviver ao F5
    localStorage.setItem('gb_lucros',  lucrosDoDia);
    localStorage.setItem('gb_pedidos', totalPedidos);
    localStorage.setItem('gb_vendas',  JSON.stringify(registroVendas));

    // Sempre atualiza o dashboard (os elementos existem no DOM mesmo ocultos)
    atualizarDashboard();
}

// Atualiza todos os números do dashboard
function atualizarDashboard() {
    // Lucros
    document.getElementById('admin-lucros').textContent =
        'R$ ' + lucrosDoDia.toFixed(2).replace('.', ',');

    // Total de clientes e pedidos
    document.getElementById('admin-total-clientes').textContent = clientesHoje;
    document.getElementById('admin-total-pedidos').textContent  = totalPedidos;

    // Atualiza a tabela de vendas
    var div = document.getElementById('tabela-vendas');

    if (registroVendas.length === 0) {
        div.innerHTML = '<p class="sem-dados"><i class="fas fa-info-circle"></i> Nenhuma venda ainda.</p>';
    } else {
        div.innerHTML = '';
        registroVendas.forEach(function(venda) {
            var item = document.createElement('div');
            item.className = 'venda-item';
            item.innerHTML = `
                <div class="venda-info">
                    <strong>${venda.descricao}</strong>
                    <small><i class="fas fa-clock"></i> ${venda.horario}</small>
                </div>
                <span class="venda-valor">R$ ${venda.total.toFixed(2).replace('.', ',')}</span>
            `;
            div.appendChild(item);
        });
    }
}



// Chama a tela de login ao invés de abrir o site direto

inicializar();
