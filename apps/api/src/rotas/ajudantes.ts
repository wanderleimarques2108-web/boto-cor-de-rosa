/*
 * AJUDANTES
 * ---------
 * Pequenas funções reaproveitadas por todas as rotas.
 * Assim evitamos repetir o mesmo código em vários arquivos.
 */

// Devolve uma resposta de erro no formato { "erro": "mensagem" }.
// Status 400 = "o pedido veio com problema" (padrão).
// Status 404 = "não encontrado".
// Status 409 = "conflito": o pedido é válido, mas choca com o que já está no banco
//              (ex.: emprestar um livro que já está emprestado).
// Status 500 = "erro no servidor": a culpa não é do pedido.
export function erro(mensagem: string, status: number = 400) {
  return Response.json({ erro: mensagem }, { status: status });
}

// Confere se os campos obrigatórios vieram preenchidos.
// Devolve uma mensagem de erro, ou null se estiver tudo certo.
// Obs.: "any" diz ao TypeScript "aceite qualquer coisa aqui".
export function verificarObrigatorios(dados: any, campos: string[]) {
  for (const campo of campos) {
    const valor = dados[campo];
    if (valor === undefined || valor === null || String(valor).trim() === "") {
      return `O campo "${campo}" é obrigatório.`;
    }
  }
  return null;
}

// Lê o corpo do pedido como JSON.
// Se o corpo não for um JSON válido, devolve null (em vez de "quebrar" a rota).
export async function lerCorpo(req: Request): Promise<any> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

// O SQLite devolve mensagens em inglês e bem técnicas.
// Aqui traduzimos as mais comuns para uma resposta que o usuário entenda.
export function traduzirErroDoBanco(mensagemOriginal: string) {
  if (mensagemOriginal.includes("UNIQUE constraint failed: emprestimos.exemplar_id")) {
    return erro("Este exemplar já tem um empréstimo em aberto. Registre a devolução antes de emprestar de novo.", 409);
  }
  if (mensagemOriginal.includes("UNIQUE constraint failed")) {
    return erro("Já existe um cadastro com esses dados (por exemplo, o mesmo código de exemplar).", 409);
  }
  if (mensagemOriginal.includes("FOREIGN KEY constraint failed")) {
    return erro("O exemplar informado não existe.", 404);
  }
  if (mensagemOriginal.includes("CHECK constraint failed")) {
    return erro("A data de devolução deve ser igual ou posterior à data de retirada.");
  }
  // Não conhecemos o problema: os detalhes ficam só no terminal da API.
  return erro("Erro inesperado no servidor. Tente de novo.", 500);
}
