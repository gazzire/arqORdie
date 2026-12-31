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
  return valor.toLocaleString(typeof window !== "undefined" && window.ArqIdioma && window.ArqIdioma.atual === "pt" ? "pt-BR" : "en-US", { maximumFractionDigits: valor >= 100 ? 0 : 1 }) + " " + unidade;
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

/* Motor de transferência, separado da tela e da apresentação dos aparelhos. */

class EscritorMemoria {
  constructor() {
    this.partes = [];
    this.tamanho = 0;
  }
  async escrever(posicao, bytes) {
    this.partes.push({ posicao, bytes: bytes.slice() });
    this.tamanho = Math.max(this.tamanho, posicao + bytes.length);
  }
  async fechar() {
    const tudo = new Uint8Array(this.tamanho);
    for (const parte of this.partes) tudo.set(parte.bytes, parte.posicao);
    return tudo;
  }
}

function esperar(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function bufferDoCanal(conn) {
  if (conn.dataChannel && typeof conn.dataChannel.bufferedAmount === "number") {
    return conn.dataChannel.bufferedAmount;
  }
  if (typeof conn.bufferSize === "number") return conn.bufferSize;
  return 0;
}

async function resumirFonte(arquivo, aoAndar) {
  const resumo = new ResumoSha256();
  let lidos = 0;
  while (lidos < arquivo.tamanho) {
    const fim = Math.min(arquivo.tamanho, lidos + 1024 * 1024);
    resumo.atualizar(await arquivo.ler(lidos, fim));
    lidos = fim;
    if (aoAndar) aoAndar(lidos, arquivo.tamanho);
  }
  return resumo.concluirHex();
}

async function enviarArquivos(conn, arquivos, opcoes) {
  const opts = opcoes || {};
  const controle = opts.controle || { pausado: false, cancelado: false };
  const total = arquivos.reduce((soma, a) => soma + a.tamanho, 0);
  let aceite = null;
  let resolverAceite;
  let rejeitarAceite;
  const promessaAceite = new Promise((resolve, reject) => {
    resolverAceite = resolve;
    rejeitarAceite = reject;
  });
  let resolverRecibo;
  let rejeitarRecibo;
  const promessaRecibo = new Promise((resolve, reject) => {
    resolverRecibo = resolve;
    rejeitarRecibo = reject;
  });
  promessaAceite.catch(() => {});
  promessaRecibo.catch(() => {});
  let erroRemoto = null;
  function falhar(erro) {
    rejeitarAceite(erro);
    rejeitarRecibo(erro);
  }
  const confirmados = arquivos.map(() => 0);
  let caiu = false;
  let terminou = false;

  function totalConfirmado() {
    return confirmados.reduce((soma, n) => soma + n, 0);
  }
  function avisarProgresso() {
    if (opts.aoProgresso) opts.aoProgresso(totalConfirmado(), total);
  }

  conn.on("data", (dados) => {
    if (!dados || typeof dados !== "object" || dados instanceof ArrayBuffer || ArrayBuffer.isView(dados)) return;
    if (dados.tipo === "aceite") {
      aceite = dados;
      const retomada = Array.isArray(dados.retomada) ? dados.retomada : [];
      arquivos.forEach((arquivo, i) => {
        confirmados[i] = Math.min(arquivo.tamanho, Math.max(0, retomada[i] || 0));
      });
      avisarProgresso();
      resolverAceite(dados);
    } else if (dados.tipo === "recusa") {
      rejeitarAceite(Object.assign(new Error("Quem recebe recusou a transferência."), { chave: "receptorRecusou" }));
    } else if (dados.tipo === "confirmado") {
      const i = dados.indiceArquivo;
      if (arquivos[i]) confirmados[i] = Math.max(confirmados[i], Math.min(arquivos[i].tamanho, dados.bytes || 0));
      avisarProgresso();
    } else if (dados.tipo === "pausar") {
      controle.pausado = true;
      if (opts.aoEstado) opts.aoEstado("pausado-remoto");
    } else if (dados.tipo === "continuar") {
      controle.pausado = false;
      if (opts.aoEstado) opts.aoEstado("continuando");
    } else if (dados.tipo === "cancelar") {
      controle.cancelado = true;
      falhar(Object.assign(new Error("Quem recebe cancelou a transferência."), { chave: "receptorCancelou" }));
    } else if (dados.tipo === "recebido") {
      resolverRecibo();
    } else if (dados.tipo === "erro") {
      erroRemoto = Object.assign(new Error("Quem recebe avisou uma falha na conferência."), { chave: "receptorFalhou" });
      falhar(erroRemoto);
    }
  });
  conn.on("close", () => {
    caiu = true;
    if (!terminou) falhar(Object.assign(new Error("A conexão caiu."), { chave: "conexaoCaiu" }));
  });
  conn.on("error", () => {
    caiu = true;
    if (!terminou) falhar(Object.assign(new Error("A conexão caiu."), { chave: "conexaoCaiu" }));
  });

  const enviarSeguro = (dados) => {
    try {
      conn.send(dados);
    } catch {
      caiu = true;
      throw Object.assign(new Error("A conexão caiu."), { chave: "conexaoCaiu" });
    }
  };

  enviarSeguro({
    tipo: "manifesto",
    arquivos: arquivos.map((a) => ({
      nome: a.nome,
      tamanho: a.tamanho,
      tipoArquivo: a.tipoArquivo || "",
      modificado: a.modificado || 0
    })),
    total
  });

  await promessaAceite;
  if (opts.aoEstado) opts.aoEstado("aceito");

  for (let indice = 0; indice < arquivos.length; indice++) {
    const arquivo = arquivos[indice];
    const inicio = confirmados[indice];
    if (opts.aoEstado) opts.aoEstado("conferindo", { indiceArquivo: indice, nome: arquivo.nome });
    const sha256 = arquivo.sha256 || (await resumirFonte(arquivo));
    if (caiu) throw Object.assign(new Error("A conexão caiu."), { chave: "conexaoCaiu" });
    if (controle.cancelado) throw Object.assign(new Error("Transferência cancelada."), { chave: "transferenciaCancelada" });
    enviarSeguro({ tipo: "inicio-arquivo", indiceArquivo: indice, sha256, inicio });

    for (const pedaco of planejarPedacos(arquivo.tamanho, inicio)) {
      while (controle.pausado && !controle.cancelado && !caiu) await esperar(200);
      if (controle.cancelado) {
        try { conn.send({ tipo: "cancelar" }); } catch { /* canal já fechado */ }
        throw Object.assign(new Error("Transferência cancelada."), { chave: "transferenciaCancelada" });
      }
      if (erroRemoto) throw erroRemoto;
      if (caiu || conn.open === false) throw Object.assign(new Error("A conexão caiu."), { chave: "conexaoCaiu" });
      while (bufferDoCanal(conn) > LIMITE_BUFFER && !caiu && !controle.cancelado) {
        await esperar(30);
      }
      const bytes = await arquivo.ler(pedaco.posicao, pedaco.fim);
      enviarSeguro(montarPedaco(indice, pedaco.posicao, bytes));
      if (opts.aoEnviarPedaco) opts.aoEnviarPedaco(indice, pedaco.posicao, bytes.length);
    }
    enviarSeguro({ tipo: "fim-arquivo", indiceArquivo: indice, sha256 });
  }

  enviarSeguro({ tipo: "fim-tudo", total });
  await promessaRecibo;
  terminou = true;
  if (opts.aoEstado) opts.aoEstado("enviado");
  return { total, confirmados: [...confirmados] };
}

function criarRecebedor(conn, opcoes) {
  const opts = opcoes || {};
  let manifesto = null;
  let escritores = [];
  let resumos = [];
  let hashesEsperados = [];
  let confirmados = [];
  let total = 0;
  let fila = Promise.resolve();
  let pedacosDesdeConfirmacao = 0;
  let terminou = false;
  let falhou = false;
  let caiu = false;

  function totalConfirmado() {
    return confirmados.reduce((soma, n) => soma + n, 0);
  }
  function avisarProgresso() {
    if (opts.aoProgresso) opts.aoProgresso(totalConfirmado(), total);
  }
  function confirmar(indice) {
    try {
      conn.send({ tipo: "confirmado", indiceArquivo: indice, bytes: confirmados[indice] });
    } catch { /* canal já fechado */ }
    avisarProgresso();
    if (opts.aoConfirmar) opts.aoConfirmar([...confirmados], resumos.map((r) => (r ? r.exportarEstado() : null)));
  }

  async function tratarControle(dados) {
    if (dados.tipo === "manifesto") {
      manifesto = dados;
      total = dados.total || dados.arquivos.reduce((soma, a) => soma + a.tamanho, 0);
      const decisao = await opts.aoManifesto(dados);
      if (!decisao || !decisao.aceitar) {
        conn.send({ tipo: "recusa" });
        if (opts.aoEstado) opts.aoEstado("recusado");
        return;
      }
      escritores = decisao.escritores;
      resumos = decisao.resumos || dados.arquivos.map(() => new ResumoSha256());
      confirmados = dados.arquivos.map((a, i) =>
        Math.min(a.tamanho, Math.max(0, (decisao.retomada || [])[i] || 0))
      );
      hashesEsperados = dados.arquivos.map(() => "");
      avisarProgresso();
      conn.send({ tipo: "aceite", retomada: [...confirmados] });
      if (opts.aoEstado) opts.aoEstado("aceito");
    } else if (dados.tipo === "inicio-arquivo") {
      hashesEsperados[dados.indiceArquivo] = dados.sha256 || "";
      if (opts.aoEstado) opts.aoEstado("recebendo", { indiceArquivo: dados.indiceArquivo });
    } else if (dados.tipo === "fim-arquivo") {
      const indice = dados.indiceArquivo;
      const info = manifesto.arquivos[indice];
      if (confirmados[indice] !== info.tamanho) {
        throw Object.assign(new Error("Arquivo " + info.nome + " chegou incompleto."), { chave: "arquivoIncompleto", valores: { nome: info.nome } });
      }
      const sha256 = resumos[indice].concluirHex();
      const esperado = dados.sha256 || hashesEsperados[indice];
      if (esperado && sha256 !== esperado) {
        throw Object.assign(new Error("A integridade de " + info.nome + " não conferiu. Não use este arquivo."), { chave: "integridadeNaoConferiu", valores: { nome: info.nome } });
      }
      const resultado = await escritores[indice].fechar();
      confirmar(indice);
      if (opts.aoArquivoPronto) {
        await opts.aoArquivoPronto({ indiceArquivo: indice, info, resultado, sha256 });
      }
    } else if (dados.tipo === "fim-tudo") {
      terminou = true;
      try { conn.send({ tipo: "recebido" }); } catch { /* canal já fechado */ }
      if (opts.aoEstado) opts.aoEstado("recebido");
      if (opts.aoTerminar) opts.aoTerminar({ total, confirmados: [...confirmados] });
    } else if (dados.tipo === "cancelar") {
      if (opts.aoEstado) opts.aoEstado("cancelado-remoto");
    } else if (dados.tipo === "pausar") {
      if (opts.aoEstado) opts.aoEstado("pausado-remoto");
    } else if (dados.tipo === "continuar") {
      if (opts.aoEstado) opts.aoEstado("continuando");
    }
  }

  async function tratarPedaco(dados) {
    const pedaco = lerPedaco(dados);
    if (!pedaco) throw Object.assign(new Error("Chegou um pedaço inválido. A transferência foi interrompida por segurança."), { chave: "pedacoInvalido" });
    const indice = pedaco.indiceArquivo;
    if (!manifesto || !manifesto.arquivos[indice]) throw Object.assign(new Error("Chegou pedaço de arquivo desconhecido."), { chave: "pedacoDesconhecido" });
    if (pedaco.posicao < confirmados[indice]) return;
    if (pedaco.posicao !== confirmados[indice]) {
      throw Object.assign(new Error("Chegou pedaço fora de ordem. Reconecte com o mesmo código para retomar."), { chave: "pedacoForaOrdem" });
    }
    await escritores[indice].escrever(pedaco.posicao, pedaco.conteudo);
    resumos[indice].atualizar(pedaco.conteudo);
    confirmados[indice] += pedaco.conteudo.length;
    pedacosDesdeConfirmacao++;
    if (pedacosDesdeConfirmacao >= 8 || confirmados[indice] === manifesto.arquivos[indice].tamanho) {
      pedacosDesdeConfirmacao = 0;
      confirmar(indice);
    } else {
      avisarProgresso();
    }
  }

  conn.on("data", (dados) => {
    fila = fila
      .then(() => {
        if (falhou || caiu) return undefined;
        if (dados instanceof ArrayBuffer || ArrayBuffer.isView(dados)) return tratarPedaco(dados);
        return tratarControle(dados);
      })
      .catch((erro) => {
        falhou = true;
        if (opts.aoErro) opts.aoErro(erro);
        try { conn.send({ tipo: "erro", mensagem: String(erro.message || erro) }); } catch { /* canal já fechado */ }
      });
  });
  /* A queda só é tratada depois de gravar o que já tinha chegado. */
  function aoCair() {
    fila = fila.then(() => {
      if (caiu || terminou) return;
      caiu = true;
      if (opts.aoEstado) opts.aoEstado("queda", { confirmados: [...confirmados] });
    });
  }
  conn.on("close", aoCair);
  conn.on("error", aoCair);

  return {
    get terminou() { return terminou; },
    get confirmados() { return [...confirmados]; },
    aguardarFila: () => fila
  };
}

/* Tela. Só roda no navegador. */
if (typeof document !== "undefined") {
  const $ = (id) => document.getElementById(id);
  const t = (chave, valores) => window.ArqIdioma ? window.ArqIdioma.t(chave, valores) : chave;
  const traduzirErro = (erro) => erro && erro.chave ? t(erro.chave, erro.valores) : String((erro && erro.message) || erro);
  const estado = {
    peer: null,
    conn: null,
    codigo: "",
    arquivos: [],
    controle: { pausado: false, cancelado: false },
    transferindo: false,
    terminou: false,
    manifesto: null,
    escritores: [],
    resumos: [],
    confirmados: [],
    jaAceitou: false,
    cameraFluxo: null,
    cameraAtiva: false,
    ultimoProgresso: { bytes: 0, quando: 0, velocidade: 0 }
  };

  function mostrar(elemento, sim) {
    elemento.classList.toggle("oculto", !sim);
  }

  function aviso(id, texto, classe) {
    const elemento = $(id);
    // Mensagem sem valores troca de idioma junto com a tela.
    const idioma = window.ArqIdioma;
    const chave = idioma && Object.keys(idioma.textos[idioma.atual]).find((c) => idioma.textos[idioma.atual][c] === texto);
    if (chave) elemento.setAttribute("data-i18n", chave);
    else elemento.removeAttribute("data-i18n");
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

  function atualizarProgresso(feitos, total) {
    const porcentagem = total > 0 ? Math.min(100, Math.floor((feitos / total) * 100)) : 100;
    $("progresso-barra").style.width = porcentagem + "%";
    $("progresso-caixa").setAttribute("aria-valuenow", String(porcentagem));
    $("numero-progresso").textContent = porcentagem + "%";
    $("numero-bytes").textContent = formatarTamanho(feitos) + " " + t("de") + " " + formatarTamanho(total);
    const agora = performance.now();
    const anterior = estado.ultimoProgresso;
    if (anterior.quando && agora > anterior.quando && feitos >= anterior.bytes) {
      const instantanea = ((feitos - anterior.bytes) * 1000) / (agora - anterior.quando);
      anterior.velocidade = anterior.velocidade
        ? anterior.velocidade * 0.75 + instantanea * 0.25
        : instantanea;
    }
    anterior.bytes = feitos;
    anterior.quando = agora;
    $("numero-velocidade").textContent = formatarVelocidade(anterior.velocidade);
    $("numero-tempo").textContent =
      anterior.velocidade > 0 && feitos < total
        ? formatarTempo((total - feitos) / anterior.velocidade)
        : "";
  }

  function abrirPainelTransferencia(texto) {
    mostrar($("painel-transferencia"), true);
    aviso("aviso-transferencia", texto);
    mostrar($("botao-pausar"), true);
    mostrar($("botao-cancelar-transferencia"), true);
    mostrar($("botao-continuar"), false);
    $("painel-transferencia").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function fecharBotoesTransferencia() {
    mostrar($("botao-pausar"), false);
    mostrar($("botao-continuar"), false);
    mostrar($("botao-cancelar-transferencia"), false);
  }

  function fonteDoArquivo(arquivo) {
    return {
      nome: arquivo.name,
      tamanho: arquivo.size,
      tipoArquivo: arquivo.type || "",
      modificado: arquivo.lastModified || 0,
      ler: async (inicio, fim) => new Uint8Array(await arquivo.slice(inicio, fim).arrayBuffer())
    };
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

  async function conduzirEnvio(conn) {
    estado.conn = conn;
    estado.transferindo = true;
    estado.terminou = false;
    estado.controle = { pausado: false, cancelado: false };
    abrirPainelTransferencia(t("conectadoAguardandoAceite"));
    try {
      await enviarArquivos(conn, estado.arquivos.map(fonteDoArquivo), {
        controle: estado.controle,
        aoProgresso: atualizarProgresso,
        aoEstado: (nome, detalhe) => {
          if (nome === "aceito") aviso("aviso-transferencia", t("aceitoTransferindo"));
          if (nome === "conferindo") aviso("aviso-transferencia", t("conferindoArquivo", { nome: detalhe.nome }));
          if (nome === "pausado-remoto") {
            aviso("aviso-transferencia", t("receptorPausou"));
            mostrar($("botao-pausar"), false);
            mostrar($("botao-continuar"), true);
          }
          if (nome === "continuando") {
            aviso("aviso-transferencia", t("transferindo"));
            mostrar($("botao-pausar"), true);
            mostrar($("botao-continuar"), false);
          }
        }
      });
      estado.terminou = true;
      aviso("aviso-transferencia", t("enviadoConferido"), "sucesso");
      aviso("aviso-enviar", t("envioConcluido"), "sucesso");
      fecharBotoesTransferencia();
      mostrar($("botao-cancelar-envio"), false);
    } catch (erro) {
      if (estado.controle.cancelado || (erro && ["receptorRecusou", "receptorFalhou"].includes(erro.chave))) {
        aviso("aviso-transferencia", erro && erro.chave ? traduzirErro(erro) : t("envioCancelado"), "erro");
        fecharBotoesTransferencia();
      } else {
        aviso(
          "aviso-transferencia",
          t("quedaEnvio"),
          "erro"
        );
        mostrar($("botao-pausar"), false);
        mostrar($("botao-continuar"), false);
      }
    } finally {
      estado.transferindo = false;
    }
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
    peer.on("open", () => {
      aviso("aviso-enviar", t("prontoPasseCodigo"));
    });
    peer.on("connection", (conn) => {
      conn.on("open", () => {
        // Um aparelho por vez: não derruba a transferência em andamento.
        if (estado.transferindo && estado.conn && estado.conn.open) conn.close();
        else conduzirEnvio(conn);
      });
    });
    peer.on("error", (erro) => {
      if (erro && erro.type === "unavailable-id") {
        aviso("aviso-enviar", t("codigoEmUso"), "erro");
        iniciarEnvio();
      } else if (!estado.transferindo) {
        aviso("aviso-enviar", t("apresentacaoFalhouGerar"), "erro");
        $("botao-gerar-codigo").disabled = false;
      }
    });
  }

  /* Gravação do lado de quem recebe. */
  class EscritorArquivoGuardado {
    constructor(alca, gravador) {
      this.alca = alca;
      this.gravador = gravador;
      this.aberto = true;
    }
    async escrever(posicao, bytes) {
      await this.gravador.write({ type: "write", position: posicao, data: bytes });
    }
    async guardar() {
      if (!this.aberto) return;
      this.aberto = false;
      await this.gravador.close();
    }
    async fechar() {
      await this.guardar();
      return this.alca.getFile();
    }
  }

  function guardarParciais() {
    estado.gravando = Promise.all(
      estado.escritores.map((e) => (e instanceof EscritorArquivoGuardado ? e.guardar().catch(() => {}) : null))
    );
    return estado.gravando;
  }

  function chaveRetomada(codigo) {
    return "arqordie-retomada-" + normalizarCodigo(codigo);
  }

  function guardarRetomada() {
    if (!estado.codigo || !estado.manifesto) return;
    try {
      localStorage.setItem(chaveRetomada(estado.codigo), JSON.stringify({
        impressao: impressaoManifesto(estado.manifesto.arquivos),
        confirmados: estado.confirmados,
        resumos: estado.resumos.map((r) => (r ? r.exportarEstado() : null))
      }));
    } catch { /* armazenamento cheio ou bloqueado: a retomada vale nesta sessão */ }
  }

  function lerRetomada(codigo, manifesto) {
    try {
      const bruto = localStorage.getItem(chaveRetomada(codigo));
      if (!bruto) return null;
      const dados = JSON.parse(bruto);
      if (dados.impressao !== impressaoManifesto(manifesto.arquivos)) return null;
      return dados;
    } catch {
      return null;
    }
  }

  async function prepararEscritores(manifesto, retomadaGuardada) {
    const escritores = [];
    const retomada = [];
    let usouMemoria = false;
    let pasta = null;
    await estado.gravando;
    const gravaEmFluxo = typeof FileSystemFileHandle !== "undefined" && "createWritable" in FileSystemFileHandle.prototype;
    if (gravaEmFluxo && navigator.storage && navigator.storage.getDirectory) {
      try { pasta = await navigator.storage.getDirectory(); } catch { pasta = null; }
    }
    for (let i = 0; i < manifesto.arquivos.length; i++) {
      const guardado = retomadaGuardada ? retomadaGuardada.confirmados[i] || 0 : 0;
      if (pasta) {
        const nomeGuardado = "arqordie-" + normalizarCodigo(estado.codigo).toLowerCase() + "-" + i;
        const alca = await pasta.getFileHandle(nomeGuardado, { create: true });
        const existente = await alca.getFile();
        const confirmado = existente.size >= guardado ? guardado : 0;
        const gravador = await alca.createWritable({ keepExistingData: confirmado > 0 });
        if (confirmado === 0) await gravador.truncate(0);
        else if (existente.size > confirmado) await gravador.truncate(confirmado);
        escritores.push(new EscritorArquivoGuardado(alca, gravador));
        retomada.push(confirmado);
      } else {
        usouMemoria = true;
        const anterior = estado.escritores[i];
        if (anterior instanceof EscritorMemoria && guardado > 0 && anterior.tamanho >= guardado) {
          escritores.push(anterior);
          retomada.push(guardado);
        } else {
          escritores.push(new EscritorMemoria());
          retomada.push(0);
        }
      }
    }
    return { escritores, retomada, usouMemoria };
  }

  function oferecerDownload(info, resultado) {
    const lista = $("lista-recebidos");
    const item = document.createElement("li");
    const link = document.createElement("a");
    const blob = resultado instanceof Blob
      ? resultado
      : new Blob([resultado], { type: info.tipoArquivo || "application/octet-stream" });
    link.href = URL.createObjectURL(blob);
    link.download = info.nome;
    link.textContent = t("salvar", { nome: info.nome });
    const tamanho = document.createElement("span");
    tamanho.className = "tamanho";
    tamanho.textContent = formatarTamanho(info.tamanho);
    item.append(link, tamanho);
    lista.appendChild(item);
    link.click();
  }

  function conduzirRecebimento(conn) {
    estado.conn = conn;
    estado.transferindo = true;
    estado.terminou = false;
    estado.controle = { pausado: false, cancelado: false };
    const controle = estado.controle;
    criarRecebedor(conn, {
      aoManifesto: async (manifesto) => {
        estado.manifesto = manifesto;
        listarArquivos("lista-receber", manifesto.arquivos);
        const retomadaGuardada = lerRetomada(estado.codigo, manifesto);
        const tinhaParcial = retomadaGuardada && retomadaGuardada.confirmados.some((n) => n > 0);
        if (estado.jaAceitou) {
          aviso("aviso-receber", t("reconectadoRetomando"));
        } else {
          aviso(
            "aviso-receber",
            tinhaParcial
              ? t("confiraComParcial")
              : t("confiraAntesAceitar")
          );
          mostrar($("botoes-aceite"), true);
          const aceitou = await new Promise((resolve) => {
            $("botao-aceitar").onclick = () => resolve(true);
            $("botao-recusar").onclick = () => resolve(false);
          });
          mostrar($("botoes-aceite"), false);
          if (!aceitou) {
            aviso("aviso-receber", t("recusado"), "erro");
            return { aceitar: false };
          }
          estado.jaAceitou = true;
        }
        const preparado = await prepararEscritores(manifesto, retomadaGuardada);
        estado.escritores = preparado.escritores;
        estado.confirmados = [...preparado.retomada];
        estado.resumos = manifesto.arquivos.map((info, i) => {
          const guardado = retomadaGuardada && retomadaGuardada.resumos
            ? retomadaGuardada.resumos[i]
            : null;
          return preparado.retomada[i] > 0 && guardado
            ? new ResumoSha256(guardado)
            : new ResumoSha256();
        });
        if (preparado.usouMemoria) {
          aviso(
            "aviso-receber",
            t("memoriaAviso"),
            "erro"
          );
        }
        abrirPainelTransferencia(t("aceitoRecebendo"));
        return {
          aceitar: true,
          escritores: estado.escritores,
          resumos: estado.resumos,
          retomada: preparado.retomada
        };
      },
      aoProgresso: atualizarProgresso,
      aoConfirmar: (confirmados) => {
        estado.confirmados = confirmados;
        guardarRetomada();
      },
      aoArquivoPronto: async ({ info, resultado }) => {
        oferecerDownload(info, resultado);
        aviso("aviso-transferencia", t("arquivoChegou", { nome: info.nome }), "sucesso");
      },
      aoEstado: (nome, detalhe) => {
        if (nome === "recebido") {
          estado.terminou = true;
          estado.transferindo = false;
          aviso("aviso-transferencia", t("recebidoConferido"), "sucesso");
          fecharBotoesTransferencia();
          try { localStorage.removeItem(chaveRetomada(estado.codigo)); } catch { /* sem armazenamento */ }
        }
        if (nome === "pausado-remoto") {
          aviso("aviso-transferencia", t("remetentePausou"));
          mostrar($("botao-pausar"), false);
          mostrar($("botao-continuar"), true);
        }
        if (nome === "continuando") {
          aviso("aviso-transferencia", t("transferindo"));
          mostrar($("botao-pausar"), true);
          mostrar($("botao-continuar"), false);
        }
        if (nome === "queda" && !estado.terminou) {
          estado.transferindo = false;
          guardarParciais();
          if (controle.cancelado) return;
          if (detalhe && detalhe.confirmados) estado.confirmados = detalhe.confirmados;
          guardarRetomada();
          aviso(
            "aviso-transferencia",
            t("quedaRecebimento"),
            "erro"
          );
          mostrar($("botao-pausar"), false);
          mostrar($("botao-continuar"), true);
        }
        if (nome === "cancelado-remoto") {
          controle.cancelado = true;
          guardarParciais();
          aviso("aviso-transferencia", t("remetenteCancelou"), "erro");
          fecharBotoesTransferencia();
        }
      },
      aoErro: (erro) => {
        aviso("aviso-transferencia", traduzirErro(erro), "erro");
      }
    });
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
    if (estado.codigo !== codigo) {
      estado.jaAceitou = false;
      estado.escritores = [];
      estado.resumos = [];
      estado.confirmados = [];
    }
    estado.codigo = codigo;
    encerrarPar();
    aviso("aviso-receber", t("procurandoRemetente"));
    const peer = new Peer({ debug: 0 });
    estado.peer = peer;
    peer.on("open", () => {
      const conn = peer.connect(identificadorDoCodigo(codigo), { reliable: true });
      conn.on("open", () => {
        aviso("aviso-receber", t("conectadoAguardandoLista"));
        conduzirRecebimento(conn);
      });
      conn.on("error", () => {
        aviso("aviso-receber", t("naoConectou"), "erro");
      });
    });
    peer.on("error", (erro) => {
      if (erro && erro.type === "peer-unavailable") {
        aviso("aviso-receber", t("ninguemAguardando"), "erro");
      } else if (!estado.transferindo) {
        aviso("aviso-receber", t("apresentacaoFalhou"), "erro");
      }
    });
  }

  async function lerQrPelaCamera() {
    if (!("BarcodeDetector" in window) || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      aviso("aviso-receber", t("cameraNaoLeQr"), "erro");
      return;
    }
    try {
      const detector = new BarcodeDetector({ formats: ["qr_code"] });
      const fluxo = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false
      });
      estado.cameraFluxo = fluxo;
      estado.cameraAtiva = true;
      const video = $("camera");
      video.srcObject = fluxo;
      mostrar(video, true);
      mostrar($("botao-parar-camera"), true);
      await video.play();
      aviso("aviso-receber", t("aponteCamera"));
      while (estado.cameraAtiva) {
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
        await esperar(250);
      }
    } catch {
      pararCamera();
      aviso("aviso-receber", t("cameraNaoAbriu"), "erro");
    }
  }

  function pararCamera() {
    estado.cameraAtiva = false;
    if (estado.cameraFluxo) {
      for (const trilha of estado.cameraFluxo.getTracks()) trilha.stop();
      estado.cameraFluxo = null;
    }
    mostrar($("camera"), false);
    mostrar($("botao-parar-camera"), false);
  }

  async function testarNesteAparelho() {
    if (typeof Peer === "undefined") {
      aviso("aviso-teste", t("apresentacaoNaoCarregou"), "erro");
      return;
    }
    $("botao-testar").disabled = true;
    aviso("aviso-teste", t("testeCriando"));
    const tamanho = 3 * 1024 * 1024;
    const dados = new Uint8Array(tamanho);
    for (let i = 0; i < tamanho; i++) dados[i] = (i * 31 + (i >> 8)) % 251;
    const arquivoTeste = {
      nome: "teste-arq-or-die.bin",
      tamanho,
      tipoArquivo: "application/octet-stream",
      modificado: 0,
      ler: async (inicio, fim) => dados.slice(inicio, fim)
    };
    const codigo = gerarCodigo();
    const parEnvia = new Peer(identificadorDoCodigo(codigo), { debug: 0 });
    const parRecebe = new Peer({ debug: 0 });
    try {
      const recebido = await new Promise((resolve, reject) => {
        const limite = setTimeout(() => reject(Object.assign(new Error("O teste demorou demais."), { chave: "testeDemorou" })), 60000);
        parEnvia.on("connection", (conn) => {
          conn.on("open", async () => {
            try {
              await enviarArquivos(conn, [arquivoTeste], {});
            } catch (erro) {
              clearTimeout(limite);
              reject(erro);
            }
          });
        });
        parRecebe.on("open", () => {
          const conn = parRecebe.connect(identificadorDoCodigo(codigo), { reliable: true });
          conn.on("open", () => {
            const escritor = new EscritorMemoria();
            criarRecebedor(conn, {
              aoManifesto: async () => ({
                aceitar: true,
                escritores: [escritor],
                resumos: [new ResumoSha256()],
                retomada: [0]
              }),
              aoArquivoPronto: async ({ resultado, sha256 }) => {
                clearTimeout(limite);
                resolve({ resultado, sha256 });
              },
              aoErro: (erro) => {
                clearTimeout(limite);
                reject(erro);
              }
            });
          });
        });
        parEnvia.on("error", reject);
        parRecebe.on("error", reject);
      });
      const esperado = await resumirFonte(arquivoTeste);
      const igual = recebido.resultado.length === tamanho && recebido.sha256 === esperado;
      aviso(
        "aviso-teste",
        igual
          ? t("testePassou", { tamanho: formatarTamanho(tamanho) })
          : t("testeFalhouIntegridade"),
        igual ? "sucesso" : "erro"
      );
    } catch (erro) {
      aviso("aviso-teste", t("testeNaoCompletou", { erro: traduzirErro(erro) }), "erro");
    } finally {
      try { parEnvia.destroy(); } catch { /* já encerrado */ }
      try { parRecebe.destroy(); } catch { /* já encerrado */ }
      $("botao-testar").disabled = false;
    }
  }

  function ligarTela() {
    $("idioma-pt").addEventListener("click", () => window.ArqIdioma && window.ArqIdioma.definir("pt"));
    $("idioma-en").addEventListener("click", () => window.ArqIdioma && window.ArqIdioma.definir("en"));
    $("botao-enviar").addEventListener("click", () => {
      mostrar($("painel-enviar"), true);
      mostrar($("painel-receber"), false);
      $("painel-enviar").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    $("botao-receber").addEventListener("click", () => {
      mostrar($("painel-receber"), true);
      mostrar($("painel-enviar"), false);
      $("painel-receber").scrollIntoView({ behavior: "smooth", block: "start" });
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
      estado.controle.cancelado = true;
      try { if (estado.conn) estado.conn.send({ tipo: "cancelar" }); } catch { /* canal já fechado */ }
      encerrarPar();
      mostrar($("caixa-codigo"), false);
      mostrar($("botao-copiar-codigo"), false);
      mostrar($("botao-cancelar-envio"), false);
      $("botao-gerar-codigo").disabled = estado.arquivos.length === 0;
      aviso("aviso-enviar", t("envioCanceladoCodigo"), "erro");
      fecharBotoesTransferencia();
    });
    $("botao-conectar").addEventListener("click", conectarRecebimento);
    $("entrada-codigo").addEventListener("keydown", (evento) => {
      if (evento.key === "Enter") conectarRecebimento();
    });
    $("botao-ler-qr").addEventListener("click", lerQrPelaCamera);
    $("botao-parar-camera").addEventListener("click", pararCamera);
    $("botao-pausar").addEventListener("click", () => {
      estado.controle.pausado = true;
      try { if (estado.conn) estado.conn.send({ tipo: "pausar" }); } catch { /* canal já fechado */ }
      aviso("aviso-transferencia", t("pausado"));
      mostrar($("botao-pausar"), false);
      mostrar($("botao-continuar"), true);
    });
    $("botao-continuar").addEventListener("click", () => {
      if (!estado.transferindo && estado.jaAceitou && estado.codigo) {
        conectarRecebimento();
        return;
      }
      estado.controle.pausado = false;
      try { if (estado.conn) estado.conn.send({ tipo: "continuar" }); } catch { /* canal já fechado */ }
      aviso("aviso-transferencia", t("continuando"));
      mostrar($("botao-pausar"), true);
      mostrar($("botao-continuar"), false);
    });
    $("botao-cancelar-transferencia").addEventListener("click", () => {
      estado.controle.cancelado = true;
      try { if (estado.conn) estado.conn.send({ tipo: "cancelar" }); } catch { /* canal já fechado */ }
      encerrarPar();
      estado.transferindo = false;
      aviso("aviso-transferencia", t("canceladoNesteAparelho"), "erro");
      fecharBotoesTransferencia();
    });
    $("botao-testar").addEventListener("click", testarNesteAparelho);

    const codigoDoQr = codigoDoEndereco(window.location.href);
    if (codigoDoQr) {
      $("entrada-codigo").value = formatarCodigo(codigoDoQr);
      mostrar($("painel-receber"), true);
      aviso("aviso-receber", t("codigoLidoQr"));
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ligarTela);
  } else {
    ligarTela();
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    gerarCodigo,
    formatarCodigo,
    normalizarCodigo,
    codigoValido,
    identificadorDoCodigo,
    montarEnderecoQr,
    codigoDoEndereco,
    codigoDoTextoLido,
    formatarTamanho,
    crc32,
    ResumoSha256,
    montarPedaco,
    lerPedaco,
    planejarPedacos,
    impressaoManifesto,
    EscritorMemoria,
    enviarArquivos,
    criarRecebedor,
    TAMANHO_PEDACO
  };
}
