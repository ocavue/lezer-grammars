import type { LezerTheme } from '../types.ts'

export const theme: LezerTheme = {
  name: 'laserwave',
  type: 'dark',
  fg: '#ffffff',
  bg: '#27212e',
  styles: {
    comment: {
      color: '#91889b',
    },
    variableName: {
      color: '#fff',
    },
    'function(variableName)': {
      color: '#EB64B9',
    },
    typeName: {
      color: '#a96bc0',
    },
    tagName: {
      color: '#74dfc4',
    },
    propertyName: {
      color: '#40b4c4',
    },
    'function(propertyName)': {
      color: '#EB64B9',
    },
    attributeName: {
      color: '#EB64B9',
    },
    className: {
      color: '#a96bc0',
    },
    labelName: {
      color: '#74dfc4',
    },
    namespace: {
      color: '#a96bc0',
    },
    macroName: {
      color: '#EB64B9',
    },
    string: {
      color: '#b4dce7',
    },
    number: {
      color: '#b381c5',
    },
    bool: {
      color: '#ffe261',
    },
    regexp: {
      color: '#b4dce7',
    },
    url: {
      color: '#b4dce7',
    },
    self: {
      color: '#ffe261',
    },
    null: {
      color: '#ffe261',
    },
    atom: {
      color: '#ffe261',
    },
    unit: {
      color: '#40b4c4',
    },
    operatorKeyword: {
      color: '#74dfc4',
    },
    controlKeyword: {
      color: '#40b4c4',
    },
    definitionKeyword: {
      color: '#a96bc0',
    },
    moduleKeyword: {
      color: '#40b4c4',
    },
    operator: {
      color: '#74dfc4',
    },
    derefOperator: {
      color: '#7b6995',
    },
    punctuation: {
      color: '#7b6995',
    },
    heading: {
      color: '#40b4c4',
    },
    contentSeparator: {
      color: '#7b6995',
    },
    list: {
      color: '#7b6995',
    },
    emphasis: {
      color: '#EB64B9',
    },
    strong: {
      color: '#EB64B9',
    },
    link: {
      color: '#b4dce7',
    },
    inserted: {
      color: '#74dfc4',
    },
    deleted: {
      color: '#eb64b9',
    },
    documentMeta: {
      color: '#74dfc4',
    },
    annotation: {
      color: '#74dfc4',
    },
    processingInstruction: {
      color: '#40b4c4',
    },
  },
  displayName: 'LaserWave',
}

export default theme
