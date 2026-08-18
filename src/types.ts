export interface Para {
  text: string
  heading: boolean
}

export interface DiffSeg {
  op: 'eq' | 'del' | 'ins'
  text: string
}

export interface DiffBlock {
  type: 'equal' | 'modify' | 'delete' | 'insert'
  orig?: string
  mod?: string
  segs?: DiffSeg[]
  origHeading?: boolean
  modHeading?: boolean
}

export type ManuscriptStatus = 'selected' | 'rejected' | 'pending' | 'unprocessed'

export interface Manuscript {
  id: string
  batch: string // 'hanjia' | 'shujia'
  title: string
  author: string
  status: ManuscriptStatus
  mark: string | null
  reason: string | null
  origFile: string | null
  modFile: string | null
  origDocx: string | null
  modDocx: string | null
  origParas: Para[] | null
  modParas: Para[] | null
  diff: DiffBlock[] | null
}

export interface Batch {
  id: string
  name: string
}

export interface Dataset {
  batches: Batch[]
  manuscripts: Manuscript[]
}
