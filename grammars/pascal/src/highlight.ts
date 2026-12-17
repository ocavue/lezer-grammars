import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const pascalHighlighting: NodePropSource = styleTags({
  'AndKw ArrayKw AsKw BeginKw CaseKw ClassKw ConstKw ConstructorKw DestructorKw DivKw DoKw DowntoKw ElseKw EndKw ExceptKw ExternalKw FileKw FinalizationKw FinallyKw ForKw ForwardKw FunctionKw GotoKw IfKw ImplementationKw InKw InheritedKw InitializationKw InterfaceKw IsKw LabelKw LibraryKw ModKw NotKw ObjectKw OfKw OnKw OrKw OtherwiseKw OutKw PackedKw ProcedureKw ProgramKw PropertyKw RaiseKw RecordKw RepeatKw ResourcestringKw SetKw ShlKw ShrKw ThenKw ThreadvarKw ToKw TryKw TypeKw UnitKw UntilKw UsesKw VarKw WhileKw WithKw XorKw Visibility Modifier Accessor':
    tags.keyword,
  Comment: tags.blockComment,
  LineComment: tags.lineComment,
  Directive: tags.meta,
  'String Character': tags.string,
  Number: tags.number,
  Boolean: tags.bool,
  Nil: tags.null,
  Namespace: tags.namespace,
  'TypeName Qualifier': tags.typeName,
  Definition: tags.definition(tags.variableName),
  FunctionName: tags.definition(tags.function(tags.variableName)),
  VariableName: tags.variableName,
  Label: tags.labelName,
  Property: tags.propertyName,
  'AssignOp CompareOp AddOp MulOp "=" "^" "@" ".."': tags.operator,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
  '";" ":" "," "."': tags.punctuation,
})
