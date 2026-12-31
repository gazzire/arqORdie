# Arq OR die

<p align="center">
  <a href="https://gazzire.github.io/arqORdie/"><img src="https://img.shields.io/badge/%E2%96%B6%20ABRIR%20O%20ARQ%20OR%20DIE-07875a?style=for-the-badge" alt="Abrir o Arq OR die" height="48"></a>
  <a href="https://gazzire.github.io/arqORdie/"><img src="https://img.shields.io/badge/%E2%96%B6%20OPEN%20ARQ%20OR%20DIE-10222e?style=for-the-badge" alt="Open Arq OR die" height="48"></a>
</p>

<p align="center"><strong>Sem cadastro, sem senha. &nbsp;|&nbsp; No sign-up, no password.</strong></p>

Arquivo grande, direto de aparelho para aparelho.

Sem subir para nuvem, sem picar em partes. Você escolhe o arquivo, passa o código ou mostra o QR, e ele atravessa direto para o outro aparelho.

O endereço acima é a página pública do programa. Ela abre para qualquer pessoa depois que os pedaços estiverem fundidos e a página pública estiver ligada no repositório.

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

1. **Tela estática**, em português e inglês, português como padrão, escolha guardada no aparelho, botões grandes de entrada, sem cadastro e sem senha.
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

---

# Arq OR die in English

Large files, straight from device to device.

No cloud upload, no splitting into parts. You pick the file, share the code or show the QR, and it crosses directly to the other device.

The address at the top is the program's public page. It opens for anyone once the pieces are merged and the public page is turned on in the repository.

## How to use

1. The sender taps **Send a file**, chooses one or more files and creates the code.
2. The sender shares the code only with the receiver, or shows the QR on screen.
3. The receiver taps **Receive a file**, types the code or scans the QR with the camera.
4. The receiver checks name and size, and only then accepts.
5. The transfer runs straight between the devices, with progress, speed, pause, resume and cancel.
6. If the connection drops, both come back with the same code and the transfer resumes where it left off, without sending everything again.
7. At the end, integrity is checked. A file that does not check out is flagged and must not be used.

## Before you use it, the honest deal

- **No artificial size limit.** The real limit is storage and internet on both devices. A file of several GB will go, it just takes as long as the connection allows.
- **Both devices online at the same time.** There is no cloud in between: if the sender closes the app, the transfer stops and resumes where it left off when they return.
- **End-to-end encryption.** The file goes straight between the devices over the WebRTC connection. The server only introduces the two by code and never sees the content.
- **Code only for the receiver.** Anyone with the code can ask for the file. Share the code only with the right person, and check name and size before accepting.
- **A very closed network may not open the direct connection.** Without a relay server, some pairs of networks may not reach each other. Only the real test between two devices proves this.
- **Streaming save when the browser allows it.** When it does not, the file stays in memory until it finishes and the screen warns you: with a very large file, memory may run out.

## Architecture

Three separate layers, so one can be swapped without rebuilding the program:

1. **Static screen**, in Portuguese and English, Portuguese by default, choice saved on the device, large entry buttons, no sign-up and no password.
2. **Device introduction**, a swappable layer: the pairing code introduces the two and the QR is generated locally on the device, never by an outside service that receives the code.
3. **Transfer engine**, straight between the devices, in chunks with flow control, per-chunk checking, whole-file integrity summary, pause, cancel and resume from the confirmed point.

## Check the engine

`node teste.js`

## Status

Complete code built in real pieces:

- [x] Piece 1: presentation
- [x] Piece 2: home screen, send and receive
- [x] Piece 3: visual design, large entry buttons and Portuguese and English
- [x] Piece 4: send, choose files, create code and QR
- [x] Piece 5: receive, type the code or scan the QR, check and accept
- [x] Piece 6: direct transfer, progress, pause, cancel, resume and integrity
- [x] Piece 7: test on this device and this presentation in both languages

The program will only be announced as working after the real test between two devices, with a file actually crossing and integrity checked. That test is still pending.

## Made by

André Luiz Gazire Maia, GAZIRE.inc: gazire.com.br
