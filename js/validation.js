        // Aguarda o DOM (estrutura da página) ser completamente carregado
        document.addEventListener('DOMContentLoaded', function() {

        // Pega uma referência ao formulário pelo seu ID
        const form = document.getElementById('inicial');

        // Pega uma referência ao campo específico que queremos validar pelo ID
        const campoObrigatorio = document.getElementById('input-steamID');

        // Adiciona um "ouvinte" para o evento 'submit' do formulário
        form.addEventListener('submit', function(evento) {
        // Verifica se o valor do campo obrigatório, sem espaços extras, está vazio
        if (campoObrigatorio.value.trim() === '') {
            // 1. Impede o envio padrão do formulário
            evento.preventDefault();

            // 2. Exibe a mensagem de erro
            campoObrigatorio.classList.add('erro'); // Adiciona classe de erro ao input (opcional)

            // 3. Opcional: Foca no campo vazio para o usuário corrigir
            campoObrigatorio.focus();
            console.log('Validação falhou: Campo obrigatório está vazio.');
        } else {
            campoObrigatorio.classList.remove('erro'); // Remove classe de erro (opcional)
            console.log('Validação passou. Formulário pode ser enviado.');
            // Não chamamos preventDefault() aqui, então o formulário será enviado normalmente.
        }
    });

    // Opcional: Esconder a mensagem de erro quando o usuário começar a digitar
    campoObrigatorio.addEventListener('input', function() {
        campoObrigatorio.classList.remove('erro');
    });

    }); // Fim do DOMContentLoaded