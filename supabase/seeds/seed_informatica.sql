-- =============================================================================
-- Catálogo Oficial — Informática
-- Tópicos recorrentes em editais de nível médio/superior das bancas
-- CESGRANRIO, CEBRASPE, FGV, FCC, VUNESP, AOCP, IBFC e CONSULPLAN.
-- =============================================================================

select public.ensure_official_subject(
  'informatica',
  'Informática',
  'basico',
  'Básico',
  'monitor',
  50,
  'Conhecimentos de hardware, sistemas operacionais, pacote de escritório, redes, internet e segurança da informação.',
  10,
  'book-open'
);

select public.seed_official_subject_tree(
  'informatica',
  $json$
[
    {
      "slug": "conceitos-de-hardware-e-software",
      "name": "Conceitos de hardware e software",
      "sort_order": 10,
      "subtopics": [
        {"slug": "componentes-de-hardware", "name": "Componentes de hardware (CPU, memória, armazenamento, periféricos)", "sort_order": 1, "difficulty": "easy", "estimated_minutes": 35},
        {"slug": "tipos-de-software", "name": "Software básico, aplicativo e utilitário", "sort_order": 2, "difficulty": "easy", "estimated_minutes": 25},
        {"slug": "sistemas-de-arquivos-e-armazenamento", "name": "Sistemas de arquivos e unidades de armazenamento", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "sistemas-operacionais",
      "name": "Sistemas operacionais",
      "sort_order": 20,
      "subtopics": [
        {"slug": "conceitos-de-so", "name": "Conceitos de sistemas operacionais", "sort_order": 1, "difficulty": "easy", "estimated_minutes": 25},
        {"slug": "windows-interface-e-recursos", "name": "Windows: interface, painel de controle/configurações e recursos", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 45},
        {"slug": "gerenciamento-de-arquivos-e-pastas", "name": "Gerenciamento de arquivos e pastas", "sort_order": 3, "difficulty": "easy", "estimated_minutes": 30},
        {"slug": "atalhos-e-ferramentas-do-sistema", "name": "Atalhos de teclado e ferramentas do sistema", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "nocoes-de-linux", "name": "Noções de Linux (quando exigido no edital)", "sort_order": 5, "difficulty": "medium", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "editores-de-texto",
      "name": "Editores de texto (Word / Writer)",
      "sort_order": 30,
      "subtopics": [
        {"slug": "formatacao-de-texto-e-paragrafo", "name": "Formatação de fonte, parágrafo e estilos", "sort_order": 1, "difficulty": "easy", "estimated_minutes": 35},
        {"slug": "tabelas-cabecalhos-e-rodapes", "name": "Tabelas, cabeçalhos, rodapés e numeração", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "revisao-e-referencias", "name": "Revisão, sumário e referências", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "recursos-avancados-de-documento", "name": "Seções, quebras e mala direta (noções)", "sort_order": 4, "difficulty": "hard", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "planilhas-eletronicas",
      "name": "Planilhas eletrônicas (Excel / Calc)",
      "sort_order": 40,
      "subtopics": [
        {"slug": "celulas-intervalos-e-formatacao", "name": "Células, intervalos e formatação", "sort_order": 1, "difficulty": "easy", "estimated_minutes": 30},
        {"slug": "formulas-e-funcoes-basicas", "name": "Fórmulas e funções básicas (SOMA, MÉDIA, SE, PROCV/XLOOKUP)", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 45},
        {"slug": "graficos-e-filtros", "name": "Gráficos, filtros e classificação", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "referencias-relativas-e-absolutas", "name": "Referências relativas, absolutas e mistas", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 25}
      ]
    },
    {
      "slug": "apresentacoes-eletronicas",
      "name": "Apresentações eletrônicas (PowerPoint / Impress)",
      "sort_order": 50,
      "subtopics": [
        {"slug": "slides-layouts-e-temas", "name": "Slides, layouts e temas", "sort_order": 1, "difficulty": "easy", "estimated_minutes": 25},
        {"slug": "animacoes-e-transicoes", "name": "Animações e transições", "sort_order": 2, "difficulty": "easy", "estimated_minutes": 20},
        {"slug": "insercao-de-objetos", "name": "Inserção de imagens, tabelas e multimídia", "sort_order": 3, "difficulty": "easy", "estimated_minutes": 20}
      ]
    },
    {
      "slug": "internet-e-intranet",
      "name": "Internet, intranet e navegação",
      "sort_order": 60,
      "subtopics": [
        {"slug": "conceitos-de-internet-intranet-extranet", "name": "Internet, intranet e extranet", "sort_order": 1, "difficulty": "easy", "estimated_minutes": 25},
        {"slug": "navegadores-e-busca", "name": "Navegadores, URL, favoritos e ferramentas de busca", "sort_order": 2, "difficulty": "easy", "estimated_minutes": 25},
        {"slug": "protocolos-http-https-ftp", "name": "Protocolos HTTP, HTTPS, FTP e DNS (noções)", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "computacao-em-nuvem", "name": "Computação em nuvem (IaaS, PaaS, SaaS) — noções", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "correio-eletronico",
      "name": "Correio eletrônico",
      "sort_order": 70,
      "subtopics": [
        {"slug": "envio-recebimento-e-anexos", "name": "Envio, recebimento, anexos e pastas", "sort_order": 1, "difficulty": "easy", "estimated_minutes": 25},
        {"slug": "webmail-e-clientes-de-email", "name": "Webmail e clientes de e-mail", "sort_order": 2, "difficulty": "easy", "estimated_minutes": 20},
        {"slug": "etiqueta-e-seguranca-no-email", "name": "Boas práticas e segurança no e-mail", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 25}
      ]
    },
    {
      "slug": "redes-de-computadores",
      "name": "Redes de computadores (noções)",
      "sort_order": 80,
      "subtopics": [
        {"slug": "tipos-de-rede", "name": "LAN, MAN, WAN e topologias", "sort_order": 1, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "dispositivos-de-rede", "name": "Dispositivos: hub, switch, roteador, modem", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "enderecamento-ip", "name": "Endereçamento IP e máscara (noções)", "sort_order": 3, "difficulty": "hard", "estimated_minutes": 35},
        {"slug": "wifi-e-acesso-remoto", "name": "Wi-Fi, VPN e acesso remoto (noções)", "sort_order": 4, "difficulty": "medium", "estimated_minutes": 30}
      ]
    },
    {
      "slug": "seguranca-da-informacao",
      "name": "Segurança da informação",
      "sort_order": 90,
      "subtopics": [
        {"slug": "principios-cid", "name": "Princípios: confidencialidade, integridade e disponibilidade", "sort_order": 1, "difficulty": "easy", "estimated_minutes": 25},
        {"slug": "malware-e-ameacas", "name": "Malware, phishing, spam e engenharia social", "sort_order": 2, "difficulty": "medium", "estimated_minutes": 35},
        {"slug": "antivirus-firewall-e-backup", "name": "Antivírus, firewall, backup e atualizações", "sort_order": 3, "difficulty": "medium", "estimated_minutes": 30},
        {"slug": "criptografia-e-assinatura-digital", "name": "Criptografia, certificado e assinatura digital (noções)", "sort_order": 4, "difficulty": "hard", "estimated_minutes": 35},
        {"slug": "lgpd-nocoes", "name": "LGPD — noções para concursos", "sort_order": 5, "difficulty": "medium", "estimated_minutes": 35}
      ]
    },
    {
      "slug": "ferramentas-colaborativas-e-producao",
      "name": "Ferramentas colaborativas e produtividade",
      "sort_order": 100,
      "subtopics": [
        {"slug": "suites-online", "name": "Suítes online (Google Workspace / Microsoft 365) — noções", "sort_order": 1, "difficulty": "easy", "estimated_minutes": 25},
        {"slug": "armazenamento-em-nuvem", "name": "Armazenamento e compartilhamento em nuvem", "sort_order": 2, "difficulty": "easy", "estimated_minutes": 20},
        {"slug": "videoconferencia", "name": "Ferramentas de videoconferência (noções)", "sort_order": 3, "difficulty": "easy", "estimated_minutes": 15}
      ]
    }
  ]$json$::jsonb
);
