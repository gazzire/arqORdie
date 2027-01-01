# Arq OR die

<p align="center"><a href="README.md"><img src="https://img.shields.io/badge/Read%20in-English-1f6feb?style=for-the-badge" alt="Read in English"></a></p>

<p align="center">
  <a href="https://gazzire.github.io/arqORdie/"><img src="https://img.shields.io/badge/%E2%96%B6%20ABRIR%20ARQ%20OR%20DIE-07875a?style=for-the-badge" alt="Abrir Arq OR die" height="64"></a>
</p>

<p align="center"><strong>No sign-up, no password. &nbsp;|&nbsp; Sem cadastro, sem senha.</strong></p>

Arquivo grande, direto de aparelho para aparelho.

Sem subir para nuvem, sem picar em partes. Você escolhe o arquivo, passa o código ou mostra o QR, e ele atravessa direto para o outro aparelho.

O endereço acima é a página pública do programa.

## Como usar

1. Quem envia toca em **Enviar arquivo**, escolhe um ou vários arquivos e gera o código.
2. Quem envia passa o código só para quem vai receber, ou mostra o QR na tela.
3. Quem recebe toca em **Receber arquivo**, digita o código ou lê o QR pela câmera.
4. Quem recebe confere nome e tamanho, e só então aceita.
5. A transferência anda direto entre os aparelhos, com progresso, velocidade, pausa, continuar e cancelar.
6. Se a conexão cair, os dois voltam com o mesmo código e a transferência retoma de onde parou, sem reenviar tudo.
7. No fim, a integridade é conferida. Arquivo que não confere é avisado e não deve ser usado.

## Antes de usar, o combinado honesto

- **Sem limite artificial de tamanho.** O limite real é o espaço e a internet dos dois aparelhos. Arquivo de vários GB vai, só demora o que a conexão deixar.
- **Os dois aparelhos online ao mesmo tempo.** Não há nuvem no meio: se quem envia fechar o aplicativo, a transferência para e retoma de onde parou quando voltar.
- **Criptografia de ponta a ponta.** O arquivo vai direto entre os aparelhos pela conexão WebRTC. O servidor só apresenta os dois pelo código e nunca vê o conteúdo.
- **Código só para quem vai receber.** Quem tiver o código pode pedir o arquivo. Passe o código só para a pessoa certa, e confira nome e tamanho antes de aceitar.
- **Rede muito fechada pode não abrir a conexão direta.** Sem servidor de retransmissão, alguns pares de redes podem não se alcançar. Isso só o teste real entre dois aparelhos prova.
- **Gravação em fluxo quando o navegador deixa.** Quando não deixa, o arquivo fica na memória até terminar e a tela avisa: em arquivo muito grande, pode faltar memória.

## Arquitetura

Três camadas separadas, para trocar uma sem refazer o programa:

1. **Tela estática**, em português e inglês, inglês como padrão, escolha guardada no aparelho, botões grandes de entrada, sem cadastro e sem senha.
2. **Apresentação dos aparelhos**, camada trocável: o código de pareamento apresenta os dois e o QR é gerado localmente no aparelho, nunca por serviço externo que receba o código.
3. **Motor de transferência**, direto entre os aparelhos, em pedaços com controle de fluxo, conferência de cada pedaço, resumo de integridade do arquivo inteiro, pausa, cancelar e retomada pelo ponto confirmado.

## Conferir o motor

`node teste.js`

## Estado

Código completo construído em pedaços reais:

- [x] Pedaço 1: apresentação
- [x] Pedaço 2: tela inicial, enviar e receber
- [x] Pedaço 3: visual, botões grandes de entrada e português e inglês
- [x] Pedaço 4: enviar, escolher arquivos, gerar código e QR
- [x] Pedaço 5: receber, digitar código ou ler QR, conferir e aceitar
- [x] Pedaço 6: transferência direta, progresso, pausa, cancelar, retomada e integridade
- [x] Pedaço 7: testar neste aparelho e esta apresentação nos dois idiomas

O programa só será anunciado como funcionando depois do teste real entre dois aparelhos, com arquivo atravessando de verdade e integridade conferida. Esse teste segue pendente.

## Feito por

André Luiz Gazire Maia, GAZIRE.inc: gazire.com.br
