/**
 * knowledge_layer/product_publication/ports/channel-matrix-repository.port
 *
 * Port de repositório conceitual da Channel Matrix (PR-PUB-11).
 * Somente leitura estrutural (matriz declarativa — sem mutação de domínio).
 * Implementação in-memory apenas. Sem SQL, sem Storage.
 */

import type { ChannelMatrixReadPort } from './channel-matrix-read.port'

export type { ChannelMatrixReadPort } from './channel-matrix-read.port'
export type { ChannelMatrixRecord } from './channel-matrix-records'

/** Repositório conceitual = Read (matriz seedada; sem Write de domínio). */
export type ChannelMatrixRepositoryPort = ChannelMatrixReadPort
