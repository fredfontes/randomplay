/**
 * script.js - Versão Final Funcional
 * Processa arquivo e filtra domínios .com.br por comprimento exato de prefixo.
 *
 * Data: 2025-04-15
 */
document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM Carregado. Iniciando script.");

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
        return;
    } else {
        console.log("Elementos HTML encontrados com sucesso.");
    }

    // --- 3. Função para Atualizar o Display Visual ---
    function updateSliderDisplay() {
        sliderValueDisplay.textContent = slider.value;
    }

    // --- 4. Event Listener para o SLIDER ---
    slider.addEventListener('input', () => {
        // Primeiro, atualiza o número ao lado do slider
        updateSliderDisplay();

        // Depois, atualiza a mensagem informativa na área de output principal
        if (fileInput.files.length > 0) {
             outputArea.textContent = `Arquivo selecionado: ${fileInput.files[0].name}. Número exato de caracteres: ${slider.value}. Clique em "Processar Arquivo".`;
        } else {
             outputArea.textContent = `Ajuste o número exato de caracteres (atual: ${slider.value}) e selecione um arquivo.`;
        }
         // Log para confirmar que o listener foi executado
        console.log(`Slider movido para: ${slider.value}`);
    });

    // --- 5. Event Listener para o BOTÃO PROCESSAR ---
    processButton.addEventListener('click', handleFile);

    // --- 6. Event Listener para Mudança no INPUT DE ARQUIVO ---
    fileInput.addEventListener('change', () => {
        if (fileInput.files.length > 0) {
            outputArea.textContent = `Arquivo selecionado: ${fileInput.files[0].name}. Número exato de caracteres: ${slider.value}. Clique em "Processar Arquivo".`;
        } else {
            outputArea.textContent = `Ajuste o número exato de caracteres (atual: ${slider.value}) e selecione um arquivo.`;
        }
        updateSliderDisplay(); // Garante que display do slider está ok
    });

    // --- 7. Função Principal de Processamento (handleFile) ---
    function handleFile() {
        console.log("Botão 'Processar Arquivo' clicado.");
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
        console.log(`Processando arquivo com comprimento exato de prefixo = ${currentExactLength}`); // Log importante

        const reader = new FileReader();

        reader.onload = function(event) {
            console.log("Leitura do arquivo concluída.");
            try {
                const fileContent = event.target.result;
                const filteredDomains = filterDomains(fileContent, currentExactLength);

                if (filteredDomains.length > 0) {
                    outputArea.textContent = filteredDomains.join('\n');
                } else {
                    outputArea.textContent = `Nenhum domínio .com.br com prefixo de ${currentExactLength} caracteres encontrado.`;
                }
                console.log(`Filtragem concluída. Encontrados ${filteredDomains.length} domínios.`);
            } catch (error) {
                console.error("Erro durante o processamento do conteúdo do arquivo:", error);
                outputArea.textContent = `Erro ao processar o arquivo: ${error.message}`;
            } finally {
                processButton.disabled = false;
            }
        };

        reader.onerror = function(event) {
            console.error("Erro durante a leitura do arquivo:", reader.error);
            outputArea.textContent = 'Erro ao ler o arquivo.';
            processButton.disabled = false;
        };

        console.log("Iniciando leitura do arquivo...");
        reader.readAsText(file);
    }

    // --- 8. Função de Filtragem (filterDomains) ---
    function filterDomains(textContent, exactLength) {
        console.log(`   Executando filterDomains com exactLength = ${exactLength}`);
        const results = [];
        const potentialDomains = textContent.match(/\b[a-zA-Z0-9.-]+\.com\.br\b/gi) || [];
        const prefixCharRegex = /^[a-zA-Z0-9]+$/; // Valida se são apenas alfanuméricos

        potentialDomains.forEach(potentialDomain => {
            const lowerCaseDomain = potentialDomain.toLowerCase();
            if (lowerCaseDomain.endsWith('.com.br')) {
                const prefix = lowerCaseDomain.substring(0, lowerCaseDomain.length - 7);
                // Condição: Comprimento Exato E Caracteres Válidos
                if (prefix.length === exactLength && prefixCharRegex.test(prefix)) {
                    if (!results.some(d => d.toLowerCase() === potentialDomain.toLowerCase())) {
                        results.push(potentialDomain);
                    }
                }
            }
        });
        console.log(`   filterDomains concluído. Encontrados: ${results.length}`);
        return results;
    }

    // --- 9. Configuração Inicial ---
    console.log("Executando configuração inicial...");
    updateSliderDisplay(); // Exibe valor inicial do slider
    // Define mensagem inicial
    if (!fileInput.files || fileInput.files.length === 0) {
        outputArea.textContent = `Ajuste o número exato de caracteres (atual: ${slider.value}) e selecione um arquivo.`;
    }
    console.log("Script inicializado e pronto.");

}); // Fim do DOMContentLoaded
