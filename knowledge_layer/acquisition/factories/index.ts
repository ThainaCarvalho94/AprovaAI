/**

 * knowledge_layer/acquisition/factories — composição-only.

 *

 * PR-KA-09: compõe Acquisition/Source/Validation/Normalization/Extraction/

 * PublicationPreparation wired. Sem Publication Runtime.

 * Applications NÃO importam este diretório (Boundary Freeze).

 */



export { createAcquisitionRuntime } from './create-acquisition-runtime'

export type { AcquisitionRuntimeDeps } from './create-acquisition-runtime'



export const KL_ACQUISITION_FACTORIES = {

  area: 'factories',

  phase: 'PR-KA-09' as const,

  status: 'acquisition-runtime-complete' as const,

  composesOnly: true as const,

  wired: true as const,

  acquisitionJob: true as const,

  validation: true as const,

  normalization: true as const,

  extraction: true as const,

  publicationPreparation: true as const,

  upload: false as const,

  ocr: false as const,

  processing: false as const,

  publication: false as const,

} as const


