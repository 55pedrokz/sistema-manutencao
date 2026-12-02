# Guia para montar o protótipo no Figma

O protótipo deve ter três telas principais, conforme o enunciado do SENAI. Use frame Desktop 1440 × 900 e uma versão Mobile 390 × 844.

## Identidade visual
- Fundo geral: `#F6F8FB`
- Sidebar: `#101828`
- Azul principal: `#3563E9`
- Texto: `#182230`
- Texto secundário: `#758195`
- Fonte de títulos: Manrope (Bold/ExtraBold)
- Fonte de interface: DM Sans
- Raio de cards e campos: 9–11 px

## Tela 1 — Login
- Layout dividido em duas colunas.
- Esquerda: fundo azul-marinho, marca “manutenção.”, frase “Manutenção organizada. Operação sem paradas.” e texto de apoio.
- Direita: formulário centralizado com e-mail, senha, botão Entrar e link Criar conta.
- Estado alternativo: cadastro com campo Nome completo.

## Tela 2 — Painel de chamados
- Sidebar fixa com marca, Visão geral, Pendentes, Em atendimento e Resolvidos.
- Rodapé da sidebar com indicador “Sistema conectado” e usuário autenticado.
- Barra superior com breadcrumb e indicador Ao vivo.
- Cabeçalho “Bom dia! / Boa tarde!” e botão “Novo chamado”.
- Quatro cards: Total de chamados, Pendentes, Em atendimento e Resolvidos.
- Tabela: Chamado, Equipamento / Local, Prioridade, Responsável, Status e Aberto em.
- Busca textual e filtro por prioridade.

## Tela 3 — Novo registro
- Modal central com título “Abrir novo chamado”.
- Campos: Título do problema, Equipamento, Local, Descrição, Prioridade e Responsável.
- Prioridades: Baixa, Normal, Alta e Urgente.
- Botões Cancelar e Registrar chamado.

## Protótipo navegável
No Figma, conecte o botão Entrar ao Painel, o botão Novo chamado ao modal, Cancelar/Fechar de volta ao Painel e Registrar chamado ao Painel com um estado de confirmação. Crie também as variantes de status Pendente, Em Atendimento e Resolvido.
