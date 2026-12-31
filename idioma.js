"use strict";

/* Inglês e português. Inglês é o padrão, a escolha fica guardada no aparelho. */
(function () {
  const textos = {
    pt: {
      tituloPagina: "Arq OR die: arquivo grande, direto de aparelho para aparelho",
      descricaoPagina: "Arquivo grande, direto de aparelho para aparelho, sem nuvem no meio. Você escolhe o arquivo, passa o código, e ele atravessa direto para o outro aparelho. Sem cadastro, sem senha.",
      estado: "Teste real entre dois aparelhos ainda pendente",
      titulo: "Arquivo grande, direto de aparelho para aparelho.",
      chamada: "Sem subir para nuvem, sem picar em partes. Você escolhe o arquivo, passa o código, e ele atravessa direto para o outro aparelho. Sem cadastro, sem senha.",
      enviarTitulo: "Enviar arquivo",
      enviarTexto: "Vídeo pesado, pasta de fotos, o que for",
      receberTitulo: "Receber arquivo",
      receberTexto: "Com o código de quem vai enviar",
      escolherArquivos: "Escolha um ou vários arquivos",
      avisoEnviarInicial: "O arquivo fica neste aparelho até quem recebe aceitar.",
      passeCodigo: "Passe este código só para quem vai receber, ou mostre o QR:",
      gerarCodigo: "Gerar código e aguardar",
      copiarCodigo: "Copiar código",
      cancelarEnvio: "Cancelar envio",
      digiteCodigo: "Digite o código de quem vai enviar",
      conectar: "Conectar",
      lerQr: "Ler QR pela câmera",
      pararCamera: "Parar câmera",
      avisoReceberInicial: "Confira nome e tamanho antes de aceitar. Nada é gravado antes do seu aceite.",
      aceitar: "Aceitar e receber",
      recusar: "Recusar",
      transferencia: "Transferência",
      pausar: "Pausar",
      continuar: "Continuar",
      cancelar: "Cancelar",
      testeTitulo: "Testar neste aparelho",
      testeTexto: "Cria dois pares neste mesmo aparelho, manda um arquivo de teste entre eles e confere a integridade. Isso prova o motor aqui dentro. Não substitui o teste real entre dois aparelhos.",
      combinadoTitulo: "Antes de usar, o combinado honesto",
      combinado1Titulo: "Sem limite artificial de tamanho.",
      combinado1: "O limite real é o espaço e a internet dos dois aparelhos. Arquivo de vários GB vai, só demora o que a conexão deixar.",
      combinado2Titulo: "Os dois aparelhos online ao mesmo tempo.",
      combinado2: "Não há nuvem no meio: se quem envia fechar o aplicativo, a transferência para e retoma de onde parou quando voltar.",
      combinado3Titulo: "Criptografia de ponta a ponta.",
      combinado3: "O arquivo vai direto entre os aparelhos pela conexão WebRTC. O servidor só apresenta os dois pelo código e nunca vê o conteúdo.",
      combinado4Titulo: "Código só para quem vai receber.",
      combinado4: "Quem tiver o código pode pedir o arquivo. Passe o código só para a pessoa certa, e confira nome e tamanho antes de aceitar.",
      rodape: "Arq OR die, feito por André Luiz Gazire Maia, GAZIRE.inc",
      de: "de",
      salvar: "Salvar {nome}",
      qrNaoCarregou: "QR não carregou. Passe o código digitado.",
      conectadoAguardandoAceite: "Aparelho conectado. Aguardando quem recebe conferir nome e tamanho e aceitar.",
      aceitoTransferindo: "Aceito. Transferindo direto entre os aparelhos.",
      conferindoArquivo: "Conferindo a integridade de {nome} antes de mandar.",
      receptorPausou: "Quem recebe pausou. Aguardando continuar.",
      transferindo: "Transferindo direto entre os aparelhos.",
      enviadoConferido: "Enviado e conferido. Pode fechar esta tela.",
      envioConcluido: "Envio concluído com integridade conferida.",
      envioCancelado: "Envio cancelado.",
      quedaEnvio: "A conexão caiu. Deixe esta tela aberta com o mesmo código: quando quem recebe voltar, retoma de onde parou, sem reenviar tudo.",
      apresentacaoNaoCarregou: "A apresentação dos aparelhos não carregou. Confira a internet e recarregue a página.",
      codigoCriado: "Código criado. Aguardando quem recebe conectar. Deixe esta tela aberta.",
      prontoPasseCodigo: "Pronto. Passe o código ou mostre o QR para quem vai receber.",
      codigoEmUso: "Este código já estava em uso. Gerando outro código.",
      apresentacaoFalhouGerar: "A apresentação dos aparelhos falhou. Confira a internet e tente gerar o código de novo.",
      reconectadoRetomando: "Reconectado. Retomando de onde parou, sem reenviar tudo.",
      confiraComParcial: "Confira nome e tamanho. Há parte já recebida neste aparelho: ao aceitar, retoma de onde parou.",
      confiraAntesAceitar: "Confira nome e tamanho. Só aceite se for o arquivo esperado.",
      recusado: "Recusado. Nada foi gravado.",
      memoriaAviso: "Este navegador não deixou gravar em fluxo. O arquivo fica na memória até terminar: em arquivo muito grande, pode faltar memória. O aviso é honesto, o limite é do navegador.",
      aceitoRecebendo: "Aceito. Recebendo direto do outro aparelho.",
      arquivoChegou: "{nome} chegou inteiro e a integridade conferiu.",
      recebidoConferido: "Recebido e conferido. Toque em Salvar na lista se o download não começou sozinho.",
      quedaRecebimento: "A conexão caiu. A parte recebida ficou guardada neste aparelho. Toque em Continuar para reconectar com o mesmo código e retomar sem reenviar tudo.",
      remetenteCancelou: "Quem envia cancelou. O código antigo não vale mais: peça um novo.",
      remetentePausou: "Quem envia pausou. Aguardando continuar.",
      receptorFalhou: "Quem recebe avisou uma falha na conferência. O arquivo não foi confirmado.",
      acoesRotulo: "Enviar ou receber arquivo",
      progressoRotulo: "Progresso da transferência",
      qrRotulo: "QR com o endereço e o código de recebimento",
      codigoIncompleto: "Código incompleto ou com letra trocada. Confira e tente de novo.",
      procurandoRemetente: "Procurando quem vai enviar pelo código...",
      conectadoAguardandoLista: "Conectado. Aguardando nome e tamanho para você conferir.",
      naoConectou: "Não deu para conectar. Confira se quem envia está com a tela aberta e o código certo.",
      ninguemAguardando: "Ninguém aguardando com este código. Quem envia precisa estar com a tela aberta.",
      apresentacaoFalhou: "A apresentação dos aparelhos falhou. Confira a internet e tente de novo.",
      cameraNaoLeQr: "Este navegador não lê QR pela câmera aqui dentro. Aponte a câmera do aparelho para o QR, ou digite o código.",
      aponteCamera: "Aponte a câmera para o QR de quem vai enviar.",
      cameraNaoAbriu: "A câmera não abriu. Autorize a câmera ou digite o código.",
      testeCriando: "Criando dois pares neste aparelho e mandando o arquivo de teste...",
      testePassou: "Teste neste aparelho passou: {tamanho} atravessaram entre os dois pares e a integridade conferiu. Falta o teste real entre dois aparelhos.",
      testeFalhouIntegridade: "Teste neste aparelho falhou na conferência de integridade.",
      testeNaoCompletou: "Teste neste aparelho não completou: {erro}",
      testeDemorou: "O teste demorou demais.",
      arquivosEscolhidos: "{quantidade} arquivo(s), {tamanho} no total. Gere o código quando estiver pronto.",
      codigoCopiado: "Código copiado: {codigo}",
      naoCopiou: "Não deu para copiar sozinho. O código é {codigo}",
      envioCanceladoCodigo: "Envio cancelado. O código antigo não vale mais.",
      pausado: "Pausado. Os dois aparelhos precisam continuar com a tela aberta.",
      continuando: "Continuando a transferência.",
      canceladoNesteAparelho: "Transferência cancelada neste aparelho.",
      codigoLidoQr: "Código lido do QR. Toque em Conectar para ver nome e tamanho antes de aceitar.",
      conexaoCaiu: "A conexão caiu.",
      transferenciaCancelada: "Transferência cancelada.",
      receptorRecusou: "Quem recebe recusou a transferência.",
      receptorCancelou: "Quem recebe cancelou a transferência.",
      arquivoIncompleto: "Arquivo {nome} chegou incompleto.",
      integridadeNaoConferiu: "A integridade de {nome} não conferiu. Não use este arquivo.",
      pedacoInvalido: "Chegou um pedaço inválido. A transferência foi interrompida por segurança.",
      pedacoDesconhecido: "Chegou pedaço de arquivo desconhecido.",
      pedacoForaOrdem: "Chegou pedaço fora de ordem. Reconecte com o mesmo código para retomar.",
      faltamSegundos: "faltam {n} s",
      faltamMinutos: "faltam {m} min {s} s",
      faltamHoras: "faltam {h} h {m} min",
      aceitoProximoPedaco: "Quem recebe aceitou. A transferência entra no próximo pedaço do programa.",
      aceiteEnviadoProximoPedaco: "Aceite enviado. A transferência entra no próximo pedaço do programa."
    },
    en: {
      tituloPagina: "Arq OR die: large files, straight from device to device",
      descricaoPagina: "Large files, straight from device to device, with no cloud in between. You pick the file, share the code, and it crosses directly to the other device. No sign-up, no password.",
      estado: "Real two-device test still pending",
      titulo: "Large files, straight from device to device.",
      chamada: "No cloud upload, no splitting into parts. You pick the file, share the code, and it crosses directly to the other device. No sign-up, no password.",
      enviarTitulo: "Send a file",
      enviarTexto: "Heavy video, photo folder, whatever it is",
      receberTitulo: "Receive a file",
      receberTexto: "With the sender's code",
      escolherArquivos: "Choose one or more files",
      avisoEnviarInicial: "The file stays on this device until the receiver accepts.",
      passeCodigo: "Share this code only with the receiver, or show the QR:",
      gerarCodigo: "Create code and wait",
      copiarCodigo: "Copy code",
      cancelarEnvio: "Cancel sending",
      digiteCodigo: "Type the sender's code",
      conectar: "Connect",
      lerQr: "Scan QR with camera",
      pararCamera: "Stop camera",
      avisoReceberInicial: "Check name and size before accepting. Nothing is saved before you accept.",
      aceitar: "Accept and receive",
      recusar: "Refuse",
      transferencia: "Transfer",
      pausar: "Pause",
      continuar: "Resume",
      cancelar: "Cancel",
      testeTitulo: "Test on this device",
      testeTexto: "Creates two peers on this same device, sends a test file between them and checks integrity. This proves the engine in here. It does not replace the real test between two devices.",
      combinadoTitulo: "Before you use it, the honest deal",
      combinado1Titulo: "No artificial size limit.",
      combinado1: "The real limit is storage and internet on both devices. A file of several GB will go, it just takes as long as the connection allows.",
      combinado2Titulo: "Both devices online at the same time.",
      combinado2: "There is no cloud in between: if the sender closes the app, the transfer stops and resumes where it left off when they return.",
      combinado3Titulo: "End-to-end encryption.",
      combinado3: "The file goes straight between the devices over the WebRTC connection. The server only introduces the two by code and never sees the content.",
      combinado4Titulo: "Code only for the receiver.",
      combinado4: "Anyone with the code can ask for the file. Share the code only with the right person, and check name and size before accepting.",
      rodape: "Arq OR die, made by André Luiz Gazire Maia, GAZIRE.inc",
      de: "of",
      salvar: "Save {nome}",
      qrNaoCarregou: "The QR did not load. Share the typed code.",
      conectadoAguardandoAceite: "Device connected. Waiting for the receiver to check name and size and accept.",
      aceitoTransferindo: "Accepted. Transferring straight between the devices.",
      conferindoArquivo: "Checking the integrity of {nome} before sending.",
      receptorPausou: "The receiver paused. Waiting to resume.",
      transferindo: "Transferring straight between the devices.",
      enviadoConferido: "Sent and checked. You can close this screen.",
      envioConcluido: "Sending finished with integrity checked.",
      envioCancelado: "Sending canceled.",
      quedaEnvio: "The connection dropped. Keep this screen open with the same code: when the receiver returns, it resumes where it left off, without sending everything again.",
      apresentacaoNaoCarregou: "The device introduction did not load. Check your internet and reload the page.",
      codigoCriado: "Code created. Waiting for the receiver to connect. Keep this screen open.",
      prontoPasseCodigo: "Ready. Share the code or show the QR to the receiver.",
      codigoEmUso: "This code was already in use. Creating another code.",
      apresentacaoFalhouGerar: "The device introduction failed. Check your internet and try creating the code again.",
      reconectadoRetomando: "Reconnected. Resuming where it left off, without sending everything again.",
      confiraComParcial: "Check name and size. Part of it is already on this device: when you accept, it resumes where it left off.",
      confiraAntesAceitar: "Check name and size. Only accept if it is the expected file.",
      recusado: "Refused. Nothing was saved.",
      memoriaAviso: "This browser would not let us save as a stream. The file stays in memory until it finishes: with a very large file, memory may run out. The warning is honest, the limit is the browser's.",
      aceitoRecebendo: "Accepted. Receiving straight from the other device.",
      arquivoChegou: "{nome} arrived whole and integrity checked out.",
      recebidoConferido: "Received and checked. Tap Save in the list if the download did not start by itself.",
      quedaRecebimento: "The connection dropped. The part received is saved on this device. Tap Resume to reconnect with the same code and continue without sending everything again.",
      remetenteCancelou: "The sender canceled. The old code no longer works: ask for a new one.",
      remetentePausou: "The sender paused. Waiting to resume.",
      receptorFalhou: "The receiver reported a failed check. The file was not confirmed.",
      acoesRotulo: "Send or receive a file",
      progressoRotulo: "Transfer progress",
      qrRotulo: "QR with the address and the receiving code",
      codigoIncompleto: "Code incomplete or with a wrong letter. Check it and try again.",
      procurandoRemetente: "Looking for the sender by code...",
      conectadoAguardandoLista: "Connected. Waiting for name and size for you to check.",
      naoConectou: "Could not connect. Check that the sender has the screen open and the code is right.",
      ninguemAguardando: "Nobody is waiting with this code. The sender must have the screen open.",
      apresentacaoFalhou: "The device introduction failed. Check your internet and try again.",
      cameraNaoLeQr: "This browser cannot scan QR with the camera in here. Point the device camera at the QR, or type the code.",
      aponteCamera: "Point the camera at the sender's QR.",
      cameraNaoAbriu: "The camera did not open. Allow the camera or type the code.",
      testeCriando: "Creating two peers on this device and sending the test file...",
      testePassou: "Test on this device passed: {tamanho} crossed between the two peers and integrity checked out. The real test between two devices is still missing.",
      testeFalhouIntegridade: "Test on this device failed the integrity check.",
      testeNaoCompletou: "Test on this device did not finish: {erro}",
      testeDemorou: "The test took too long.",
      arquivosEscolhidos: "{quantidade} file(s), {tamanho} in total. Create the code when you are ready.",
      codigoCopiado: "Code copied: {codigo}",
      naoCopiou: "Could not copy by itself. The code is {codigo}",
      envioCanceladoCodigo: "Sending canceled. The old code no longer works.",
      pausado: "Paused. Both devices must keep the screen open.",
      continuando: "Resuming the transfer.",
      canceladoNesteAparelho: "Transfer canceled on this device.",
      codigoLidoQr: "Code read from the QR. Tap Connect to see name and size before accepting.",
      conexaoCaiu: "The connection dropped.",
      transferenciaCancelada: "Transfer canceled.",
      receptorRecusou: "The receiver refused the transfer.",
      receptorCancelou: "The receiver canceled the transfer.",
      arquivoIncompleto: "File {nome} arrived incomplete.",
      integridadeNaoConferiu: "The integrity of {nome} did not check out. Do not use this file.",
      pedacoInvalido: "An invalid chunk arrived. The transfer was stopped for safety.",
      pedacoDesconhecido: "A chunk from an unknown file arrived.",
      pedacoForaOrdem: "A chunk arrived out of order. Reconnect with the same code to resume.",
      faltamSegundos: "{n} s left",
      faltamMinutos: "{m} min {s} s left",
      faltamHoras: "{h} h {m} min left",
      aceitoProximoPedaco: "The receiver accepted. The transfer arrives in the next piece of the program.",
      aceiteEnviadoProximoPedaco: "Acceptance sent. The transfer arrives in the next piece of the program."
    }
  };

  let atual = "en";
  try {
    const guardado = localStorage.getItem("arqordie-idioma");
    if (guardado === "en" || guardado === "pt") atual = guardado;
  } catch { /* armazenamento bloqueado: fica o inglês */ }

  function t(chave, valores) {
    let texto = (textos[atual] && textos[atual][chave]) || textos.pt[chave] || chave;
    if (valores) {
      for (const nome of Object.keys(valores)) {
        texto = texto.replaceAll("{" + nome + "}", String(valores[nome]));
      }
    }
    return texto;
  }

  function aplicar() {
    document.documentElement.lang = atual === "en" ? "en" : "pt-BR";
    document.title = t("tituloPagina");
    const descricao = document.querySelector('meta[name="description"]');
    if (descricao) descricao.setAttribute("content", t("descricaoPagina"));
    document.querySelectorAll("[data-i18n]").forEach((elemento) => {
      elemento.textContent = t(elemento.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((elemento) => {
      elemento.setAttribute("aria-label", t(elemento.getAttribute("data-i18n-aria")));
    });
    const botaoPt = document.getElementById("idioma-pt");
    const botaoEn = document.getElementById("idioma-en");
    if (botaoPt) {
      botaoPt.setAttribute("aria-pressed", String(atual === "pt"));
      botaoPt.onclick = () => definir("pt");
    }
    if (botaoEn) {
      botaoEn.setAttribute("aria-pressed", String(atual === "en"));
      botaoEn.onclick = () => definir("en");
    }
    document.dispatchEvent(new CustomEvent("arqordie-idioma", { detail: atual }));
  }

  function definir(idioma) {
    atual = idioma === "en" ? "en" : "pt";
    try { localStorage.setItem("arqordie-idioma", atual); } catch { /* sem armazenamento */ }
    aplicar();
  }

  window.ArqIdioma = {
    t,
    aplicar,
    definir,
    get atual() { return atual; },
    textos
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", aplicar);
  } else {
    aplicar();
  }
})();
