<?php
    function isFromPortugueseSpeakingCountry(string $ip = null): bool
    {
        // Lista de códigos de país (ISO 3166-1 alpha-2)
        $portugueseSpeakingCountries = [
            'PT', 'BR', 'AO', 'MZ', 'CV', 'GW', 'ST', 'GQ', 'TL', 'MO'
        ];

        // Obtém o IP do visitante atual se nenhum IP for fornecido
        if ($ip === null) {
            if (!empty($_SERVER['HTTP_CLIENT_IP'])) {
                $ip = $_SERVER['HTTP_CLIENT_IP'];
            } elseif (!empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
                // Pega o primeiro IP da lista se houver múltiplos
                $ipList = explode(',', $_SERVER['HTTP_X_FORWARDED_FOR']);
                $ip = trim($ipList[0]);
            } else {
                $ip = $_SERVER['REMOTE_ADDR'] ?? null;
            }
        }

        // Verifica se o IP é válido ou se é um IP local/privado
        if (!$ip || filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) === false) {
            // Não pode geolocalizar IPs locais/privados com esta API.
            // Retornar false significa que $EN seria impresso para usuários locais/testes.
            // Se preferir um comportamento diferente para testes locais, ajuste aqui.
            // error_log("IP inválido ou privado para geolocalização: " . $ip);
            return false;
        }

        // URL da API ip-api.com
        $apiUrl = "http://ip-api.com/json/" . urlencode($ip) . "?fields=status,message,countryCode";

        // Faz a requisição à API (use cURL para mais robustez em produção)
        $contextOptions = ['http' => ['timeout' => 3]]; // Define um timeout curto (3 segundos)
        $context = stream_context_create($contextOptions);
        $response = @file_get_contents($apiUrl, false, $context);


        if ($response === false) {
            // error_log("Falha ao conectar à API de GeoIP: " . $apiUrl);
            return false; // Falha na requisição -> considera como "não português"
        }

        // Decodifica a resposta JSON
        $data = json_decode($response, true);

        // Verifica se a API retornou sucesso e o código do país
        if (!$data || !isset($data['status']) || $data['status'] !== 'success' || !isset($data['countryCode'])) {
        // $errorMessage = $data['message'] ?? 'Resposta inválida da API';
        // error_log("Erro da API de GeoIP para o IP " . $ip . ": " . $errorMessage);
            return false; // Erro na API -> considera como "não português"
        }

        // Obtém o código do país
        $countryCode = $data['countryCode'];

        // Verifica se o código do país está na lista
        return in_array(strtoupper($countryCode), $portugueseSpeakingCountries);
    }

    $visitanteFalaPortugues = isFromPortugueseSpeakingCountry();

    if (!$visitanteFalaPortugues) {
        // Imprima a variável $EN
        $lingua = "en";
    } else {
        $lingua = "pt-br";
    }
?>
<!DOCTYPE html>

