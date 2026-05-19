# Sistema Padrao de Apresentacao de Resultados

Este prototipo transforma o modelo atual de PowerPoint em uma aplicacao web de gestao e apresentacao de resultados.

## O que ja esta contemplado

- Menu principal por segmento: Energia, TIM e Operacoes Variadas.
- Submenus por operador/supervisor.
- Acesso por perfil antes de liberar a visao.
- Usuario administrador de teste: Allan, senha 1234, com acesso a todas as operacoes.
- Modo Datashow para apresentacao em tela grande.
- Indicadores com meta: Capacity, Absenteismo, Qualidade, Pausa, Turnover, Tempo Logado e Media de Contribuicao.
- Funil com mes anterior, mes atual parcial, percentuais e comparativo de dias uteis.
- Faturamento com meta e percentual alcancado.
- Quartil por turno com dispersao entre 1o e 4o quartil, considerando o 1o quartil como 100%.
- Mapa digital para operacoes com acoes digitais e producao por canal.
- Insights e pontos de observacao obrigatorios.
- Aba livre para analises do supervisor.
- Encerramento com frase motivacional.

## Como abrir

Abra o arquivo `index.html` no navegador.

No prototipo, a senha de cada supervisor segue a planilha anexa de teste. Em producao, CPF/senha nao deve ficar gravado em JavaScript visivel no navegador.

Para testar acesso geral, selecione `Allan - Administrador` e use a senha `1234`. Depois disso, escolha qualquer operacao no menu lateral. O botao `Modo Datashow` aumenta a leitura e limpa elementos secundarios para apresentacao.

Para testar bloqueio de supervisor, entre com um perfil comum e depois tente clicar em outro supervisor. O sistema bloqueia a tela e exige sair da sessao para entrar com outro usuario e senha.

## Publicacao online

Este projeto e estatico, entao pode ser publicado diretamente no Vercel, Netlify, GitHub Pages ou em qualquer hospedagem de site estatico.

### Vercel

1. Acesse `https://vercel.com/new`.
2. Importe um repositorio contendo a pasta `sistema-resultados` ou arraste a pasta pela interface, se disponivel na sua conta.
3. Framework: `Other`.
4. Build command: deixe vazio.
5. Output directory: deixe vazio ou `.`.
6. Publique.

### Netlify

1. Acesse `https://app.netlify.com/drop`.
2. Arraste a pasta `sistema-resultados`.
3. O Netlify gera um link publico automaticamente.

Antes de compartilhar fora da empresa, substitua as senhas de teste por autenticacao segura no Apps Script/backend.

## Integracao recomendada com Google Sheets

Para producao, use Google Sheets como base de dados e Google Apps Script como camada segura de leitura/escrita.

Abas recomendadas:

- `Usuarios`: nome, email, perfil_id, operacao, segmento, senha_hash, ativo.
- `Indicadores`: competencia, perfil_id, capacity, absenteismo, qualidade, pausa, turnover, tempo_logado, media_contribuicao.
- `Funil`: competencia, perfil_id, dias_uteis, discagem, alo, cpc, promessas.
- `Faturamento`: competencia, perfil_id, meta, realizado.
- `Quartil`: competencia, perfil_id, turno, q1, q2, q3, q4.
- `Digital`: competencia, perfil_id, canal, producao, operacoes_ativas.
- `Insights`: competencia, perfil_id, tipo, texto, responsavel, prazo, status.
- `Analises`: competencia, perfil_id, texto_livre, atualizado_por, atualizado_em.

## Regras de seguranca

- Nao publicar CPF em frontend.
- Usar CPF apenas como senha inicial temporaria, obrigando troca no primeiro acesso.
- Armazenar somente hash da senha no Apps Script/backend.
- Validar no servidor se o usuario pode acessar o `perfil_id` solicitado.
- Registrar auditoria de alteracoes: usuario, data, aba alterada e perfil afetado.

## Contrato JSON para o sistema

O endpoint do Apps Script deve retornar:

```json
{
  "kpis": [],
  "history": [],
  "funnel": [],
  "billing": {},
  "quartiles": [],
  "digital": [],
  "insights": []
}
```

Esse formato permite manter a apresentacao padrao e trocar apenas a fonte de dados.
