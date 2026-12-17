<template>
  {{#each @rows as |row index|}}
    <Row @label={{concat index ": " row.name}} />
  {{else}}
    {{! No matches }}
    {{yield (hash empty=true count=0)}}
  {{/each}}
</template>
