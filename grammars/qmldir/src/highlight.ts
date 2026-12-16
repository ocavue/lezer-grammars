import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const qmldirHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  'module optional plugin classname typeinfo linktarget prefer default import depends export designersupported static system singleton internal Auto':
    tags.keyword,
  'TypeName ClassName': tags.typeName,
  ModuleName: tags.namespace,
  'PluginName TargetName': tags.variableName,
  'Path String': tags.string,
  Escape: tags.escape,
  'Version MajorVersion': tags.number,
})
