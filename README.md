# Sistema de Controle de Manutenção em Tempo Real

Projeto acadêmico — Técnico em Desenvolvimento de Sistemas | SENAI

## Objetivo
Aplicação web para registrar e acompanhar solicitações de manutenção, com autenticação, histórico e atualização automática dos chamados para todos os usuários conectados.

## Tecnologias
- HTML5, CSS3 e JavaScript (ES Modules)
- Firebase Authentication (e-mail e senha)
- Cloud Firestore (banco NoSQL em nuvem)
- Firestore `onSnapshot` para sincronização em tempo real
- Vercel para publicação

## Funcionalidades
- Cadastro e login de usuários.
- Painel com indicadores de total, pendentes, em atendimento e resolvidos.
- Abertura de chamados com título, equipamento, local, descrição, prioridade e responsável.
- Alteração de status sem recarregar a página.
- Atualização automática em todas as sessões conectadas.
- Busca por texto e filtro por prioridade/status.
- Histórico preservado no Firestore.
- Interface responsiva para desktop e celular.

## Configuração do Firebase
1. Acesse https://console.firebase.google.com/ e crie um projeto.
2. Em Authentication → Sign-in method, habilite **E-mail/senha**.
3. Em Firestore Database, crie um banco de dados.
4. Nas configurações do projeto, adicione um aplicativo Web e copie o objeto `firebaseConfig`.
5. Abra `firebase-config.js` e substitua os valores de exemplo pelos dados reais do Firebase. O arquivo `firebase-config.example.js` serve como modelo.
6. Na aba Regras do Firestore, publique o conteúdo do arquivo `firestore.rules`.
7. Em Authentication → Settings, configure os domínios autorizados. Adicione o domínio de produção da Vercel depois do deploy.

> O arquivo `firebase-config.js` contém a configuração pública do aplicativo web. Nunca coloque senhas de contas, chaves privadas ou credenciais administrativas no front-end.

## Executar localmente
Como o projeto usa módulos JavaScript e imports do Firebase, execute por um servidor local (não abra o HTML diretamente pelo arquivo).

Com Node.js instalado:

```bash
npx serve .
```

Ou use a extensão Live Server do VS Code. Acesse o endereço local indicado pelo servidor.

## Publicar na Vercel
1. Suba os arquivos do projeto para um repositório GitHub.
2. Acesse https://vercel.com/ e importe o repositório.
3. Framework Preset: Other; Build Command: vazio; Output Directory: `.`.
4. Confirme o deploy.
5. Adicione o domínio `SEU-PROJETO.vercel.app` aos domínios autorizados do Firebase Authentication.
6. Teste cadastro, login, criação de chamado e alteração de status em duas janelas/navegadores.

## Estrutura
```text
sistema-manutencao/
├── index.html
├── styles.css
├── app.js
├── firebase-config.js
├── firebase-config.example.js
├── firestore.rules
├── vercel.json
├── README.md
└── docs/
    ├── fluxograma.mmd
    └── prototipo-figma.md
```

## Arquitetura e fluxo
O navegador apresenta a interface e executa as validações do formulário. O Firebase Authentication valida a identidade do usuário. Após o login, o JavaScript consulta a coleção `tickets` no Cloud Firestore. O listener `onSnapshot` recebe alterações e redesenha o painel automaticamente, sem reload. As regras do Firestore exigem autenticação para leitura e escrita.

## Modelo de dados — coleção `tickets`
| Campo | Tipo | Descrição |
|---|---|---|
| title | string | Título do problema |
| equipment | string | Equipamento afetado |
| location | string | Local do equipamento |
| description | string | Detalhamento do problema |
| priority | string | Baixa, Normal, Alta ou Urgente |
| assignee | string | Técnico responsável (opcional) |
| status | string | Pendente, Em Atendimento ou Resolvido |
| createdBy | string | UID do usuário que abriu o chamado |
| createdByName | string | Nome/e-mail de quem abriu |
| createdAt | timestamp | Data de abertura |
| updatedAt | timestamp | Última atualização |
| resolvedAt | timestamp/null | Data de resolução, quando aplicável |

## Observações para a entrega
- O projeto precisa de configuração com um Firebase real para funcionar online. Os arquivos de configuração e as regras estão preparados, mas cada aluno deve usar seu próprio projeto Firebase.
- O protótipo Figma é uma etapa separada: use `docs/prototipo-figma.md` como guia para desenhar as três telas e gerar o link compartilhável.
- Antes de enviar ao instrutor, teste com duas contas diferentes e confira se as mudanças aparecem sem atualizar o navegador.
