# Painel micro-frontends

Um painel em **Vue 3** que carrega, em tempo de execução, um módulo de relatórios feito em **React 19** e publicado separado, com **Module Federation**. Login e tema são do painel e chegam no módulo por um contrato tipado.

**[Ver funcionando](https://joaopsf.github.io/painel-micro-frontends/)** · tem um menu "Simular" pra derrubar o módulo, deixar a rede lenta ou publicar um módulo com contrato incompatível.

## O problema

Empresa cresce, o painel interno cresce junto, e um dia são quatro times mexendo no mesmo repositório. Um deploy do time de relatórios espera o do time de cadastro, um bug na tela de faturas derruba o painel inteiro, e ninguém consegue atualizar o framework porque é tudo ou nada.

Micro-frontend resolve isso separando o deploy: cada time publica o seu pedaço quando quiser, e o painel monta os pedaços na hora. O preço é alto, e a seção [Quando vale a pena](#quando-vale-a-pena-e-quando-não-vale) fala disso sem rodeio.

## O que dá pra fazer

- Entrar como uma de três pessoas (login simulado), cada uma com permissões diferentes.
- Abrir **Relatórios**: o painel busca o `remoteEntry.js` do módulo React, mostra um esqueleto enquanto isso e monta o módulo quando chega.
- Trocar o tema claro/escuro no topo e ver o módulo mudar junto, sem recarregar.
- Clicar em **Abrir** num cliente do relatório: o módulo pede pelo barramento e o painel navega pra ficha.
- Trocar de pessoa com o relatório aberto: os valores em reais e o botão de exportar somem na hora.
- Em **Simular**, derrubar o módulo, deixar a rede lenta ou fingir um deploy com contrato 1.x, e ver o painel tratar cada caso sem quebrar.
- Acompanhar, embaixo do relatório, tudo o que passa pelo barramento nos dois sentidos.

## Decisões técnicas

**Monorepo com npm workspaces, três pacotes.**

```
apps/painel              host: Vue 3 + TypeScript + Vite
apps/modulo-relatorios   remote: React 19 + TypeScript + Vite + @module-federation/vite
packages/contrato        tipos, eventos, versão e barramento. A única coisa que os dois conhecem.
```

O módulo não importa nada do painel e o painel não importa nada do módulo. Os dois dependem só de `@painel/contrato`. Numa empresa com times separados, o contrato viraria um pacote versionado no registry; aqui ele é consumido pelo código-fonte, sem passo de build.

**Builds separados de verdade.** Cada app tem o seu `vite build`. O CI junta os dois num `dist` só, com o painel na raiz e o módulo em `/modulo-relatorios/` ([`scripts/montar-dist.mjs`](scripts/montar-dist.mjs)). Dá pra publicar um sem o outro: o painel não sabe nada do build do módulo, só o endereço.

**O endereço do módulo é lido em tempo de execução.** O painel não declara `remotes` no build. Ele lê [`modulos.json`](apps/painel/public/modulos.json) ao abrir a tela e registra o remote na hora com `@module-federation/runtime` ([`federacao.ts`](apps/painel/src/modulos/federacao.ts)). Trocar a URL do módulo, ou voltar uma versão, é editar um JSON, sem publicar o painel de novo.
Como esse arquivo é dado de fora, a URL passa por [`resolverUrlDoModulo`](apps/painel/src/modulos/carregador.ts): só aceita a mesma origem do painel ou uma origem liberada em `VITE_ORIGENS_LIBERADAS`. Sem isso, quem mexesse no JSON faria o painel executar código de qualquer lugar.

**Por que o painel usa o runtime e não o plugin.** O plugin `@module-federation/vite` está no módulo, que é quem expõe código. No painel ele só serviria pra declarar remotes no build (o que eu não quero, pelo motivo acima) e pra compartilhar dependências, e não há o que compartilhar: o painel é Vue e o módulo é React. Se houvesse dois módulos React na mesma tela, `react` e `react-dom` entrariam em `shared` como singleton.

**A fronteira é o DOM, não um componente.** O módulo expõe `montar(elemento, props)` e devolve uma função de desmontar. Vue não renderiza componente React nem o contrário, então o contrato é "aqui está uma `div`, desenhe nela". Isso também deixa o módulo livre pra trocar de framework sem o painel perceber.

**Estilo isolado com Shadow DOM, tema por custom properties.** O módulo desenha dentro de um Shadow DOM: o CSS dele não vaza pro painel e o do painel não entra nele. O que atravessa são as CSS custom properties, por herança. O contrato define os nomes (`--mf-fundo`, `--mf-destaque`… em [`tema.ts`](packages/contrato/src/tema.ts)); o painel troca os valores no `<html>` e o módulo pinta com eles. Além do CSS, o painel emite `tema:mudou` pra o que o módulo decidir em JavaScript.
O layout do módulo usa container query, não media query: ele não sabe que espaço o painel vai dar pra ele.

**Barramento tipado, com um canal por lado** ([`barramento.ts`](packages/contrato/src/barramento.ts)):
- O painel emite `tema:mudou` e `sessao:mudou`. O módulo emite `modulo:pronto`, `cliente:abrir` e `aviso:mostrar`. O tipo do canal só deixa cada lado emitir o que é dele.
- Como o módulo pode ter sido publicado com outra versão, cada evento também é checado em tempo de execução. Evento desconhecido, emitido pelo lado errado ou com dados fora do formato é recusado e aparece no histórico como recusado.
- Ouvinte com erro não derruba os outros nem quem emitiu.
- Cada módulo montado ganha um canal próprio. Ao desmontar, o painel fecha o canal: os ouvintes saem e o que o módulo emitir depois (um `setTimeout` esquecido, por exemplo) é ignorado.
- O barramento é passado como argumento pro `montar`, não fica em `window`. Dependência explícita é mais fácil de testar e não vaza entre módulos.

**O módulo pede, o painel decide.** "Abrir cliente X" é um pedido. Quem confere a permissão `clientes:ver` e navega é o painel ([`ligar.ts`](apps/painel/src/modulos/ligar.ts)). O módulo não conhece o roteador.

**Sessão e permissões pelo contrato.** O módulo recebe a `Sessao` (pessoa, permissões, validade) na montagem e as trocas por `sessao:mudou`. Não recebe token: quem fala com a API em nome da pessoa é o painel. O painel nem busca o módulo pra quem não tem `relatorios:ver`, e o módulo confere de novo, porque pode ser montado por outro host. Isso é experiência, não segurança: a segurança de verdade fica na API.

**Versão do contrato com semver** ([`versao.ts`](packages/contrato/src/versao.ts)). O módulo exporta a versão com que foi construído. Antes de montar, o painel compara:
- major diferente: não monta e explica por quê;
- minor do módulo mais nova: monta e avisa que o que for novo será ignorado;
- igual ou mais velha na mesma major: monta.

**Falha isolada.** [`ModuloRemoto.vue`](apps/painel/src/componentes/ModuloRemoto.vue) tem quatro estados: carregando (esqueleto com o formato do relatório), pronto, falhou e incompatível. Fora do ar, tempo esgotado (10s), arquivo que não é módulo e erro dentro do `montar` caem todos no mesmo lugar: um aviso no espaço do módulo com "Tentar de novo" e o detalhe técnico recolhido. Menu, clientes e login continuam funcionando. Resposta que chega depois de a pessoa sair da tela é descartada.
Dentro do módulo, um error boundary do React segura erro de renderização e avisa o painel pelo barramento.
O "Módulo fora do ar" do menu Simular aponta o painel pra um endereço que não existe. O erro que aparece é o erro real do Module Federation, não um `throw` de mentira.

**O módulo roda sozinho.** Abrir `/modulo-relatorios/` mostra o módulo com um host mínimo que cumpre o mesmo contrato ([`isolado.tsx`](apps/modulo-relatorios/src/isolado.tsx)). É o que o time do módulo usaria no dia a dia, sem subir o painel.

## Quando vale a pena (e quando não vale)

Micro-frontend resolve problema de **organização**, não de tecnologia. Vale quando:

- **Vários times precisam publicar sem esperar uns pelos outros.** Esse é o motivo principal. Se o gargalo é a fila de deploy e a coordenação entre times, separar o deploy ajuda.
- **Partes do produto têm ritmos muito diferentes.** O checkout muda toda semana e a área de configurações muda duas vezes por ano.
- **Há uma migração gradual pela frente.** Um painel antigo em AngularJS pode receber telas novas em React ou Vue uma por vez, sem reescrever tudo.
- **Uma parte não pode derrubar as outras.** Com a fronteira certa, o relatório quebrado vira um aviso no canto, não uma tela branca.

Não vale quando:

- **É um time só, ou dois que conversam todo dia.** Um monorepo bem organizado, com módulos e lazy loading por rota, entrega o mesmo isolamento de código sem a fronteira de rede. É o caso da maioria dos projetos.
- **O motivo é "cada time quer usar o framework que gosta".** Dois frameworks na mesma tela é mais JavaScript pro usuário baixar, dois jeitos de fazer formulário, dois design systems pra manter iguais.
- **O produto é pequeno ou ainda está achando o formato.** Contrato entre partes que mudam toda semana vira atrito toda semana.

O custo que aparece só depois:

- **Peso.** Aqui o módulo traz o próprio React (cerca de 75 KB com gzip) além do Vue do painel. Com dependências compartilhadas o número cai, mas aí as versões precisam combinar entre times.
- **Contrato é API pública.** Renomear um evento vira uma migração coordenada, com versão, período de convivência e aviso.
- **Consistência visual dá trabalho.** Tokens no contrato ajudam, mas componente, espaçamento e microinteração tendem a divergir.
- **Mais coisa pra observar.** Erro em produção pode ser do painel, do módulo ou da combinação de versões dos dois. Log e monitoramento precisam saber de qual deploy veio cada pedaço.
- **Teste de integração fica mais difícil.** Cada lado testa contra o contrato, mas a combinação real só aparece com os dois publicados.

Resumo: se a dor é técnica, quase sempre há solução mais barata. Se a dor é de times e deploy, micro-frontend é uma das poucas que resolvem.

## Estrutura

```
packages/contrato/src/
  versao.ts           semver e regra de compatibilidade
  sessao.ts           Sessao, Permissao, pode()
  tema.ts             nomes dos tokens de tema (--mf-*)
  eventos.ts          eventos de cada lado, quem pode emitir, validação em tempo de execução
  barramento.ts       barramento com um canal por lado
  modulo.ts           o que um módulo remoto expõe (montar, versão)
apps/modulo-relatorios/src/
  montar.tsx          o que o Module Federation expõe: Shadow DOM + React
  Relatorio.tsx       a tela do relatório
  relatorio.ts        regras do relatório (puras): período, atraso, totais, CSV
  GuardaDeErro.tsx    error boundary do módulo
  isolado.tsx         host mínimo pra rodar o módulo sozinho
apps/painel/src/
  modulos/
    carregador.ts     resultado de carregar: pronto, incompatível, fora do ar, tempo esgotado
    federacao.ts      lê modulos.json e carrega pelo runtime do Module Federation
    ligar.ts          o que o painel faz quando o módulo pede algo
  componentes/
    ModuloRemoto.vue  esqueleto, fallback, montar e desmontar
  estado/             sessão, tema, barramento, avisos e simulação
  paginas/            entrar, início, clientes, cliente, relatórios
scripts/montar-dist.mjs   junta os dois builds no dist final
```

## Como rodar

```bash
npm install
npm run dev:modulo   # módulo em http://localhost:5174/modulo-relatorios/
npm run dev:painel   # painel em http://localhost:5173 (em outro terminal)
npm test             # testes dos três pacotes
npm run typecheck    # tsc no contrato e no módulo, vue-tsc no painel
npm run lint         # oxlint em tudo, falha com qualquer aviso
npm run build && npm run preview   # dist final em http://localhost:4173
```

No desenvolvimento, o painel faz proxy de `/modulo-relatorios` pra porta 5174, então o caminho do módulo é o mesmo de produção. Node 24 ou mais novo.

## Testes

Vitest, com Testing Library no React e Vue Test Utils no Vue. 57 testes:

- **contrato**: entrega nos dois sentidos, tipo que impede o módulo de emitir evento do painel, recusa em tempo de execução de evento desconhecido, do lado errado ou com dados fora do formato, ouvinte com erro isolado, desinscrever no meio da entrega, canal encerrado ignora o módulo, regras de semver.
- **carregador**: pronto, módulo dentro de `default`, minor mais nova com aviso, major diferente, fora do ar, tempo esgotado com relógio controlado, formato inválido, URL de origem não liberada ou com protocolo estranho.
- **ModuloRemoto**: esqueleto enquanto carrega, montar recebe sessão, tema e canal, fallback com "Tentar de novo" que se recupera, incompatível não monta, erro no `montar` fica contido, sair da tela desmonta e fecha o canal, resposta atrasada é ignorada.
- **painel**: `cliente:abrir` navega, sem permissão recusa e avisa, login guarda e expira a sessão e emite `sessao:mudou`, tema troca o `data-tema` e emite `tema:mudou`, rota protegida volta pra onde a pessoa queria depois do login, guia abre, fecha e lembra.
- **módulo**: regras do relatório (janela de dias, atraso x em aberto, ordenação, CSV pro Excel em português), "Abrir" emite o pedido, permissões escondem valores e exportar, sessão e tema trocam pelo barramento sem remontar, `montar` desenha no Shadow DOM e limpa ao desmontar.

O CI (GitHub Actions) roda lint, tipos, testes e build a cada push, confere que o `remoteEntry.js` saiu na pasta certa e publica no GitHub Pages quando passa na `main`.

`npm audit` aponta 5 avisos moderados, todos de `glob` e `minimatch` puxados pelo `@vue/test-utils` (via `js-beautify`). São só de desenvolvimento e não vão pro site.

## O que muda num produto real

- Cada app num repositório e num pipeline próprios, publicando em pastas com versão (`/modulo-relatorios/1.8.0/`), e o `modulos.json` servido por um serviço que permite apontar pra versão anterior em um clique.
- `Content-Security-Policy` liberando só as origens dos módulos, além da checagem de origem que já existe.
- Teste de contrato no CI de cada lado: o módulo roda contra o host mínimo, o painel roda contra um módulo falso, os dois contra a mesma versão do pacote de contrato.
- Monitoramento com a versão de cada módulo em cada erro.
- Sessão por cookie `httpOnly` e o painel como único dono das chamadas autenticadas.

## Autor

João Paulo da Silva Ferreira · [joaopaulo.omniahub.com.br](https://joaopaulo.omniahub.com.br) · [LinkedIn](https://www.linkedin.com/in/jo%C3%A3o-paulo-da-silva-ferreira-682aa423/)

Licença MIT.
