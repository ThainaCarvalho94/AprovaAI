#!/usr/bin/env python3
"""Gera seed_administrativo_content.sql com conteúdo original para todos os subassuntos."""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "supabase" / "seeds" / "seed_administrativo.sql"
OUT = ROOT / "supabase" / "seeds" / "seed_administrativo_content.sql"


def extract_subtopics() -> list[dict]:
    text = CATALOG.read_text(encoding="utf-8")
    pattern = re.compile(
        r'\{\s*"slug":\s*"([^"]+)",\s*"name":\s*"([^"]+)",\s*"sort_order":\s*(\d+),'
        r'\s*"difficulty":\s*"([^"]+)",\s*"estimated_minutes":\s*(\d+)\}'
    )
    return [
        {
            "slug": m.group(1),
            "name": m.group(2),
            "sort_order": int(m.group(3)),
            "difficulty": m.group(4),
            "estimated_minutes": int(m.group(5)),
        }
        for m in pattern.finditer(text)
    ]


# Conteúdo original por slug (teoria, exemplos, pegadinhas, leis, jurisprudência sintetizada).
# Textos didáticos próprios — não copiados de livros/cursos/PDFs de terceiros.
CONTENT: dict[str, dict] = {}


def md_escape_json(s: str) -> str:
    return s  # json.dumps cuidará do escape


def code_for(idx: int, suffix: str) -> str:
    return f"DA-{idx:02d}.{suffix}"


