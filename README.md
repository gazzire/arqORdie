# Arq OR die

Arquivo grande, direto de aparelho para aparelho.

Sem subir para nuvem, sem picar em partes. Você escolhe o arquivo, passa o código, e ele atravessa direto para o outro aparelho.

## Antes de usar, o combinado honesto

- **Sem limite artificial de tamanho.** O limite real é o espaço e a internet dos dois aparelhos. Arquivo de vários GB vai, só demora o que a conexão deixar.
- **Os dois aparelhos online ao mesmo tempo.** Não há nuvem no meio: se quem envia fechar o aplicativo, a transferência para e retoma de onde parou quando voltar.
- **Criptografia de ponta a ponta.** O arquivo vai direto entre os aparelhos pela conexão WebRTC. O servidor só apresenta os dois pelo código e nunca vê o conteúdo.
- **Código só para quem vai receber.** Quem tiver o código pode pedir o arquivo. Passe o código só para a pessoa certa, e confira nome e tamanho antes de aceitar.

## Como vai funcionar

1. Quem envia toca em **Enviar arquivo**, escolhe o arquivo e recebe um código curto.
2. Quem recebe toca em **Receber arquivo** e digita o código.
3. Quem recebe confere nome e tamanho, e aceita.
4. A transferência anda direto entre os aparelhos, com progresso, pausa e cancelamento.

## Estado

Em construção, pedaço por pedaço.

- [x] Pedaço 1: apresentação
- [ ] Pedaço 2: tela inicial, enviar e receber
- [ ] Pedaço 3: visual
- [ ] Pedaço 4: enviar, escolher arquivo e gerar código
- [ ] Pedaço 5: receber, conferir e aceitar
- [ ] Pedaço 6: transferência direta, progresso, pausa e retomada
- [ ] Pedaço 7: teste neste aparelho, página no ar e teste real entre dois aparelhos

O programa só será anunciado como funcionando depois do teste real entre dois aparelhos, com arquivo atravessando de verdade e integridade conferida.

## Feito por

André Luiz Gazire Maia, GAZIRE.inc: gazire.com.br
