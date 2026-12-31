"use strict";
/* Testes do motor, sem navegador: node teste.js */
const test = require("node:test");
const assert = require("node:assert");
const crypto = require("node:crypto");
const app = require("./aplicativo.js");

function par() {
  const fazer = () => {
    const ouvintes = {};
    return {
      open: true,
      on(nome, fn) { (ouvintes[nome] = ouvintes[nome] || []).push(fn); },
      emitir(nome, dados) { (ouvintes[nome] || []).forEach((fn) => fn(dados)); }
    };
  };
  const a = fazer();
  const b = fazer();
  const fechar = () => {
    if (!a.open) return;
    a.open = b.open = false;
    setImmediate(() => { a.emitir("close"); b.emitir("close"); });
  };
  for (const [de, para] of [[a, b], [b, a]]) {
    de.send = (dados) => {
      if (!de.open) throw new Error("fechado");
      setImmediate(() => para.emitir("data", dados));
    };
    de.close = fechar;
  }
  return [a, b];
}

const dados = new Uint8Array(crypto.randomBytes(700 * 1024));
const fonte = { nome: "a.bin", tamanho: dados.length, ler: async (i, f) => dados.slice(i, f) };

function receber(conn, extra = {}) {
  const escritor = extra.escritor || new app.EscritorMemoria();
  const resumo = extra.resumo || new app.ResumoSha256();
  const estados = [];
  const erros = [];
  const recebedor = app.criarRecebedor(conn, {
    aoManifesto: async () => ({ aceitar: true, escritores: [escritor], resumos: [resumo], retomada: [extra.retomada || 0] }),
    aoEstado: (nome) => estados.push(nome),
    aoErro: (erro) => erros.push(erro.chave)
  });
  return { escritor, resumo, recebedor, estados, erros };
}

test("resumo igual ao SHA-256 do sistema", () => {
  const r = new app.ResumoSha256();
  r.atualizar(dados.subarray(0, 1000)).atualizar(dados.subarray(1000));
  assert.strictEqual(r.concluirHex(), crypto.createHash("sha256").update(dados).digest("hex"));
});

test("código, endereço do QR e pedaço adulterado", () => {
  const c = app.gerarCodigo();
  assert.ok(app.codigoValido(c));
  assert.strictEqual(app.codigoDoTextoLido(app.montarEnderecoQr("https://x.dev/", c)), c);
  const pacote = new Uint8Array(app.montarPedaco(0, 0, dados.slice(0, 10)));
  pacote[30] ^= 1;
  assert.strictEqual(app.lerPedaco(pacote), null);
});

test("transfere inteiro e só termina depois do recibo", async () => {
  const [a, b] = par();
  const lado = receber(b);
  await app.enviarArquivos(a, [fonte]);
  assert.ok(lado.recebedor.terminou);
  assert.deepStrictEqual(await lado.escritor.fechar(), dados);
});

test("retoma depois de queda sem reenviar do zero", async () => {
  let [a, b] = par();
  const lado = receber(b);
  let enviados = 0;
  await assert.rejects(
    app.enviarArquivos(a, [fonte], { aoEnviarPedaco: () => { if (++enviados === 5) a.close(); } }),
    { chave: "conexaoCaiu" }
  );
  await new Promise((r) => setTimeout(r, 50));
  assert.ok(lado.estados.includes("queda"));
  const ja = lado.recebedor.confirmados[0];
  assert.ok(ja > 0 && ja < dados.length);
  [a, b] = par();
  const novo = receber(b, { escritor: lado.escritor, resumo: lado.resumo, retomada: ja });
  const posicoes = [];
  await app.enviarArquivos(a, [fonte], { aoEnviarPedaco: (i, p) => posicoes.push(p) });
  assert.strictEqual(posicoes[0], ja);
  assert.ok(novo.recebedor.terminou);
  assert.deepStrictEqual(await lado.escritor.fechar(), dados);
});

test("integridade errada: quem envia não diz que conferiu", async () => {
  const [a, b] = par();
  const lado = receber(b);
  await assert.rejects(app.enviarArquivos(a, [{ ...fonte, sha256: "0".repeat(64) }]), { chave: "receptorFalhou" });
  assert.deepStrictEqual(lado.erros, ["integridadeNaoConferiu"]);
  assert.strictEqual(lado.recebedor.terminou, false);
});

test("recusa chega a quem envia", async () => {
  const [a, b] = par();
  app.criarRecebedor(b, { aoManifesto: async () => ({ aceitar: false }) });
  await assert.rejects(app.enviarArquivos(a, [fonte]), { chave: "receptorRecusou" });
});

test("pedaço que chega depois da queda é ignorado", async () => {
  const [a, b] = par();
  const lado = receber(b);
  b.emitir("data", { tipo: "manifesto", arquivos: [{ nome: "a.bin", tamanho: dados.length }], total: dados.length });
  b.emitir("close");
  b.emitir("data", app.montarPedaco(0, 0, dados.slice(0, 10)));
  await lado.recebedor.aguardarFila();
  await new Promise((r) => setTimeout(r, 30));
  assert.ok(lado.estados.includes("queda"));
  assert.strictEqual(lado.recebedor.confirmados[0], 0);
  assert.strictEqual(lado.escritor.tamanho, 0);
  assert.ok(a.open);
});

test("o site abre em inglês e a página estática confere com os textos", () => {
  global.window = {};
  global.document = { readyState: "loading", addEventListener() {} };
  require("./idioma.js");
  const idioma = global.window.ArqIdioma;
  delete global.window;
  delete global.document;
  assert.strictEqual(idioma.atual, "en");
  const html = require("node:fs").readFileSync(__dirname + "/index.html", "utf8");
  assert.match(html, /<html lang="en">/);
  for (const [, chave, texto] of html.matchAll(/data-i18n="(\w+)"[^>]*>([^<]*)</g)) {
    assert.strictEqual(texto, idioma.textos.en[chave], chave);
  }
});