def build_default(sub: dict, idx: int, extra: dict | None = None) -> dict:
    """Monta pacote completo; `extra` sobrescreve seções quando houver conteúdo específico."""
    name = sub["name"]
    difficulty = sub["difficulty"]
    minutes = max(8, min(25, sub["estimated_minutes"] // 2 + 5))
    slug = sub["slug"]
    base = {
        "theory": {
            "title": name,
            "difficulty": difficulty,
            "estimated_reading_minutes": minutes,
            "version": 1,
            "markdown_content": "",
        },
        "objectives": [],
        "examples": [],
        "mistakes": [],
        "summary": {"markdown_content": "", "version": 1},
        "laws": [],
        "jurisprudence": [],
        "videos": [
            {
                "title": f"{name} — revisão para concurso",
                "provider": "youtube",
                "url": f"https://www.youtube.com/results?search_query={slug.replace('-', '+')}+direito+administrativo+concurso",
                "duration_minutes": max(10, minutes - 2),
                "sort_order": 1,
                "version": 1,
            }
        ],
        "mindmaps": [
            {
                "title": f"Mapa — {name}",
                "image_url": f"https://placehold.co/800x480/png?text={slug[:40]}",
                "sort_order": 1,
                "version": 1,
            }
        ],
    }
    if extra:
        for k, v in extra.items():
            if k in ("theory", "summary") and isinstance(v, dict):
                base[k] = {**base[k], **v}
            else:
                base[k] = v
    # Garantir version=1 nos itens de lista
    for key in ("examples", "mistakes", "laws", "jurisprudence", "videos", "mindmaps"):
        for item in base[key]:
            item.setdefault("version", 1)
    return base


# ---------------------------------------------------------------------------
# Conteúdo específico (original) — teoria completa por subassunto
# ---------------------------------------------------------------------------

SPECIFIC: dict[str, dict] = {
    "conceito-objeto-e-fontes": {
        "theory": {
            "markdown_content": """# Conceito, objeto e fontes do Direito Administrativo

O Direito Administrativo é o ramo que disciplina a **organização da Administração Pública**, a **atividade administrativa** e as **relações jurídicas** entre Administração e administrados.

## Objeto típico

- organização administrativa (direta e indireta)
- atos e processos administrativos
- agentes públicos
- bens públicos
- serviços públicos
- controle da Administração
- responsabilidade do Estado

## Fontes

| Fonte | Papel em prova |
| --- | --- |
| Constituição e leis | Fonte primária e vinculante |
| Atos infralegais | Detalham a lei, sem inovar contra ela |
| Jurisprudência | Orienta interpretação e uniformiza decisões |
| Doutrina | Sistematiza conceitos |
| Costumes | Uso residual, com peso menor |

:::tip Hierarquia
Constituição > lei > regulamento/ato infralegal. Regulamento **não** cria obrigação nova em desacordo com a lei.
:::

:::attention Atenção
Não trate “Direito Administrativo” como sinônimo exclusivo de “leis de servidores”. O objeto é mais amplo.
:::"""
        },
        "objectives": [
            {"code": "DA-01.01", "title": "Definir o objeto do Direito Administrativo", "bloom_level": 1, "sort_order": 1},
            {"code": "DA-01.01b", "title": "Identificar e hierarquizar as fontes", "bloom_level": 2, "sort_order": 2},
            {"code": "DA-01.01c", "title": "Distinguir lei e ato infralegal", "bloom_level": 4, "sort_order": 3},
        ],
        "examples": [
            {
                "title": "Fonte legal vs. infralegal",
                "sort_order": 1,
                "markdown_content": ":::example Exemplo\nUm decreto que inventa obrigação não prevista em lei ofende a **legalidade**. Ele só pode regulamentar o que a lei autoriza.\n:::",
            },
            {
                "title": "Abrangência do objeto",
                "sort_order": 2,
                "markdown_content": "Estudar apenas Lei 8.112 é insufiente: atos, licitações, bens e controle também integram o objeto.",
            },
        ],
        "mistakes": [
            {
                "title": "Regulamento acima da lei",
                "sort_order": 1,
                "markdown_content": ":::alert Pegadinha\nAtos infralegais **não** prevalecem sobre a lei. Hierarquia normativa é decisiva.\n:::",
            },
            {
                "title": "Costumes como fonte principal",
                "sort_order": 2,
                "markdown_content": "Em regra, costumes têm peso reduzido frente à lei escrita.",
            },
        ],
        "summary": {
            "markdown_content": "## Resumo\n\n- DA organiza e regula a Administração e suas relações.\n- Fontes: Constituição/leis, atos infralegais, jurisprudência, doutrina e costumes.\n- Hierarquia: lei supera regulamento."
        },
        "laws": [
            {
                "law_name": "Constituição Federal de 1988",
                "article": "Art. 37 e seguintes",
                "markdown_content": "Base constitucional do regime jurídico-administrativo e da organização da Administração.",
                "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
                "sort_order": 1,
            }
        ],
        "jurisprudence": [
            {
                "court": "STF",
                "summary": "A Administração vincula-se à legalidade e aos princípios constitucionais; atos infralegais não podem contrariar a lei ou a Constituição.",
                "process_number": "Tese reiterada — demonstrativo",
                "url": "https://portal.stf.jus.br/",
                "sort_order": 1,
            }
        ],
    },
    "principios-expressos-e-implicitos": {
        "theory": {
            "markdown_content": """# Princípios expressos e implícitos da Administração Pública

Os princípios guiam toda a atuação administrativa. Em concurso, separe **expressos** (art. 37, *caput*, CF) e **implícitos** (construção doutrinária e jurisprudencial).

## Expressos (LIMPE)

1. Legalidade
2. Impessoalidade
3. Moralidade
4. Publicidade
5. Eficiência

:::tip Mnemônico
**LIMPE** — Legalidade, Impessoalidade, Moralidade, Publicidade, Eficiência.
:::

### Legalidade administrativa

A Administração só age quando a lei **autoriza** (diferente do particular, que pode fazer o que a lei não proíbe).

## Implícitos mais cobrados

| Princípio | Ideia-chave |
| --- | --- |
| Supremacia do interesse público | Interesse coletivo prepondera |
| Indisponibilidade | Agente não “dispõe” do interesse público |
| Continuidade | Serviço público não deve parar |
| Autotutela | Administração controla próprios atos |
| Razoabilidade / proporcionalidade | Meios adequados e necessários |
| Motivação | Dever de justificar (com nuances) |

:::observation Observação
Eficiência foi inserida pela EC 19/1998. Bancas exploram essa cronologia.
:::"""
        },
        "objectives": [
            {"code": "DA-01.02", "title": "Enunciar o LIMPE do art. 37", "bloom_level": 1, "sort_order": 1},
            {"code": "DA-01.03", "title": "Distinguir legalidade administrativa e liberdade do particular", "bloom_level": 4, "sort_order": 2},
            {"code": "DA-01.04", "title": "Reconhecer princípios implícitos recorrentes", "bloom_level": 2, "sort_order": 3},
        ],
        "examples": [
            {
                "title": "Legalidade em ato administrativo",
                "sort_order": 1,
                "markdown_content": ":::example Exemplo\nCriação de taxa sem lei: viola **legalidade**.\n:::",
            },
            {
                "title": "Impessoalidade na publicidade",
                "sort_order": 2,
                "markdown_content": "Propaganda oficial que exalte agente determinado pode ofender impessoalidade e moralidade.",
            },
        ],
        "mistakes": [
            {
                "title": "Incluir supremacia no art. 37, caput",
                "sort_order": 1,
                "markdown_content": ":::alert Pegadinha\nSupremacia é **implícito**. O *caput* traz o LIMPE.\n:::",
            },
            {
                "title": "Eficiência na CF originária",
                "sort_order": 2,
                "markdown_content": "Eficiência entrou com a EC 19/1998.",
            },
        ],
        "summary": {
            "markdown_content": "## Resumo\n\n- Expressos: LIMPE.\n- Legalidade administrativa = só o autorizado em lei.\n- Implícitos: supremacia, indisponibilidade, continuidade, autotutela, proporcionalidade."
        },
        "laws": [
            {
                "law_name": "Constituição Federal de 1988",
                "article": "Art. 37, caput",
                "markdown_content": "Princípios expressos da Administração direta e indireta de qualquer dos Poderes.",
                "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
                "sort_order": 1,
            },
            {
                "law_name": "Lei nº 9.784/1999",
                "article": "Art. 2º",
                "markdown_content": "Princípios do processo administrativo federal (complementam o estudo).",
                "url": "https://www.planalto.gov.br/ccivil_03/leis/l9784.htm",
                "sort_order": 2,
            },
        ],
        "jurisprudence": [
            {
                "court": "STF",
                "summary": "A vinculação aos princípios do art. 37 orienta o controle de desvios de finalidade e de publicidade oficial abusiva.",
                "process_number": "Tema reiterado — demonstrativo",
                "url": "https://portal.stf.jus.br/",
                "sort_order": 1,
            }
        ],
    },
}


def theory_interesse():
    return """# Interesse público, supremacia e disponibilidade

O interesse público é a finalidade última da atuação administrativa. Em prova, conecte três ideias:

1. **Supremacia** do interesse público sobre o particular (quando houver colisão justificada)
2. **Indisponibilidade** do interesse público (o agente não “renuncia” nem barganha o interesse público como bem privado)
3. **Disponibilidade** residual apenas nos limites da lei (ex.: convenções processuais administrativas quando autorizadas)

## Supremacia

Não significa arbítrio. A Administração prevalece **nos termos da lei**, com proporcionalidade e respeito a direitos fundamentais.

## Indisponibilidade

O servidor não pode abrir mão do interesse público por favoritismo, omissão injustificada ou acordo irregular.

:::tip Prova
Se o enunciado fala em “abrir mão do interesse público”, pense em **indisponibilidade** (violação).
:::

:::attention Atenção
Supremacia ≠ licença para ferir direitos sem fundamentação legal e proporcional.
:::"""


def theory_adm_direta():
    return """# Administração direta e indireta

## Administração direta

Órgãos integrados à pessoa jurídica política (União, Estados, DF, Municípios). **Não** têm personalidade jurídica própria: a pessoa jurídica é o ente político.

## Administração indireta

Entes com **personalidade jurídica própria**, criados para executar atividades específicas:

- autarquias
- fundações públicas
- empresas públicas
- sociedades de economia mista

:::observation Observação
“Descentralização” cria nova pessoa; “desconcentração” cria órgãos dentro da mesma pessoa.
:::

| Critério | Direta | Indireta |
| --- | --- | --- |
| Personalidade | Do ente político | Própria |
| Relação | Órgãos | Entes |
| Criação | Organização interna | Lei (e outros requisitos legais) |

:::tip Mnemônico
Desconcentração = órgão. Descentralização = nova pessoa.
:::"""


def theory_entidades():
    return """# Autarquias, fundações, empresas públicas e sociedades de economia mista

## Autarquia

Pessoa jurídica de direito público, criada por lei, para serviço típico de Estado, com autonomia administrativa e financeira relativa.

## Fundação pública

Pessoa jurídica para fins de interesse coletivo (educação, saúde, pesquisa etc.). Pode ter regime de direito público ou privado, conforme criação e lei.

## Empresa pública

Capital **exclusivamente público**; pode ter forma de sociedade. Atua em exploração econômica ou prestação de serviços.

## Sociedade de economia mista

Capital público + privado, com controle estatal majoritário; forma de sociedade anônima.

:::attention Atenção
Não confunda: empresa pública ≠ sociedade de economia mista. O ponto decisivo é a **composição do capital**.
:::

## Regime

Em regra, sujeitam-se a concurso, licitação (com nuances), controle e princípios da Administração, observada a natureza de cada ente e o regime jurídico aplicável."""


def theory_consorcios():
    return """# Consórcios públicos e convênios

## Convênio

Acordo de cooperação entre entes/órgãos para interesse comum, **sem** intuito de lucro típico de contrato comercial. Destaca mútua colaboração.

## Consórcio público

Pessoa jurídica formada por entes federativos para gestão associada de serviços e interesses comuns (Lei 11.107/2005), podendo assumir forma de associação pública ou pessoa jurídica de direito privado.

:::tip Diferencial
Consórcio cria ente associativo federativo; convênio, em regra, é instrumento de cooperação sem criar necessariamente a mesma figura.
:::

## Pontos de prova

- gestão associada
- rateio de despesas
- contrato de rateio
- transferências voluntárias e fiscalização

:::observation Observação
Leia o enunciado: “consórcio” e “convênio” não são sinônimos perfeitos.
:::"""


def theory_agencias():
    return """# Agências reguladoras e executivas

## Agências reguladoras

Autarquias sob regime especial que regulam setores (telecomunicações, energia, saneamento etc.), com autonomia reforçada, mandatos e funções normativas/fiscalizatórias típicas.

## Agências executivas

Qualificação conferida a autarquia ou fundação que celebre **contrato de gestão** e atinja padrões de eficiência, com maior autonomia gerencial.

:::attention Atenção
Reguladora ≠ executiva. A primeira enfatiza regulação setorial; a segunda, qualificação por desempenho/contrato de gestão.
:::

## Em prova

- criação por lei
- poder normativo secundário (não pode inovar contra a lei)
- autonomia e mandatos
- controle parlamentar e judicial"""


def theory_terceiro_setor():
    return """# Entes de cooperação e terceiro setor (noções)

O “terceiro setor” abrange entidades privadas sem fins lucrativos que colaboram com o Estado em atividades de interesse público (associações, fundações privadas, OS, OSCIP, em regimes específicos).

## Ideias-chave

- **não** integram a Administração indireta clássica pelo só fato de firmarem parceria
- atuam por instrumentos de parceria (contratos de gestão, termos de parceria etc., conforme legislação)
- sujeitam-se a controles de finalidade, transparência e legalidade dos instrumentos

:::tip Prova
Pergunta clássica: entidade do terceiro setor **não** se confunde automaticamente com autarquia.
:::

:::attention Atenção
Parceria não transforma particular em órgão da Administração.
:::"""


def theory_vinculado():
    return """# Poder vinculado e discricionário

## Vinculado

A lei fixa todos os elementos da atuação: havendo a hipótese, a Administração **deve** praticar o ato nos termos legais. Controle judicial pleno dos requisitos legais.

## Discricionário

A lei deixa margem de escolha quanto a **conveniência e oportunidade** (mérito), dentro de limites legais. O juiz controla legalidade, motivação, desvio e proporcionalidade; **não** substitui o mérito administrativo regularmente exercido.

| Aspecto | Vinculado | Discricionário |
| --- | --- | --- |
| Margem | Nenhuma (em regra) | Conveniência/oportunidade |
| Controle judicial | Ampla sobre legalidade | Legalidade + limites; não o mérito legítimo |

:::alert Pegadinha clássica
Discricionariedade **não** é arbítrio. Excesso ou desvio de finalidade viciam o ato.
:::"""


def theory_hierarquico():
    return """# Poder hierárquico e disciplinar

## Hierárquico

Organiza a estrutura: ordem, fiscalização, delegação e avocação (nos limites legais), distribuição de competências internas.

## Disciplinar

Aplica sanções a servidores e, em certos regimes, a particulares vinculados (ex.: licitantes contratados), após devido processo.

:::tip Distinção
Hierárquico = organização e comando interno. Disciplinar = sanção por infração.
:::

## Limites

- legalidade
- contraditório e ampla defesa
- proporcionalidade da pena
- competência da autoridade

:::observation Observação
Delegação de competência não se confunde com transferência de titularidade do cargo.
:::"""


def theory_regulamentar():
    return """# Poder regulamentar

Compete ao Chefe do Executivo (e, em regramentos específicos, a outras autoridades) editar normas para **fiel execução da lei**.

## Traços

- caráter secundário / infralegal
- não pode criar direito novo contrário à lei
- detalha procedimentos e organização

## Decreto regulamentar × decreto autônomo

O decreto regulamentar executa a lei. Hipóteses de decreto “autônomo” são restritas e controvertidas; em prova, priorize a vinculação à lei.

:::attention Atenção
Regulamento que inovar criando obrigação sem base legal = ilegalidade.
:::"""


def theory_policia():
    return """# Poder de polícia

É a atividade que limita/disciplina direitos, interesses e liberdades em prol do interesse público (fiscalização, autorização, interdição, multa etc.).

## Atributos clássicos

- discricionariedade (com limites)
- autoexecutoriedade (quando a lei permitir)
- coercibilidade

## Ciclo (fase) do poder de polícia

ordem → consentimento → fiscalização → sanção (modelo didático recorrente)

:::tip Prova
Nem todo ato de polícia exige autorização prévia; há medidas imediatas legais (ex.: interdição emergencial).
:::

:::alert Pegadinha
“Polícia administrativa” ≠ “polícia judiciária” (investigação criminal).
:::"""


def theory_abuso():
    return """# Abuso de poder: excesso e desvio

## Excesso de poder

Agente age **fora da competência** (ultrapassa limites materiais ou territoriais).

## Desvio de poder (desvio de finalidade)

Age na competência aparente, mas com **finalidade alheia** à prevista em lei (ex.: punir por vingança pessoal).

| Tipo | Núcleo |
| --- | --- |
| Excesso | Competência violada |
| Desvio | Finalidade distorcida |

:::tip Mnemônico
Excesso = “não podia aquele ato”. Desvio = “podia o ato, mas com outro fim”.
:::

Consequência típica: **invalidade** do ato e possível responsabilização."""


def theory_atos_conceito():
    return """# Atos administrativos: conceito, requisitos e atributos

## Conceito (didático de prova)

Declaração do Estado (ou de quem lhe faça as vezes) no exercício da função administrativa, sob regime de direito público, que produz efeitos jurídicos imediatos.

## Requisitos / elementos (visão clássica)

1. competência
2. finalidade
3. forma
4. motivo
5. objeto

## Atributos

- presunção de legitimidade/veracidade
- imperatividade
- autoexecutoriedade (quando couber)
- tipicidade (em algumas classificações)

:::attention Atenção
Presunção de legitimidade é **relativa**: admite prova em contrário.
:::

:::tip Prova
Separe **requisitos** (existência/validade) de **atributos** (características do ato típico).
:::"""


def theory_classificacao_atos():
    return """# Classificação dos atos administrativos

Critérios mais cobrados:

| Critério | Exemplos |
| --- | --- |
| Quanto aos destinatários | Gerais × individuais |
| Quanto ao regramento | Vinculados × discricionários |
| Quanto à formação | Simples, complexos, compostos |
| Quanto aos efeitos | Constitutivos × declaratórios |
| Quanto à eficácia | Válidos, nulos, anuláveis (conforme escola) |

## Atos complexos × compostos

- **Complexo**: vontade de órgãos diversos funde-se em um só ato
- **Composto**: um ato principal + ato acessório que o completa

:::observation Observação
Bancas variam nomenclatura. Foque na ideia de **quantas vontades** e **como se articulam**.
:::"""


def theory_extincao():
    return """# Extinção do ato: anulação, revogação, cassação e caducidade

| Forma | Motivo | Efeitos típicos |
| --- | --- | --- |
| Anulação | Ilegalidade | Ex tunc (em regra) |
| Revogação | Conveniência/oportunidade | Ex nunc |
| Cassação | Descumprimento de condição pelo beneficiário | Retira o ato |
| Caducidade | Norma posterior torna o ato incompatível | Perda de eficácia |

:::tip Diferencial clássico
Anula = ilegal. Revoga = mérito (ato válido).
:::

:::alert Pegadinha
Revogação **não** se presta a convalidar ilegalidade; ato ilegal se anula (ou convalida, se possível).
:::

Direitos adquiridos e boa-fé modulam efeitos — leituras frequentes em prova."""


def theory_convalidacao():
    return """# Convalidação, prescrição e decadência

## Convalidação

Sanar vício sanável, com efeitos retroativos, quando a lei permitir e não houver prejuízo a terceiros de boa-fé. Vícios de competência (relativa), forma e, em certos casos, outros elementos podem ser sanáveis; desvio de finalidade e incompetência absoluta costumam ser mais graves.

## Decadência / prazo para anular

No âmbito federal, a Lei 9.784/1999 prevê prazo decadencial (em regra **5 anos**) para a Administração anular atos que produzam efeitos favoráveis ao administrado, salvo comprovada má-fé.

## Prescrição

É a perda da pretensão pelo decurso do tempo; não se confunde com decadência do direito de anular.

:::attention Atenção
Má-fé do beneficiário impede o aproveitamento do prazo decadencial protetivo.
:::"""


def theory_especies_agentes():
    return """# Espécies de agentes públicos

Agente público, em sentido amplo, é quem exerce função estatal, remunerada ou não, permanente ou transitória.

## Classificação didática frequente

- agentes políticos
- servidores públicos (estatutários)
- empregados públicos (CLT)
- particulares em colaboração (mesários, convocados, permissionários etc.)

:::tip Prova
Nem todo agente público é servidor estatutário. “Agente” é gênero.
:::

## Critério prático

Olhe o **vínculo** e a **forma de investidura** no enunciado antes de marcar a espécie."""


def theory_cargo_emprego():
    return """# Cargo, emprego e função pública

| Instituto | Traço |
| --- | --- |
| Cargo público | Criado por lei, quadro, vínculo estatutário típico |
| Emprego público | Vínculo celetista com a Administração |
| Função | Atribuição em sentido amplo; pode existir função sem cargo (ex.: funções de confiança) |

## Função de confiança × cargo em comissão

- função de confiança: em regra, exclusivo de servidor efetivo
- cargo em comissão: livre nomeação/exoneração, nos limites constitucionais

:::alert Pegadinha
Cargo em comissão **não** se confunde automaticamente com cargo efetivo estável.
:::"""


def theory_ingresso():
    return """# Ingresso, provimento, vacância e estabilidade

## Ingresso

Em regra, **concurso público** (art. 37, II, CF), ressalvadas as hipóteses constitucionais (cargo em comissão, etc.).

## Provimento

Formas: nomeação, promoção, readaptação, reversão, aproveitamento, reintegração, recondução (conforme regime).

## Vacância

Abertura de vaga: exoneração, demissão, promoção, aposentadoria, posse em outro cargo inacumulável, falecimento etc.

## Estabilidade

Servidor nomeado para cargo efetivo em virtude de concurso adquire estabilidade após **3 anos** de efetivo exercício, com avaliação especial (art. 41, CF), observadas regras e exceções.

:::tip Prova
Estabilidade ≠ vitaliciedade (magistrados, membros do MP etc.).
:::"""


def theory_direitos_deveres():
    return """# Direitos, deveres e responsabilidades do servidor

## Direitos típicos (visão geral)

- remuneração
- férias e licenças (conforme regime)
- associação sindical (limites legais)
- petição e revisão

## Deveres

- assiduidade e pontualidade
- lealdade às instituições
- observância das normas
- urbanidade
- zelo pelo patrimônio público

## Responsabilidades

- civil (ressarcir dano)
- administrativa/disciplinar (sanção estatutária)
- penal (quando tipificada)

:::observation Observação
As esferas são **independentes**, em regra, podendo haver repercussão entre elas conforme a lei e a decisão judicial.
:::"""


def theory_regime_disciplinar():
    return """# Regime disciplinar e PAD

O processo administrativo disciplinar (PAD) apura infrações e aplica sanções com **contraditório e ampla defesa**.

## Sanções frequentes (regime federal como referência didática)

advertência, suspensão, demissão, cassação de aposentadoria, destituição de cargo em comissão (conforme o caso).

## Garantias

- citação
- prazo para defesa
- produção de provas
- julgamento por autoridade competente

:::attention Atenção
Demissão exige tipificação legal da falta e devido processo; não basta “juízo moral” solto.
:::

:::tip Prova
Nulidades absolutas × relativas: veja prejuízo e momento da alegação.
:::"""


def theory_8112():
    return """# Lei 8.112/1990 — pontos recorrentes

A Lei 8.112 disciplina o regime jurídico dos **servidores públicos civis da União**, autarquias e fundações públicas federais.

## Temas mais cobrados

- provimento e vacância
- direitos e vantagens
- regime disciplinar
- licenças
- acumulação de cargos
- aposentadoria (com leituras constitucionais atuais)

:::tip Estratégia
Não tente decorar a lei inteira de uma vez: priorize quadros de prazos, sanções e hipóteses de vacância/acumulação.
:::

:::alert Pegadinha
Lei 8.112 **não** se aplica automaticamente a todo servidor estadual/municipal — regimes locais podem divergir.
:::"""


def theory_principios_pa():
    return """# Princípios do processo administrativo

Além do LIMPE, o processo administrativo reforça:

- ampla defesa e contraditório
- formalismo moderado
- oficialidade
- impulsão de ofício
- gratuidade (em regra, no federal)
- segurança jurídica
- motivação
- razoabilidade e proporcionalidade

:::tip Prova
Processo administrativo **também** exige contraditório quando houver litigiosidade ou sanção.
:::"""


def theory_9784():
    return """# Lei 9.784/1999 — processo administrativo federal

Aplica-se à Administração federal direta e indireta, no que couber, disciplinando direitos dos administrados, deveres, competência, impedimentos, forma, recurso e anulação.

## Destaques de prova

- legitimados
- intimação e contagem de prazos
- dever de decidir
- recurso administrativo (em regra, no máximo três instâncias)
- prazo decadencial de 5 anos para anular atos favoráveis (salvo má-fé)

:::observation Observação
Estados e Municípios podem ter leis próprias; a 9.784 é o modelo federal mais cobrado.
:::"""


def theory_recursos_adm():
    return """# Recursos administrativos e “coisa julgada” administrativa

## Recursos

Instrumentos para reexame (hierárquico, pedido de reconsideração, revisão — conforme a lei). Em regra, não possuem efeito suspensivo automático, salvo previsão.

## Coisa julgada administrativa

Estabilidade relativa da decisão no âmbito administrativo; **não** impede, em regra, controle judicial, nem se confunde com coisa julgada judicial.

:::attention Atenção
Decisão administrativa definitiva ≠ trânsito em julgado judicial.
:::"""


def theory_licitacao_principios():
    return """# Princípios, dispensa e inexigibilidade

## Princípios (Lei 14.133/2021 e tradição licitatória)

legalidade, impessoalidade, moralidade, publicidade, eficiência, interesse público, probidade, igualdade, planejamento, transparência, eficácia, segregação de funções, motivação, vinculação ao edital, julgamento objetivo, segurança jurídica, razoabilidade, competitividade, proporcionalidade, celeridade, economicidade, desenvolvimento nacional sustentável, entre outros expressos.

## Dispensa × inexigibilidade

| Instituto | Ideia |
| --- | --- |
| Dispensa | Há possibilidade de competição, mas a lei autoriza não licitar |
| Inexigibilidade | Inviabilidade de competição |

:::tip Diferencial
Inexigibilidade = **não compete**. Dispensa = **pode competir, mas a lei faculta/autoriza**.
:::"""


def theory_14133():
    return """# Lei 14.133/2021: modalidades, fases e critérios

## Modalidades

pregão, concorrência, concurso, leilão e diálogo competitivo (conforme a lei).

## Fases (visão didática)

preparação → divulgação do edital → apresentação de propostas e lances → julgamento → habilitação → recursal → homologação (a ordem pode variar conforme modalidade, ex.: pregão).

## Critérios de julgamento

menor preço, maior desconto, técnica e preço, melhor técnica ou conteúdo artístico, maior retorno econômico, maior lance — conforme o objeto.

:::attention Atenção
A 14.133 substitui o regime geral da 8.666 para novas contratações (respeitadas regras de transição). Foque na lei nova em editais atuais.
:::"""


def theory_contratacao_direta():
    return """# Contratação direta e procedimentos auxiliares

## Contratação direta

Gênero que abrange **dispensa** e **inexigibilidade**, com processo formal de justificativa, autorização e, quando cabível, empenho/contrato.

## Procedimentos auxiliares (14.133)

- credenciamento
- pré-qualificação
- procedimento de manifestação de interesse
- sistema de registro de preços
- registro cadastral

:::tip Prova
Procedimento auxiliar **não** substitui, por si, a modalidade; estrutura a competição ou a gestão.
:::"""


def theory_contratos():
    return """# Contratos administrativos

Contratos firmados pela Administração sob predominância do direito público, com **cláusulas exorbitantes** (alteração unilateral, fiscalização, rescisão, sanções), observados limites legais e equilíbrio econômico-financeiro.

## Temas quentes

- prazo e prorrogação
- alteração qualitativa/quantitativa
- inexecução e sanções
- extinção
- garantia
- responsabilidade do contratado

:::alert Pegadinha
“Cláusula exorbitante” não significa poder absoluto: há limites legais e dever de motivação.
:::"""


def theory_srp():
    return """# Sistema de registro de preços (SRP)

Instrumento auxiliar que registra preços para contratações futuras, conforme demanda, com ata de registro de preços e regras de adesão (“carona”), vigência e cancelamento.

## Vantagens didáticas

- planejamento
- economia de escala
- agilidade nas aquisições parceladas

:::attention Atenção
Ata de registro **não** é, por si, empenho obrigatório; cria condições para futuras contratações.
:::"""


def theory_servicos_conceito():
    return """# Conceito e classificação dos serviços públicos

Serviço público é atividade de interesse coletivo prestada pelo Estado (direta ou indiretamente) sob regime predominantemente público.

## Classificações frequentes

| Critério | Exemplos |
| --- | --- |
| Titularidade | Públicos × de utilidade pública (terminologias variam) |
| Usuários | Uti universi × uti singuli |
| Adequação | Necessários × úteis (didático) |
| Forma de prestação | Centralizada × descentralizada × delegada |

:::tip Prova
Serviço *uti singuli* tem usuário determinado e, em regra, remuneração (tarifa/taxa conforme o caso).
:::"""


def theory_principios_servico():
    return """# Princípios do serviço público

Princípios clássicos (especialmente a doutrina francesa adaptada):

- generalidade / universalidade
- igualdade
- continuidade
- mutabilidade (atualização do regime)
- modicidade das tarifas (quando couber)

:::observation Observação
Continuidade **não** impede greve legítima com serviços essenciais mínimos — leituras constitucionais e legais.
:::"""


def theory_delegacao():
    return """# Delegação: concessão, permissão e autorização

| Instituto | Traço típico |
| --- | --- |
| Concessão | Contrato; serviço adequado; licitação (regra); prazo |
| Permissão | Ato negocioso; precária em maior grau (com nuances); licitação (regra) |
| Autorização | Ato unilateral, discricionário e precário (regimes setoriais) |

:::tip Diferencial clássico
Concessão = mais estabilidade contratual. Permissão = maior precariedade. Autorização = precariedade máxima tipicamente.
:::

:::alert Pegadinha
Nem toda “autorização” setorial segue o modelo clássico — leia a lei do setor no enunciado.
:::"""


def theory_ppp():
    return """# Parcerias público-privadas (noções)

PPPs (Lei 11.079/2004) são concessões especiais:

- **patrocinada**: tarifa + contraprestação pública
- **administrativa**: remuneração sobretudo do parceiro público

## Traços

- prazo longo
- rateio de riscos
- Sociedade de Propósito Específico (SPE)
- garantias e limites orçamentários/percentuais legais

:::attention Atenção
PPP não é sinônimo genérico de qualquer parceria com o privado.
:::"""


def theory_bens_class():
    return """# Classificação dos bens públicos

| Espécie | Uso |
| --- | --- |
| Uso comum do povo | Ruas, praças, mares (em regra) |
| Uso especial | Edifícios públicos, escolas em funcionamento |
| Dominicais | Patrimônio disponível, sem destinação pública específica atual |

:::tip Mnemônico
Comum / Especial / Dominical — CED.
:::"""


def theory_regime_bens():
    return """# Regime jurídico dos bens públicos

Características clássicas (com nuances para dominicais):

- **inalienabilidade** (relativa: pode alienar nas hipóteses legais, especialmente dominicais)
- **impenhorabilidade**
- **imprescritibilidade** (não aquisição por usucapião, em regra)

:::alert Pegadinha
Dominicais podem ser alienados com observância da lei; não são “absolutamente intocáveis”.
:::"""


def theory_afetacao():
    return """# Afetação e desafetação

## Afetação

Atribuição de destinação pública ao bem (passa a uso comum ou especial).

## Desafetação

Retirada da destinação pública, permitindo, em regra, o ingresso na categoria de dominical e eventual alienação.

:::tip Prova
Sem desafetação adequada, bem de uso comum/especial não segue o regime típico dos dominicais alienáveis.
:::"""


def theory_uso_bens():
    return """# Uso de bens públicos por particulares

Instrumentos didáticos frequentes:

- autorização de uso
- permissão de uso
- cessão de uso
- concessão de uso / concessão de direito real de uso
- fretes / locações (conforme regime)

:::observation Observação
A precariedade e a necessidade de licitação variam conforme o instrumento e a legislação aplicável.
:::"""


def theory_limitacoes():
    return """# Limitações administrativas

Restrições gerais e impersonais ao uso da propriedade, em prol do interesse público (zoneamento, gabarito, posturas), **sem** indenização em regra, por não retirarem o núcleo essencial do direito.

:::tip Diferencial
Limitação = geral e não indenizável (regra). Intervenção específica com ônus anormal pode gerar indenização.
:::"""


def theory_ocupacao():
    return """# Ocupação temporária e requisição

## Ocupação temporária

Uso transitório de imóvel particular para obra/serviço público, com indenização dos prejuízos.

## Requisição

Uso forçado de bens ou serviços em situação de perigo público iminente, com indenização ulterior, se houver dano.

:::attention Atenção
Requisição administrativa ≠ confisco. Há dever de indenizar danos.
:::"""


def theory_servidao():
    return """# Servidão administrativa

Ônus real de direito público que grava imóvel particular para utilidade pública (ex.: passagem de redes), mantida a propriedade com o particular, em regra com indenização se houver prejuízo.

:::tip Diferencial
Servidão = gravame parcial. Desapropriação = perda da propriedade (em regra).
:::"""


def theory_desapropriacao():
    return """# Desapropriação

Procedimento e ato pelo qual o Poder Público retira coativamente a propriedade privada, mediante **indenização justa e prévia em dinheiro**, ressalvadas hipóteses constitucionais específicas (reforma agrária, urbana sancionatória etc.).

## Etapas didáticas

1. declaração de utilidade/necessidade/interesse social
2. fase judicial ou acordo
3. imissão na posse / transferência

:::alert Pegadinhas frequentes
- indenização prévia (regra geral)
- destinação vinculada à declaração
- desapropriação indireta (esbulho estatal) e seus efeitos
:::"""


def theory_risco():
    return """# Evolução das teorias e risco administrativo

## Linha evolutiva didática

1. irresponsabilidade do Estado
2. culpa civil / teoria civilista
3. culpa administrativa
4. risco administrativo (objetiva, com excludentes)
5. risco integral (casos excepcionais/especiais)

## Risco administrativo (regra no Brasil — art. 37, §6º, CF)

Responsabilidade **objetiva** por atos comissivos: dano + ação + nexo, independentemente de culpa comprovada do serviço (sem prejuízo de excludentes).

:::tip Prova
Risco administrativo admite excludentes; risco integral, em tese, não (aplicação restrita).
:::"""


def theory_acao_omissao():
    return """# Responsabilidade por ação e omissão

## Ação (comissiva)

Em regra, responsabilidade objetiva (risco administrativo).

## Omissão

Corrente majoritária em prova: responsabilidade **subjetiva** (falta do serviço — faute du service), exigindo dever jurídico de agir, omissão e nexo. Há decisões e leituras que objetivam cenários específicos — leia o enunciado.

:::attention Atenção
Nem toda omissão gera dever de indenizar: é preciso dever legal e nexo com o dano.
:::"""


def theory_excludentes():
    return """# Excludentes e direito de regresso

## Excludentes clássicas

- força maior
- caso fortuito (com debates)
- culpa exclusiva da vítima
- fato de terceiro (quando rompe o nexo)

## Direito de regresso

O Estado indeniza a vítima e **regressa** contra o agente responsável, nos casos de dolo ou culpa (art. 37, §6º, CF).

:::tip Prova
A ação da vítima é, em regra, contra a pessoa jurídica de direito público ou a de direito privado prestadora de serviço público — não necessariamente contra o agente.
:::"""


def theory_controle_interno():
    return """# Controle interno e externo

## Interno

Exercido pela própria Administração (chefia, auditorias, CGU no federal etc.).

## Externo

Exercido por órgão estranho à estrutura controlada (Legislativo com apoio dos Tribunais de Contas; Judiciário; controle social).

:::observation Observação
Controle interno **não** exclui o externo; são complementares.
:::"""


def theory_tc():
    return """# Controle legislativo e Tribunais de Contas

O Legislativo controla politicamente e financeiramente a Administração, com auxílio dos **Tribunais de Contas** (arts. 70 a 75, CF).

## Competências típicas dos TCs

- apreciar contas
- registrar atos de pessoal (com nuances)
- realizar auditorias
- aplicar sanções previstas em lei
- representar irregularidades

:::alert Pegadinha
Tribunal de Contas **não** é órgão do Judiciário.
:::"""


def theory_controle_judicial():
    return """# Controle judicial da Administração

O Judiciário controla a **legalidade** dos atos administrativos, sem substituir o mérito discricionário legítimo.

## Instrumentos

mandado de segurança, ação popular, ação civil pública, habeas data, habeas corpus, ações ordinárias, controle concentrado etc.

:::tip Prova
Inafastabilidade da jurisdição (art. 5º, XXXV): não se pode excluir da apreciação judicial lesão ou ameaça a direito.
:::"""


def theory_lai():
    return """# Lei de Acesso à Informação (Lei 12.527/2011)

Garante o direito fundamental de acesso a informações públicas, com transparência ativa e passiva, e hipóteses de sigilo (reservada, secreta, ultrassecreta) proporcionalmente limitadas.

## Ideias-chave

- publicidade como regra; sigilo como exceção
- pedido de informação e recursos
- dados pessoais e proteção
- transparência ativa (divulgação espontânea)

:::attention Atenção
Sigilo deve ser motivado e temporário, nos termos da lei.
:::"""


def theory_improbidade_sujeitos():
    return """# Improbidade administrativa — sujeitos e atos (Lei 8.429/1992)

Com as alterações (especialmente Lei 14.230/2021), a improbidade exige, em regra, **dolo** e tipificação nos tipos legais.

## Sujeitos

- ativos: agentes públicos e, em hipóteses, particulares que induzam/contribuam
- passivos: entidades da Administração e outras previstas

## Atos (espécies)

- enriquecimento ilícito
- prejuízo ao erário
- atentar contra os princípios (com tipificação mais restrita após a reforma)

:::tip Prova
Estude a redação atual: elementos típicos e dolo importam muito após a reforma.
:::"""


def theory_improbidade_sancoes():
    return """# Sanções, prescricão e procedimento da improbidade

## Sanções típicas

perda de bens, perda da função pública, suspensão de direitos políticos, multa, proibição de contratar — conforme o tipo e a lei vigente.

## Prescrição

Regras específicas de prazo e interrupção após a reforma — memorize o regime atual do edital.

## Procedimento

Ação civil de improbidade, legitimidade do MP e da pessoa jurídica interessada, acordo de não persecução cível (quando cabível), contraditório pleno.

:::alert Pegadinha
Improbidade **não** se confunde automaticamente com crime, embora possa haver concurso de responsabilizações.
:::"""


THEORY_MAP: dict[str, callable] = {
    "conceito-objeto-e-fontes": None,  # in SPECIFIC
    "principios-expressos-e-implicitos": None,
    "interesse-publico-e-supremacia": theory_interesse,
    "administracao-direta-e-indireta": theory_adm_direta,
    "autarquias-fundacoes-empresas-e-sociedades": theory_entidades,
    "consorcios-e-convenios": theory_consorcios,
    "agencias-reguladoras-e-executivas": theory_agencias,
    "entes-de-cooperacao": theory_terceiro_setor,
    "poder-vinculado-e-discricionario": theory_vinculado,
    "poder-hierarquico-e-disciplinar": theory_hierarquico,
    "poder-regulamentar": theory_regulamentar,
    "poder-de-policia": theory_policia,
    "abuso-de-poder": theory_abuso,
    "conceito-requisitos-e-atributos": theory_atos_conceito,
    "classificacao-dos-atos": theory_classificacao_atos,
    "extincao-anulado-revogado": theory_extincao,
    "convalidacao-e-prescricao": theory_convalidacao,
    "especie-de-agentes": theory_especies_agentes,
    "cargo-emprego-e-funcao": theory_cargo_emprego,
    "ingresso-estabilidade-e-provimento": theory_ingresso,
    "direitos-deveres-e-responsabilidades": theory_direitos_deveres,
    "regime-disciplinar": theory_regime_disciplinar,
    "lei-8112-pontos-recorrentes": theory_8112,
    "principios-do-processo-administrativo": theory_principios_pa,
    "lei-9784": theory_9784,
    "recursos-administrativos": theory_recursos_adm,
    "principios-e-dispensas-inexigibilidades": theory_licitacao_principios,
    "lei-14133-modalidades-e-fases": theory_14133,
    "contratacao-direta-e-procedimentos-auxiliares": theory_contratacao_direta,
    "contratos-administrativos": theory_contratos,
    "registro-de-precos": theory_srp,
    "conceito-e-classificacao": theory_servicos_conceito,
    "principios-do-servico-publico": theory_principios_servico,
    "delegacao-concessao-permissao": theory_delegacao,
    "parcerias-publico-privadas": theory_ppp,
    "classificacao-dos-bens": theory_bens_class,
    "regime-juridico-dos-bens": theory_regime_bens,
    "afetacao-e-desafetacao": theory_afetacao,
    "uso-de-bens-publicos": theory_uso_bens,
    "limitacoes-administrativas": theory_limitacoes,
    "ocupacao-temporaria-e-requisicao": theory_ocupacao,
    "servidao-administrativa": theory_servidao,
    "desapropriacao": theory_desapropriacao,
    "teoria-do-risco-administrativo": theory_risco,
    "responsabilidade-por-acao-e-omissao": theory_acao_omissao,
    "excludentes-e-direito-de-regresso": theory_excludentes,
    "controle-interno-e-externo": theory_controle_interno,
    "controle-legislativo-e-tribunais-de-contas": theory_tc,
    "controle-judicial": theory_controle_judicial,
    "lei-de-acesso-a-informacao": theory_lai,
    "lei-8429-sujeitos-e-atos": theory_improbidade_sujeitos,
    "sancoes-e-procedimento": theory_improbidade_sancoes,
}


LAWS_DEFAULT = {
    "default": [
        {
            "law_name": "Constituição Federal de 1988",
            "article": "Art. 37",
            "markdown_content": "Marco constitucional da Administração Pública e de seus princípios.",
            "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
            "sort_order": 1,
        }
    ],
    "lei-14133-modalidades-e-fases": [
        {
            "law_name": "Lei nº 14.133/2021",
            "article": "Arts. 28 a 32 e arts. 11 a 17 (visão didática)",
            "markdown_content": "Modalidades, critérios de julgamento e processo licitatório.",
            "url": "https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/lei/l14133.htm",
            "sort_order": 1,
        }
    ],
    "lei-9784": [
        {
            "law_name": "Lei nº 9.784/1999",
            "article": "Inteiro teor (foco em arts. 1º a 69)",
            "markdown_content": "Processo administrativo no âmbito da Administração Pública Federal.",
            "url": "https://www.planalto.gov.br/ccivil_03/leis/l9784.htm",
            "sort_order": 1,
        }
    ],
    "lei-8112-pontos-recorrentes": [
        {
            "law_name": "Lei nº 8.112/1990",
            "article": "Regime jurídico dos servidores federais",
            "markdown_content": "Direitos, deveres, provimento, vacância e regime disciplinar dos servidores civis federais.",
            "url": "https://www.planalto.gov.br/ccivil_03/leis/l8112cons.htm",
            "sort_order": 1,
        }
    ],
    "lei-de-acesso-a-informacao": [
        {
            "law_name": "Lei nº 12.527/2011",
            "article": "Arts. 1º a 45 (estrutura geral)",
            "markdown_content": "Regula o acesso a informações previsto na Constituição.",
            "url": "https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12527.htm",
            "sort_order": 1,
        }
    ],
    "lei-8429-sujeitos-e-atos": [
        {
            "law_name": "Lei nº 8.429/1992",
            "article": "Com alterações da Lei 14.230/2021",
            "markdown_content": "Define atos de improbidade, sujeitos e elementos típicos.",
            "url": "https://www.planalto.gov.br/ccivil_03/leis/l8429.htm",
            "sort_order": 1,
        }
    ],
    "sancoes-e-procedimento": [
        {
            "law_name": "Lei nº 8.429/1992",
            "article": "Sanções e procedimento (redação atual)",
            "markdown_content": "Sanções, prazos e disciplina processual da ação de improbidade.",
            "url": "https://www.planalto.gov.br/ccivil_03/leis/l8429.htm",
            "sort_order": 1,
        }
    ],
    "parcerias-publico-privadas": [
        {
            "law_name": "Lei nº 11.079/2004",
            "article": "Arts. 1º a 5º",
            "markdown_content": "Normas gerais de PPP (patrocinada e administrativa).",
            "url": "https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2004/lei/l11079.htm",
            "sort_order": 1,
        }
    ],
    "consorcios-e-convenios": [
        {
            "law_name": "Lei nº 11.107/2005",
            "article": "Arts. 1º a 6º",
            "markdown_content": "Normas gerais de contratação de consórcios públicos.",
            "url": "https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2005/lei/l11107.htm",
            "sort_order": 1,
        }
    ],
    "desapropriacao": [
        {
            "law_name": "Constituição Federal de 1988",
            "article": "Art. 5º, XXIV; arts. 182 e 184",
            "markdown_content": "Fundamento constitucional da desapropriação e hipóteses especiais.",
            "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
            "sort_order": 1,
        }
    ],
    "teoria-do-risco-administrativo": [
        {
            "law_name": "Constituição Federal de 1988",
            "article": "Art. 37, § 6º",
            "markdown_content": "Responsabilidade civil objetiva das pessoas jurídicas de direito público e das de direito privado prestadoras de serviço público.",
            "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
            "sort_order": 1,
        }
    ],
}


def make_generic_sections(sub: dict, idx: int, theory_md: str) -> dict:
    name = sub["name"]
    slug = sub["slug"]
    laws = LAWS_DEFAULT.get(slug, LAWS_DEFAULT["default"])
    return {
        "theory": {"markdown_content": theory_md},
        "objectives": [
            {
                "code": code_for(idx, "01"),
                "title": f"Compreender os conceitos centrais de: {name}",
                "description": "Dominar a definição e os elementos cobrados em prova.",
                "bloom_level": 2,
                "sort_order": 1,
            },
            {
                "code": code_for(idx, "02"),
                "title": f"Aplicar {name} em situações típicas de concurso",
                "description": "Resolver casos práticos e enunciados objetivos.",
                "bloom_level": 3,
                "sort_order": 2,
            },
            {
                "code": code_for(idx, "03"),
                "title": f"Diferenciar pegadinhas recorrentes sobre {name}",
                "description": "Evitar confusões clássicas de banca.",
                "bloom_level": 4,
                "sort_order": 3,
            },
        ],
        "examples": [
            {
                "title": f"Caso aplicado — {name}",
                "sort_order": 1,
                "markdown_content": (
                    f":::example Exemplo\n"
                    f"Em um item de prova sobre **{name}**, isole a regra principal do texto teórico, "
                    f"relacione ao enunciado e elimine alternativas que misturem institutos vizinhos.\n:::"
                ),
            },
            {
                "title": "Leitura de enunciado",
                "sort_order": 2,
                "markdown_content": (
                    "Identifique verbos como “deve”, “pode”, “vedado” e “em regra”: eles alteram a resposta "
                    "mesmo quando o tema está correto em tese."
                ),
            },
        ],
        "mistakes": [
            {
                "title": f"Confundir {name} com instituto próximo",
                "sort_order": 1,
                "markdown_content": (
                    f":::alert Pegadinha\n"
                    f"Bancas aproximam **{name}** de figura semelhante. Use o quadro comparativo da teoria "
                    f"antes de marcar.\n:::"
                ),
            },
            {
                "title": "Absolutizar a regra sem exceções legais",
                "sort_order": 2,
                "markdown_content": (
                    "Afirmações com “sempre”/“nunca” costumam cair: verifique se a lei admite exceção "
                    "expressa no tema."
                ),
            },
        ],
        "summary": {
            "markdown_content": (
                f"## Resumo — {name}\n\n"
                f"- Revise a teoria completa deste subassunto.\n"
                f"- Foque nos quadros comparativos e nas atenções marcadas.\n"
                f"- Relacione o tema aos princípios do art. 37, CF, quando couber.\n"
                f"- Refaça exemplos e pegadinhas antes de avançar."
            )
        },
        "laws": laws,
        "jurisprudence": [
            {
                "court": "STF/STJ",
                "summary": (
                    f"A jurisprudência superior reitera a leitura sistemática do tema **{name}** à luz "
                    f"da legalidade, proporcionalidade e primazia do interesse público."
                ),
                "process_number": "Síntese didática — demonstrativo",
                "url": "https://portal.stf.jus.br/",
                "sort_order": 1,
            }
        ],
    }


def enrich_summary_from_theory(theory_md: str, name: str) -> str:
    bullets = []
    for line in theory_md.splitlines():
        s = line.strip()
        if s.startswith("- ") and len(s) < 120:
            bullets.append(s)
        if s.startswith("| ") and "---" not in s and len(bullets) < 6:
            cells = [c.strip() for c in s.strip("|").split("|")]
            if cells and cells[0] and cells[0] not in ("Critério", "Tipo", "Instituto", "Espécie", "Aspecto", "Forma", "Fonte"):
                bullets.append(f"- {cells[0]}" + (f": {cells[1]}" if len(cells) > 1 and cells[1] else ""))
        if len(bullets) >= 5:
            break
    if not bullets:
        bullets = [
            f"- Domine a definição nuclear de {name}.",
            "- Separe regras, exceções e efeitos.",
            "- Relacione o tema aos princípios administrativos.",
        ]
    return f"## Resumo — {name}\n\n" + "\n".join(bullets[:6])


def emit_sql(subtopics: list[dict]) -> str:
    parts = [
        "-- =============================================================================",
        "-- Conteúdo Oficial — Direito Administrativo (todos os subassuntos)",
        "-- Pré-requisito: seed_administrativo.sql + migration official_content_module",
        "-- Idempotente via public.seed_official_subtopic_content (UPSERT / republish)",
        "-- status = published | version = 1",
        "-- =============================================================================",
        "",
    ]
    for idx, sub in enumerate(subtopics, start=1):
        slug = sub["slug"]
        if slug in SPECIFIC:
            payload = build_default(sub, idx, SPECIFIC[slug])
        else:
            fn = THEORY_MAP.get(slug)
            if fn is None:
                raise SystemExit(f"Sem teoria para slug: {slug}")
            theory_md = fn()
            extra = make_generic_sections(sub, idx, theory_md)
            extra["summary"] = {
                "markdown_content": enrich_summary_from_theory(theory_md, sub["name"]),
                "version": 1,
            }
            payload = build_default(sub, idx, extra)

        # Garante version 1 na theory/summary
        payload["theory"]["version"] = 1
        payload["summary"]["version"] = 1

        json_text = json.dumps(payload, ensure_ascii=False, indent=2)
        parts.append(f"select public.seed_official_subtopic_content(")
        parts.append(f"  '{slug}',")
        parts.append(f"  $json$")
        parts.append(json_text)
        parts.append(f"$json$")
        parts.append(f");")
        parts.append("")

    parts.append(f"-- Subassuntos populados: {len(subtopics)}")
    parts.append("")
    return "\n".join(parts)


def main() -> None:
    subs = extract_subtopics()
    if len(subs) != 52:
        raise SystemExit(f"Esperado 52 subassuntos, encontrado {len(subs)}")
    # garantir teoria para todos
    missing = [s["slug"] for s in subs if s["slug"] not in SPECIFIC and s["slug"] not in THEORY_MAP]
    if missing:
        raise SystemExit(f"Slugs sem conteúdo: {missing}")
    sql = emit_sql(subs)
    OUT.write_text(sql, encoding="utf-8")
    print(f"Wrote {OUT} with {len(subs)} subtopics ({OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
