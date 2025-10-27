<?php
// Inclui o arquivo de configuração do banco de dados
include 'db_config.php';

// Verifica se a requisição é do tipo POST
if ($_SERVER["REQUEST_METHOD"] == "POST") {

    // Validação e sanitização dos dados recebidos
    // Verifica se os campos 'nome' e 'tentativas' existem
    if (isset($_POST['nome']) && isset($_POST['tentativas'])) {
        
        // Sanitiza o nome usando a função procedural mysqli
        $nome = mysqli_real_escape_string($conn, $_POST['nome']);
        // Garante que as tentativas sejam um número inteiro
        $tentativas = (int)$_POST['tentativas'];

        // Prepara a query SQL para inserir os dados
        $sql = "INSERT INTO pontuacoes (nome_jogador, tentativas) VALUES ('$nome', $tentativas)";

        // Executa a query
        if (mysqli_query($conn, $sql)) {
            $mensagem = "Pontuação salva com sucesso!";
            $status = "success";
        } else {
            $mensagem = "Erro ao salvar a pontuação: " . mysqli_error($conn);
            $status = "error";
            // Define o código de resposta HTTP para erro no servidor
            http_response_code(500);
        }

        // Fecha a conexão com o banco
        mysqli_close($conn);

    } else {
        $mensagem = "Dados incompletos.";
        $status = "error";
        http_response_code(400); // Bad Request
    }

    // Verifica se a requisição foi feita por AJAX
    // (Usado pelo Método 1 no script.js)
    if (!empty($_SERVER['HTTP_X_REQUESTED_WITH']) && strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) == 'xmlhttprequest') {
        // Se for AJAX, retorna uma resposta JSON
        header('Content-Type: application/json');
        echo json_encode(['status' => $status, 'message' => $mensagem]);
    } else {
        // Se for um envio de formulário normal (Método 2),
        // exibe uma mensagem e redireciona
        echo $mensagem;
        echo "<br>Redirecionando para a página inicial...";
        // Redireciona de volta para o index após 3 segundos
        header("refresh:3;url=index.php");
    }

} else {
    // Se o método não for POST, redireciona para o início
    header("Location: index.php");
    exit;
}
?>
