/**
 * script.js - VERSÃO DE DIAGNÓSTICO COM ALERTA
 * Processa arquivo e filtra domínios .com.br por comprimento exato de prefixo.
 * Inclui um alert() no listener do slider para teste.
 *
 * Data: 2025-04-15
 */
document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM Carregado. Iniciando script. VERSÃO DE DIAGNÓSTICO COM ALERTA.");

    // --- 1. Obter Referências ---
    const fileInput = document.getElementById('fileInput');
    const processButton = document.getElementById('processButton');
    const outputArea = document.getElementById('output');
    const slider = document.getElementById('exactLengthSlider');        // ID do HTML
    const sliderValueDisplay = document.getElementById('exactLengthValue'); // ID do HTML

    // --- 2. Verificação Essencial ---
    let elementsMissing = false;
    const elements = { fileInput, processButton, outputArea, slider, sliderValueDisplay };
    for (const key in elements) {
        if (!elements[key]) {
            console.error(`!!! ERRO CRÍTICO: Elemento com id '${key === 'slider' ? 'exactLengthSlider' : key === 'sliderValueDisplay' ? 'exactLengthValue' : key}' NÃO encontrado! Verifique o HTML.`);
            elementsMissing = true;
        }
    }

    if (elementsMissing) {
        outputArea.textContent = "Erro Crítico: Falha ao carregar componentes. Verifique os IDs no HTML e o console (F12).";
        if(processButton) processButton.disabled = true;
        return; // Para a execução
    } else {
        console.log("Elementos HTML encontrados com sucesso.");
    }

    // --- 3. Função para Atualizar o Display Visual ---
    function updateSliderDisplay() {
        console.log(`   updateSliderDisplay: Atualizando display para ${slider.value}`);
        sliderValueDisplay.textContent = slider.value;
    }

    // --- 4. Event Listener para o SLIDER (COM ALERTA) ---
    slider.addEventListener('input', () => {
        // ***** ALERTA DE TESTE *****
        // Esta caixa DEVE aparecer quando você move o slider.
        alert(`ALERTA DE TESTE:\nSlider movido!\nNovo valor: ${slider.value}`);
        // ***** FIM DO ALERTA *****

        console.log(`--> Slider 'input' Event. Valor: ${slider.value}`);

        // Atualiza o número ao lado do slider
        updateSliderDisplay();

        // Atualiza a mensagem informativa na área de output principal
        // (Comentado temporariamente SE o alerta funcionar mas o display não,
        // para isolar mais. Se o alerta funcionar, descomente estas linhas abaixo)
        /*
        if (fileInput.files.length > 0) {
             outputArea.textContent = `Arquivo selecionado: ${fileInput.files[0].name}. Número exato de caracteres: ${slider.value}. Clique em "Processar Arquivo".`;
        } else {
             outputArea.textContent = `Ajuste o número exato de caracteres (atual: ${slider.value}) e selecione um arquivo.`;
        }
        */
       // Por enquanto, apenas log para confirmar que o listener terminou
       console.log("   Listener 'input' do slider terminou execução.");
    });

    // --- 5. Event Listener para o BOTÃO PROCESSAR ---
    processButton.addEventListener('click', handleFile);

    // --- 6. Event Listener para Mudança no INPUT DE ARQUIVO ---
    fileInput.addEventListener('change', () => {
        console.log("--> fileInput 'change' Event.");
        if (fileInput.files.length > 0) {
            outputArea.textContent = `Arquivo selecionado: ${fileInput.files[0].name}. Número exato de caracteres: ${slider.value}. Clique em "Processar Arquivo".`;
        } else {
            outputArea.textContent = `Ajuste o número exato de caracteres (atual: ${slider.value}) e selecione um arquivo.`;
        }
        updateSliderDisplay(); // Garante que display do slider está ok
    });

    // --- 7. Função Principal de Processamento (handleFile) ---
    function handleFile() {
        console.log("--> processButton 'click'. Iniciando handleFile.");
        processButton.disabled = true;
        outputArea.textContent = 'Processando...';

        const file = fileInput.files[0];
        if (!file) {
            outputArea.textContent = 'Erro: Por favor, selecione um arquivo.';
            processButton.disabled = false;
            return;
        }

        // Lê o valor ATUAL do slider NO MOMENTO do clique
        const currentExactLength = parseInt(slider.value, 10);
        console.log(`   handleFile: Lendo valor do slider = ${slider.value}. Usando para filtro = ${currentExactLength}`);

        const reader = new FileReader();

        reader.onload = function(event) {
            console.log("   handleFile: Leitura concluída (onload).");
            try {
                const fileContent = event.target.result;
                const filteredDomains = filterDomains(fileContent, currentExactLength);

                if (filteredDomains.length > 0) {
                    outputArea.textContent = filteredDomains.join('\n');
                } else {
                    outputArea.textContent = `Nenhum domínio .com.br com prefixo de ${currentExactLength} caracteres encontrado.`;
                }
                console.log(`   handleFile: Filtro concluído. Encontrados ${filteredDomains.length} domínios.`);
            } catch (error) {
                console.error("   handleFile: ERRO durante processamento!", error);
                outputArea.textContent = `Erro ao processar o arquivo: ${error.message}`;
            } finally {
                processButton.disabled = false;
            }
        };

        reader.onerror = function(event) {
            console.error("   handleFile: ERRO ao ler arquivo (onerror)!", reader.error);
            outputArea.textContent = 'Erro ao ler o arquivo.';
            processButton.disabled = false;
        };

        console.log("   handleFile: Iniciando reader.readAsText().");
        reader.readAsText(file);
    }

    // --- 8. Função de Filtragem (filterDomains) ---
    function filterDomains(textContent, exactLength) {
        console.log(`      filterDomains: Iniciando com exactLength = ${exactLength}`);
        const results = [];
        const potentialDomains = textContent.match(/\b[a-zA-Z0-9.-]+\.com\.br\b/gi) || [];
        const prefixCharRegex = /^[a-zA-Z0-9]+$/;

        potentialDomains.forEach(potentialDomain => {
            const lowerCaseDomain = potentialDomain.toLowerCase();
            if (lowerCaseDomain.endsWith('.com.br')) {
                const prefix = lowerCaseDomain.substring(0, lowerCaseDomain.length - 7);
                if (prefix.length === exactLength && prefixCharRegex.test(prefix)) {
                    if (!results.some(d => d.toLowerCase() === potentialDomain.toLowerCase())) {
                        results.push(potentialDomain);
                    }
                }
            }
        });
        console.log(`      filterDomains: Concluído. Encontrados: ${results.length}`);
        return results;
    }

    // --- 9. Configuração Inicial ---
    console.log("Executando configuração inicial...");
    updateSliderDisplay(); // Exibe valor inicial do slider
    // Define mensagem inicial
    if (!fileInput.files || fileInput.files.length === 0) {
        outputArea.textContent = `Ajuste o número exato de caracteres (atual: ${slider.value}) e selecione um arquivo.`;
    }
    console.log("Script inicializado e pronto. VERSÃO DE DIAGNÓSTICO COM ALERTA.");

}); // Fim do DOMContentLoaded
