/**

 * Storage Adapter placeholder (PR-DOC-02 → PR-DOC-03).

 *

 * Alias de compatibilidade: provisioning vive em SupabaseStorageAdapter.

 * Sem bytes. Sem upload. Nunca importa `@/knowledge_layer`.

 */



import type { StorageAdapterPort } from '../ports/storage-adapter.port'

import { createSupabaseStorageAdapter } from './supabase-storage.adapter'



/**

 * @deprecated Prefer `createSupabaseStorageAdapter` (PR-DOC-03).

 * Mantido para compatibilidade de imports; retorna o adapter provisionado.

 */

export function createStorageAdapterPlaceholder(): StorageAdapterPort {

  return createSupabaseStorageAdapter()

}