<html lang="<?php echo $lingua;?>">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta property="og:site_name" content="RandomPlay.me">
        <meta property="og:title" content="<?php echo (($lingua=="en") ? "Random Steam Play" : "Jogo Aleatório da Steam"); ?>" />
        <meta property="og:description" content="<?php echo (($lingua=="en") ? "Lots of games in the library and wondering what to play?" : "Muitos jogos na biblioteca e com dúvidas sobre o que jogar?"); ?>" />
        <meta property="og:image" itemprop="image" content="https://randomplay.me/assets/randomplay_logo_g@2x.png" />
        <meta property="og:type" content="website" />
        <title><?php echo (($lingua=="en") ? "Random Steam Play" : "Jogo Aleatório da Steam"); ?></title>
        <link rel="icon" href="./assets/randomplay_logo_p.svg" sizes="any" type="image/svg+xml">
        <link href="css/style.css" rel="stylesheet">
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Audiowide&family=Montserrat:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet">
    </head>
    <body>
    <script 
        data-name="BMC-Widget" 
        data-cfasync="false" 
        src="https://cdnjs.buymeacoffee.com/1.0.0/widget.prod.min.js" 
        data-id="randomplay" 
        data-description="<?php echo (($lingua=="en") ? "Support me on Buy me a coffee!" : "Dê uma ajudinha em Buy me a coffee!"); ?>"
        data-message="<?php echo (($lingua=="en") ? "Thanks for visiting. Would You like to buy me a coffee?" : "Obrigado pela visita. Gostaria de pagar um café?"); ?>" 
        data-color="#FF5F5F" 
        data-position="Right" 
        data-x_margin="18" 
        data-y_margin="18">
    </script>
    <?php
    /*
    * Este código PHP conecta-se à API do Steam para obter a lista de jogos de um usuário
    * com base no seu Steam ID e sugere um jogo aleatório dessa lista.
    *
    * IMPORTANTE: Para este código funcionar, você precisa obter uma Chave de API Web da Steam.
    * Você pode obter uma gratuitamente aqui: https://steamcommunity.com/dev/apikey
    * Guarde sua chave de API em um lugar seguro e NÃO a compartilhe publicamente.
    */

    // *** PASSO 1: CONFIGURAÇÃO ***

    // Sua Chave de API Web da Steam. Substitua 'SUA_CHAVE_DE_API' pela sua chave real.
    $apiKey = 'ECF02FADF9C6B68DF87A39F604A60D1A';

    // *** PASSO 2: OBTER O STEAM ID DO USUÁRIO ***

    // Neste exemplo, vamos simular o Steam ID sendo inserido via GET request.
    // Em uma aplicação real, você pode obter este ID de um formulário HTML, sessão, banco de dados, etc.
    $steamID = $_GET['steamid'] ?? null; // Usa o operador de coalescência nula para evitar erro caso 'steamid' não esteja definido.

    // *** PASSO 3: VERIFICAÇÃO DO STEAM ID ***

    // Verifica se o Steam ID foi fornecido.
    if (empty($steamID)) {
        echo "<header>";
        echo "<h1><img src='./assets/randomplay_logo_m.svg' alt='RandomPlay.me logo' class='logo'>" . (($lingua=="en") ? "Random Steam Play" : "Jogo Aleatório da Steam") . "</h1>";
        echo "<h2>" . (($lingua=="en") ? "Lots of games in the library and <strong>wondering what to play?</strong>" : "Muitos jogos na biblioteca e com <strong>dúvidas sobre o que jogar?</strong>") . "</h2>";
        echo "<form id='inicial' name='inicial' method='get'>";
        echo "<input id='input-steamID' name='steamid' placeholder='" . (($lingua=="en") ? "Enter your Steam ID" : "Digite seu ID Steam") . "' class='obrigatorio' required><button>" . (($lingua=="en") ? "View suggestion" : "Ver sugestão") . "</button>";
        echo "</form>";
        echo "</header>";
        echo "<p><strong>" . (($lingua=="en") ? "How to find your Steam ID:" : "Para descobrir o seu ID Steam:") . "</strong></p>";
        echo "<ol><li>" . (($lingua=="en") ? "After logging in, click on your profile picture in the top right corner of the screen;" : "Depois de logar, clique na sua imagem de perfil no canto superior direito da tela;") . "</li><li>" . (($lingua=="en") ? "Select ''<a href='https://store.steampowered.com/account/' target='_blank'>Account details</a>'';" : "Selecione ''<a href='https://store.steampowered.com/account/' target='_blank'>Detalhes da conta</a>'';") . "</li><li>" . (($lingua=="en") ? "Your ID is located below your username." : "Seu ID está embaixo do nome de usuário.") . "</li></ol>";
        echo "<script src='js/validation.js'></script>";
        exit; // Encerra o script se o Steam ID não for fornecido.
    }

    // *** PASSO 4: CONSTRUIR A URL DA API DO STEAM ***

    // Documentação da API da Steam para 'GetOwnedGames':
    // https://partner.steamgames.com/doc/webapi/IPlayerService#GetOwnedGames

    $url = "http://api.steampowered.com/IPlayerService/GetOwnedGames/v1/?key={$apiKey}&steamid={$steamID}&format=json&include_appinfo=1&include_played_free_games=1";
    $urlUser = "http://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/?key={$apiKey}&steamids={$steamID}&format=json";

    // *** PASSO 5: FAZER A REQUISIÇÃO PARA A API DO STEAM ***

    // Utiliza a função file_get_contents para fazer a requisição HTTP GET para a API.
    // @ (arroba) suprime warnings caso a requisição falhe. É bom tratar erros de forma mais robusta em produço.
    $response = @file_get_contents($url);
    $responseUser = @file_get_contents($urlUser);

    // Verifica se a requisiço foi bem-sucedida.
    if ($response === false) {
        echo "<header>";
        echo "<h1>Erro ao procurar ID Steam.</h1>";
        echo "<p>Digite um ID Steam válido.</p>";
//        echo "<p>Erro ao conectar-se à API do Steam. Por favor, verifique sua conexão com a internet e tente novamente.</p>";
        echo "</header>";
        echo "<p><strong>Para descobrir o seu ID Steam:</strong></p>";
        echo "<ol><li>Depois de logar, clique na sua imagem de perfil no canto superior direito da tela;</li><li>Selecione ''<a href='https://store.steampowered.com/account/' target='_blank'>Detalhes da conta</a>'';</li><li>Seu ID está embaixo do nome de usuário.</li></ol>";
        echo "<form action='./'><button>Tentar novamente</button></form>";
        exit; // Encerra o script em caso de falha na requisição.
    }
    if ($responseUser === false) {
        echo "<header>";
        echo "<h1>Erro ao procurar ID Steam.</h1>";
        echo "<p>Digite um ID Steam válido.</p>";
//        echo "Erro ao conectar-se à API do Steam. Por favor, verifique sua conexão com a internet e tente novamente.";
        echo "</header>";
        echo "<p><strong>Para descobrir o seu ID Steam:</strong></p>";
        echo "<ol><li>Depois de logar, clique na sua imagem de perfil no canto superior direito da tela;</li><li>Selecione ''<a href='https://store.steampowered.com/account/' target='_blank'>Detalhes da conta</a>'';</li><li>Seu ID está embaixo do nome de usuário.</li></ol>";
        echo "<form action='./'><button>Tentar novamente</button></form>";
        exit; // Encerra o script em caso de falha na requisião.
    }

    // *** PASSO 6: DECODIFICAR A RESPOSTA JSON ***

    // Decodifica a string JSON recebida da API para um objeto PHP.
    $data = json_decode($response);
    $dataUser = json_decode($responseUser);

    // Verifica se a decodificação do JSON foi bem-sucedida e se a estrutura esperada existe.
    if ($data === null || !isset($data->response) || !isset($data->response->games)) {
        echo "<header>";
        echo "<h1>Erro de ID Steam.</h1>";
        echo "<p>Verifique se o ID Steam é vlido e se o perfil ou a listagem de inventário do usuário é público.</p>";
        echo "</header>";
        echo "<p><strong>Para alterar sua visibilidade:</strong></p>";
        echo "<ol><li>Depois de logar, clique na sua imagem de perfil no canto superior direito da tela;</li><li>Selecione ''Meu perfil''</a>;</li><li>Selecione ''Editar perfil'';</li><li>Por fim, selecione ''Configurações de privacidade''.</li></ol>";
        echo "<form action='./'><button>Tentar novamente</button></form>";
        //       echo "<a href='https://steamcommunity.com/id/{$username}/edit/settings' target='_blank'>Clique aqui</a> para alterar de privado para público.";
        exit; // Encerra o script se houver erro na resposta da API.
    }
    if ($dataUser === null || !isset($dataUser->response) || !isset($dataUser->response->players) || empty($dataUser->response->players)) {
        echo "<header>";
        echo "<h1>Erro de ID Steam.</h1>";
        echo "<p>Erro ao processar a resposta da API do Steam. Verifique se o Steam ID é válido.</p>";
        echo "</header>";
        echo "<form action='./'><button>Tentar novamente</button></form>";
        exit;
    }

    // *** PASSO 7: OBTER A LISTA DE JOGOS ***

    $games = $data->response->games;
    $playerInfo = $dataUser->response->players[0];

    // Verifica se o usuário possui jogos.
    if (empty($games)) {
        echo "<header>";
        echo "<h1>Erro ao procurar jogos.</h1>";
        echo "<p>O usurio com Steam ID {$steamID} não possui jogos em sua biblioteca, o perfil ou a listagem de inventário é privado.</p>";
        echo "</header>";
        echo "<p><strong>Para alterar sua visibilidade:</strong></p>";
        echo "<ol><li>Depois de logar, clique na sua imagem de perfil no canto superior direito da tela;</li><li>Selecione ''Meu perfil''</a>;</li><li>Selecione ''Editar perfil'';</li><li>Por fim, selecione ''Configuraões de privacidade''.</li></ol>";
        echo "<form action='./'><button>Tentar novamente</button></form>";

        exit; // Encerra o script se o usuário não tiver jogos.
    }
    if (empty($playerInfo)) {
        echo "<header>";
        echo "<h1>Erro ao procurar usuário.</h1>";
        echo "<p>O usuário com Steam ID {$steamID} não possui jogos em sua biblioteca, o perfil ou a listagem de inventário é privado.</p>";
        echo "</header>";
        echo "<p><strong>Para alterar sua visibilidade:</strong></p>";
        echo "<ol><li>Depois de logar, clique na sua imagem de perfil no canto superior direito da tela;</li><li>Selecione ''Meu perfil''</a>;</li><li>Selecione ''Editar perfil'';</li><li>Por fim, selecione ''Configurações de privacidade''.</li></ol>";
        echo "<form action='./'><button>Tentar novamente</button></form>";

        exit; // Encerra o script se o usuário não tiver jogos.
    }

    // *** PASSO 8: SORTEAR UM JOGO ALEATÓRIO ***

    // Utiliza a função array_rand para obter um índice aleatório do array de jogos.
    $randomIndex1 = array_rand($games);
    $randomIndex2 = array_rand($games);
    $randomIndex3 = array_rand($games);
    $randomIndex4 = array_rand($games);
    $username = $playerInfo->personaname;

    // Obtm o jogo aleatório usando o índice sorteado.
    //$jogoSorteado = $games[$randomIndex];
    $jogoSorteado1 = $games[$randomIndex1];
    $jogoSorteado2 = $games[$randomIndex2];
    $jogoSorteado3 = $games[$randomIndex3];
    $jogoSorteado4 = $games[$randomIndex4];

    // *** PASSO 9: EXIBIR O JOGO SORTEADO COMO SUGESTÃO ***
    $steamStoreLink1 = "https://store.steampowered.com/app/{$jogoSorteado1->appid}/";
    $steamStoreLink2 = "https://store.steampowered.com/app/{$jogoSorteado2->appid}/";
    $steamStoreLink3 = "https://store.steampowered.com/app/{$jogoSorteado3->appid}/";
    $steamStoreLink4 = "https://store.steampowered.com/app/{$jogoSorteado4->appid}/";


    echo "<header>";
    echo "<h1><img src='./assets/randomplay_logo_p.svg' alt='RandomPlay.me logo' class='logo p'><span>Sugestão de jogo aleatório para <strong>{$username}</strong></span></h1>";
    // echo "<p><a href='{$steamStoreLink}' target='_blank'><img src='http://cdn.akamai.steamstatic.com/steam/apps/{$jogoSorteado->appid}/capsule_231x87.jpg' alt='{$jogoSorteado->name}' class='capsule'></a></p>";
    // echo "<p><a href='{$steamStoreLink}' target='_blank'><img src='http://cdn.akamai.steamstatic.com/steam/apps/{$jogoSorteado->appid}/logo.png' alt='{$jogoSorteado->name}'></a></p>";
    echo "<p><a href='{$steamStoreLink1}' target='_blank'><img src='http://cdn.akamai.steamstatic.com/steam/apps/{$jogoSorteado1->appid}/header.jpg' alt='{$jogoSorteado->name}' class='capsule'></a></p>";
    //echo "<h1><a href='{$steamStoreLink1}' target='_blank'>{$jogoSorteado1->name}</a></h1>";
    echo "<form action='{$steamStoreLink1}' target='_blank'><button class='play'>Jogar {$jogoSorteado1->name}</button></form>";
    echo "</header>";
    echo "<h2>Outras sugestões</h2>";
    echo "<div id='extras'>";
    echo "<a href='{$steamStoreLink2}' target='_blank'><img src='http://cdn.akamai.steamstatic.com/steam/apps/{$jogoSorteado2->appid}/header_292x136.jpg' alt='{$jogoSorteado2->name}' class='capsule'></a>";
    echo "<a href='{$steamStoreLink3}' target='_blank'><img src='http://cdn.akamai.steamstatic.com/steam/apps/{$jogoSorteado3->appid}/header_292x136.jpg' alt='{$jogoSorteado3->name}' class='capsule'></a>";
    echo "<a href='{$steamStoreLink4}' target='_blank'><img src='http://cdn.akamai.steamstatic.com/steam/apps/{$jogoSorteado4->appid}/header_292x136.jpg' alt='{$jogoSorteado4->name}' class='capsule'></a>";
    echo "</div>";
    echo "<div id='acoes'><form action='./'><button class='terciario'>Trocar de ID Steam</button></form><form method='get'><input type='hidden' name='steamid' value='{$steamID}'><button class='secundario'>Ver outra sugestão</button></form></div>";


    // *** PASSO 10: INFORMAÇÕES ADICIONAIS (OPCIONAL) ***
    // Você pode adicionar mais informações sobre o jogo, como imagem, descrição, etc.,
    // se a API retornar esses dados ou buscar em outra API usando o appid.

    ?>
    </body>
</html>