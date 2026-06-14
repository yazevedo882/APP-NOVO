import { NextResponse } from 'next/server';

export async function POST(request) {
  const { enunciado, opcoes, correta, disciplina, assunto } = await request.json();

  const LETRAS = ['A', 'B', 'C', 'D'];
  const opcoesTexto = opcoes.map((o, i) => `${LETRAS[i]}) ${o}`).join('\n');

  const prompt = `Você é um professor de ${disciplina} explicando a resolução de uma questão sobre ${assunto}.

Questão: ${enunciado}

Alternativas:
${opcoesTexto}

Resposta correta: ${correta}

Explique em 3-4 linhas por que a alternativa ${correta} está correta, de forma clara e didática.`;

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 300,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  const data = await res.json();
  const explicacao = data.content?.[0]?.text || 'Não foi possível gerar a explicação.';
  return NextResponse.json({ explicacao });
}
