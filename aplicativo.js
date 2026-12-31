"use strict";

/*
  Arq OR die
  Arquivo grande, direto de aparelho para aparelho.
  O servidor de apresentação só apresenta os dois aparelhos pelo código.
  O conteúdo atravessa direto entre eles, em pedaços, com integridade conferida.
*/

const TAMANHO_PEDACO = 64 * 1024;
const LIMITE_BUFFER = 1024 * 1024;
const ALFABETO_CODIGO = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const TAMANHO_CODIGO = 10;
const PREFIXO_IDENTIFICADOR = "arqordie-v1-";

function gerarCodigo() {
  const bytes = new Uint8Array(TAMANHO_CODIGO);
  crypto.getRandomValues(bytes);
  let codigo = "";
  for (const byte of bytes) codigo += ALFABETO_CODIGO[byte % ALFABETO_CODIGO.length];
  return codigo;
}

function formatarCodigo(codigo) {
  const limpo = normalizarCodigo(codigo);
  return [limpo.slice(0, 4), limpo.slice(4, 8), limpo.slice(8, 10)].filter(Boolean).join("-");
}

function normalizarCodigo(texto) {
  return String(texto || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function codigoValido(codigo) {
  const limpo = normalizarCodigo(codigo);
  return limpo.length === TAMANHO_CODIGO && [...limpo].every((c) => ALFABETO_CODIGO.includes(c));
}

function identificadorDoCodigo(codigo) {
  return PREFIXO_IDENTIFICADOR + normalizarCodigo(codigo).toLowerCase();
}

function montarEnderecoQr(enderecoAtual, codigo) {
  const url = new URL(enderecoAtual);
  url.hash = "receber=" + normalizarCodigo(codigo);
  return url.toString();
}

function codigoDoEndereco(enderecoAtual) {
  try {
    const url = new URL(enderecoAtual);
    const parametros = new URLSearchParams(url.hash.replace(/^#/, ""));
    const codigo = normalizarCodigo(parametros.get("receber") || "");
    return codigoValido(codigo) ? codigo : "";
  } catch {
    return "";
  }
}

function codigoDoTextoLido(texto) {
  const direto = normalizarCodigo(texto);
  if (codigoValido(direto)) return direto;
  const doEndereco = codigoDoEndereco(texto);
  if (doEndereco) return doEndereco;
  const achado = String(texto || "").toUpperCase().match(/[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{2}/);
  if (achado && codigoValido(achado[0])) return normalizarCodigo(achado[0]);
  return "";
}

function formatarTamanho(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return "tamanho desconhecido";
  if (bytes < 1024) return bytes + " B";
  const unidades = ["KB", "MB", "GB", "TB"];
  let valor = bytes / 1024;
  let unidade = unidades[0];
  for (let i = 1; i < unidades.length && valor >= 1024; i++) {
    valor /= 1024;
    unidade = unidades[i];
  }
  return valor.toLocaleString("pt-BR", { maximumFractionDigits: valor >= 100 ? 0 : 1 }) + " " + unidade;
}

function formatarVelocidade(bytesPorSegundo) {
  if (!bytesPorSegundo || !Number.isFinite(bytesPorSegundo)) return "";
  return formatarTamanho(bytesPorSegundo) + "/s";
}

function formatarTempo(segundos) {
  if (!Number.isFinite(segundos) || segundos < 0) return "";
  const t = typeof window !== "undefined" && window.ArqIdioma
    ? window.ArqIdioma.t
    : (chave, v) => chave === "faltamSegundos" ? "faltam " + v.n + " s"
      : chave === "faltamMinutos" ? "faltam " + v.m + " min " + v.s + " s"
      : "faltam " + v.h + " h " + v.m + " min";
  if (segundos < 60) return t("faltamSegundos", { n: Math.ceil(segundos) });
  const minutos = Math.floor(segundos / 60);
  const resto = Math.ceil(segundos % 60);
  if (minutos < 60) return t("faltamMinutos", { m: minutos, s: resto });
  return t("faltamHoras", { h: Math.floor(minutos / 60), m: minutos % 60 });
}

/* Conferência rápida de cada pedaço, para pegar pedaço trocado ou cortado. */
const TABELA_CRC = (() => {
  const tabela = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    tabela[n] = c >>> 0;
  }
  return tabela;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = TABELA_CRC[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/*
  Resumo SHA-256 em fluxo, pedaço por pedaço, sem guardar o arquivo inteiro
  na memória. O estado pode ser guardado e retomado após uma queda.
*/
const K_SHA256 = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
]);

function girarDireita(valor, bits) {
  return ((valor >>> bits) | (valor << (32 - bits))) >>> 0;
}

class ResumoSha256 {
  constructor(estado) {
    this.h = estado && estado.h ? Uint32Array.from(estado.h) : new Uint32Array([
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ]);
    this.resto = estado && estado.resto ? Uint8Array.from(estado.resto) : new Uint8Array(0);
    this.total = estado && estado.total ? estado.total : 0;
  }

  exportarEstado() {
    return { h: [...this.h], resto: [...this.resto], total: this.total };
  }

  atualizar(bytes) {
    this.total += bytes.length;
    const dados = new Uint8Array(this.resto.length + bytes.length);
    dados.set(this.resto, 0);
    dados.set(bytes, this.resto.length);
    const inteiros = Math.floor(dados.length / 64) * 64;
    for (let i = 0; i < inteiros; i += 64) this.processarBloco(dados.subarray(i, i + 64));
    this.resto = dados.slice(inteiros);
    return this;
  }

  processarBloco(bloco) {
    const w = new Uint32Array(64);
    const vista = new DataView(bloco.buffer, bloco.byteOffset, 64);
    for (let i = 0; i < 16; i++) w[i] = vista.getUint32(i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = girarDireita(w[i - 15], 7) ^ girarDireita(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = girarDireita(w[i - 2], 17) ^ girarDireita(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = this.h;
    for (let i = 0; i < 64; i++) {
      const s1 = girarDireita(e, 6) ^ girarDireita(e, 11) ^ girarDireita(e, 25);
      const escolha = (e & f) ^ (~e & g);
      const temp1 = (h + s1 + escolha + K_SHA256[i] + w[i]) >>> 0;
      const s0 = girarDireita(a, 2) ^ girarDireita(a, 13) ^ girarDireita(a, 22);
      const maioria = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (s0 + maioria) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    this.h[0] = (this.h[0] + a) >>> 0;
    this.h[1] = (this.h[1] + b) >>> 0;
    this.h[2] = (this.h[2] + c) >>> 0;
    this.h[3] = (this.h[3] + d) >>> 0;
    this.h[4] = (this.h[4] + e) >>> 0;
    this.h[5] = (this.h[5] + f) >>> 0;
    this.h[6] = (this.h[6] + g) >>> 0;
    this.h[7] = (this.h[7] + h) >>> 0;
  }

  concluirHex() {
    const copia = new ResumoSha256(this.exportarEstado());
    const bits = copia.total * 8;
    const resto = copia.resto;
    const tamanhoFinal = resto.length < 56 ? 64 : 128;
    const bloco = new Uint8Array(tamanhoFinal);
    bloco.set(resto, 0);
    bloco[resto.length] = 0x80;
    const vista = new DataView(bloco.buffer);
    vista.setUint32(tamanhoFinal - 4, bits >>> 0);
    vista.setUint32(tamanhoFinal - 8, Math.floor(bits / 4294967296));
    for (let i = 0; i < tamanhoFinal; i += 64) copia.processarBloco(bloco.subarray(i, i + 64));
    return [...copia.h].map((n) => n.toString(16).padStart(8, "0")).join("");
  }
}

async function resumirArquivo(arquivo, aoAndar) {
  const resumo = new ResumoSha256();
  let lidos = 0;
  while (lidos < arquivo.size) {
    const fim = Math.min(arquivo.size, lidos + 1024 * 1024);
    const bytes = new Uint8Array(await arquivo.slice(lidos, fim).arrayBuffer());
    resumo.atualizar(bytes);
    lidos = fim;
    if (aoAndar) aoAndar(lidos, arquivo.size);
  }
  return resumo.concluirHex();
}

/* Cabeçalho de cada pedaço que atravessa: arquivo, posição, tamanho e conferência. */
const TAMANHO_CABECALHO = 24;

function montarPedaco(indiceArquivo, posicao, bytes) {
  const pacote = new Uint8Array(TAMANHO_CABECALHO + bytes.length);
  const vista = new DataView(pacote.buffer);
  vista.setUint32(0, indiceArquivo);
  vista.setFloat64(4, posicao);
  vista.setUint32(12, bytes.length);
  vista.setUint32(16, crc32(bytes));
  vista.setUint32(20, 0x41524431);
  pacote.set(bytes, TAMANHO_CABECALHO);
  return pacote.buffer;
}

function lerPedaco(dados) {
  const bytes = dados instanceof Uint8Array ? dados : new Uint8Array(dados);
  if (bytes.length < TAMANHO_CABECALHO) return null;
  const vista = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (vista.getUint32(20) !== 0x41524431) return null;
  const tamanho = vista.getUint32(12);
  const conteudo = bytes.subarray(TAMANHO_CABECALHO, TAMANHO_CABECALHO + tamanho);
  if (conteudo.length !== tamanho) return null;
  if (crc32(conteudo) !== vista.getUint32(16)) return null;
  return {
    indiceArquivo: vista.getUint32(0),
    posicao: vista.getFloat64(4),
    conteudo: conteudo.slice()
  };
}

function* planejarPedacos(tamanhoArquivo, inicio, tamanhoPedaco) {
  const passo = tamanhoPedaco || TAMANHO_PEDACO;
  for (let posicao = inicio || 0; posicao < tamanhoArquivo; posicao += passo) {
    yield { posicao, fim: Math.min(tamanhoArquivo, posicao + passo) };
  }
}

function impressaoManifesto(arquivos) {
  return arquivos.map((a) => a.nome + "|" + a.tamanho + "|" + (a.modificado || 0)).join(";");
}

/* Tela de enviar: escolher arquivos, gerar código e QR, aguardar quem recebe. */
if (typeof document !== "undefined") {
  const $ = (id) => document.getElementById(id);
  const t = (chave, valores) => window.ArqIdioma ? window.ArqIdioma.t(chave, valores) : chave;
  const estado = { peer: null, conn: null, codigo: "", arquivos: [] };

  function mostrar(elemento, sim) { elemento.classList.toggle("oculto", !sim); }
  function aviso(id, texto, classe) {
    const elemento = $(id);
    elemento.textContent = texto;
    elemento.className = "aviso" + (classe ? " " + classe : "");
  }
  function listarArquivos(idLista, arquivos) {
    const lista = $(idLista);
    lista.innerHTML = "";
    for (const arquivo of arquivos) {
      const item = document.createElement("li");
      const nome = document.createElement("span");
      nome.textContent = arquivo.nome;
      const tamanho = document.createElement("span");
      tamanho.className = "tamanho";
      tamanho.textContent = formatarTamanho(arquivo.tamanho);
      item.append(nome, tamanho);
      lista.appendChild(item);
    }
  }
  function desenharQr(endereco) {
    const caixa = $("qr-enviar");
    caixa.innerHTML = "";
    if (typeof qrcode === "undefined") {
      caixa.textContent = t("qrNaoCarregou");
      return;
    }
    const qr = qrcode(0, "M");
    qr.addData(endereco);
    qr.make();
    caixa.innerHTML = qr.createSvgTag({ cellSize: 6, margin: 8, scalable: true });
  }
  function encerrarPar() {
    try { if (estado.conn) estado.conn.close(); } catch { /* já fechado */ }
    try { if (estado.peer) estado.peer.destroy(); } catch { /* já encerrado */ }
    estado.conn = null;
    estado.peer = null;
  }
  function iniciarEnvio() {
    if (!estado.arquivos.length) return;
    if (typeof Peer === "undefined") {
      aviso("aviso-enviar", t("apresentacaoNaoCarregou"), "erro");
      return;
    }
    encerrarPar();
    estado.codigo = gerarCodigo();
    $("codigo-enviar").textContent = formatarCodigo(estado.codigo);
    desenharQr(montarEnderecoQr(window.location.href, estado.codigo));
    mostrar($("caixa-codigo"), true);
    mostrar($("botao-copiar-codigo"), true);
    mostrar($("botao-cancelar-envio"), true);
    $("botao-gerar-codigo").disabled = true;
    aviso("aviso-enviar", t("codigoCriado"));
    const peer = new Peer(identificadorDoCodigo(estado.codigo), { debug: 0 });
    estado.peer = peer;
    peer.on("open", () => aviso("aviso-enviar", t("prontoPasseCodigo")));
    peer.on("connection", (conn) => {
      estado.conn = conn;
      conn.on("open", () => {
        conn.send({
          tipo: "manifesto",
          arquivos: estado.arquivos.map((a) => ({
            nome: a.name, tamanho: a.size, tipoArquivo: a.type || "", modificado: a.lastModified || 0
          })),
          total: estado.arquivos.reduce((soma, a) => soma + a.size, 0)
        });
        aviso("aviso-enviar", t("conectadoAguardandoAceite"));
      });
      conn.on("data", (dados) => {
        if (dados && dados.tipo === "aceite") aviso("aviso-enviar", t("aceitoProximoPedaco"), "sucesso");
        if (dados && dados.tipo === "recusa") aviso("aviso-enviar", t("recusado"), "erro");
      });
    });
    peer.on("error", (erro) => {
      if (erro && erro.type === "unavailable-id") {
        aviso("aviso-enviar", t("codigoEmUso"), "erro");
        iniciarEnvio();
      } else {
        aviso("aviso-enviar", t("apresentacaoFalhouGerar"), "erro");
        $("botao-gerar-codigo").disabled = false;
      }
    });
  }

  function ligarTelaEnviar() {
    $("botao-enviar").addEventListener("click", () => {
      mostrar($("painel-enviar"), true);
      $("painel-enviar").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    $("entrada-arquivos").addEventListener("change", (evento) => {
      estado.arquivos = [...evento.target.files];
      listarArquivos("lista-enviar", estado.arquivos.map((a) => ({ nome: a.name, tamanho: a.size })));
      $("botao-gerar-codigo").disabled = estado.arquivos.length === 0;
      if (estado.arquivos.length) {
        const total = estado.arquivos.reduce((soma, a) => soma + a.size, 0);
        aviso("aviso-enviar", t("arquivosEscolhidos", { quantidade: estado.arquivos.length, tamanho: formatarTamanho(total) }));
      }
    });
    $("botao-gerar-codigo").addEventListener("click", iniciarEnvio);
    $("botao-copiar-codigo").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(formatarCodigo(estado.codigo));
        aviso("aviso-enviar", t("codigoCopiado", { codigo: formatarCodigo(estado.codigo) }), "sucesso");
      } catch {
        aviso("aviso-enviar", t("naoCopiou", { codigo: formatarCodigo(estado.codigo) }), "erro");
      }
    });
    $("botao-cancelar-envio").addEventListener("click", () => {
      encerrarPar();
      mostrar($("caixa-codigo"), false);
      mostrar($("botao-copiar-codigo"), false);
      mostrar($("botao-cancelar-envio"), false);
      $("botao-gerar-codigo").disabled = estado.arquivos.length === 0;
      aviso("aviso-enviar", t("envioCanceladoCodigo"), "erro");
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ligarTelaEnviar);
  else ligarTelaEnviar();
}

/* Tela de receber: digitar código ou ler QR, conferir nome e tamanho, aceitar ou recusar. */
if (typeof document !== "undefined") {
  const $ = (id) => document.getElementById(id);
  const t = (chave, valores) => window.ArqIdioma ? window.ArqIdioma.t(chave, valores) : chave;
  const estadoReceber = { peer: null, conn: null, cameraFluxo: null, cameraAtiva: false };

  function mostrar(elemento, sim) { elemento.classList.toggle("oculto", !sim); }
  function aviso(id, texto, classe) {
    const elemento = $(id);
    elemento.textContent = texto;
    elemento.className = "aviso" + (classe ? " " + classe : "");
  }
  function listarArquivos(idLista, arquivos) {
    const lista = $(idLista);
    lista.innerHTML = "";
    for (const arquivo of arquivos) {
      const item = document.createElement("li");
      const nome = document.createElement("span");
      nome.textContent = arquivo.nome;
      const tamanho = document.createElement("span");
      tamanho.className = "tamanho";
      tamanho.textContent = formatarTamanho(arquivo.tamanho);
      item.append(nome, tamanho);
      lista.appendChild(item);
    }
  }
  function pararCamera() {
    estadoReceber.cameraAtiva = false;
    if (estadoReceber.cameraFluxo) {
      for (const trilha of estadoReceber.cameraFluxo.getTracks()) trilha.stop();
      estadoReceber.cameraFluxo = null;
    }
    mostrar($("camera"), false);
    mostrar($("botao-parar-camera"), false);
  }
  async function lerQrPelaCamera() {
    if (!("BarcodeDetector" in window) || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      aviso("aviso-receber", t("cameraNaoLeQr"), "erro");
      return;
    }
    try {
      const detector = new BarcodeDetector({ formats: ["qr_code"] });
      const fluxo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      estadoReceber.cameraFluxo = fluxo;
      estadoReceber.cameraAtiva = true;
      const video = $("camera");
      video.srcObject = fluxo;
      mostrar(video, true);
      mostrar($("botao-parar-camera"), true);
      await video.play();
      aviso("aviso-receber", t("aponteCamera"));
      while (estadoReceber.cameraAtiva) {
        const achados = await detector.detect(video);
        for (const achado of achados) {
          const codigo = codigoDoTextoLido(achado.rawValue || "");
          if (codigo) {
            pararCamera();
            $("entrada-codigo").value = formatarCodigo(codigo);
            conectarRecebimento();
            return;
          }
        }
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
    } catch {
      pararCamera();
      aviso("aviso-receber", t("cameraNaoAbriu"), "erro");
    }
  }
  function conectarRecebimento() {
    const codigo = normalizarCodigo($("entrada-codigo").value);
    if (!codigoValido(codigo)) {
      aviso("aviso-receber", t("codigoIncompleto"), "erro");
      return;
    }
    if (typeof Peer === "undefined") {
      aviso("aviso-receber", t("apresentacaoNaoCarregou"), "erro");
      return;
    }
    try { if (estadoReceber.peer) estadoReceber.peer.destroy(); } catch { /* já encerrado */ }
    aviso("aviso-receber", t("procurandoRemetente"));
    const peer = new Peer({ debug: 0 });
    estadoReceber.peer = peer;
    peer.on("open", () => {
      const conn = peer.connect(identificadorDoCodigo(codigo), { reliable: true });
      estadoReceber.conn = conn;
      conn.on("open", () => aviso("aviso-receber", t("conectadoAguardandoLista")));
      conn.on("data", async (dados) => {
        if (!dados || dados.tipo !== "manifesto") return;
        listarArquivos("lista-receber", dados.arquivos);
        aviso("aviso-receber", t("confiraAntesAceitar"));
        mostrar($("botoes-aceite"), true);
        const aceitou = await new Promise((resolve) => {
          $("botao-aceitar").onclick = () => resolve(true);
          $("botao-recusar").onclick = () => resolve(false);
        });
        mostrar($("botoes-aceite"), false);
        if (!aceitou) {
          conn.send({ tipo: "recusa" });
          aviso("aviso-receber", t("recusado"), "erro");
          return;
        }
        conn.send({ tipo: "aceite", retomada: dados.arquivos.map(() => 0) });
        aviso("aviso-receber", t("aceiteEnviadoProximoPedaco"), "sucesso");
      });
      conn.on("error", () => aviso("aviso-receber", t("naoConectou"), "erro"));
    });
    peer.on("error", (erro) => {
      if (erro && erro.type === "peer-unavailable") aviso("aviso-receber", t("ninguemAguardando"), "erro");
      else aviso("aviso-receber", t("apresentacaoFalhou"), "erro");
    });
  }

  function ligarTelaReceber() {
    $("botao-receber").addEventListener("click", () => {
      mostrar($("painel-receber"), true);
      const painelEnviar = $("painel-enviar");
      if (painelEnviar) mostrar(painelEnviar, false);
      $("painel-receber").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    $("botao-conectar").addEventListener("click", conectarRecebimento);
    $("entrada-codigo").addEventListener("keydown", (evento) => {
      if (evento.key === "Enter") conectarRecebimento();
    });
    $("botao-ler-qr").addEventListener("click", lerQrPelaCamera);
    $("botao-parar-camera").addEventListener("click", pararCamera);
    const codigoDoQr = codigoDoEndereco(window.location.href);
    if (codigoDoQr) {
      $("entrada-codigo").value = formatarCodigo(codigoDoQr);
      mostrar($("painel-receber"), true);
      aviso("aviso-receber", t("codigoLidoQr"));
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ligarTelaReceber);
  else ligarTelaReceber();
}
