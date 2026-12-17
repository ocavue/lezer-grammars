function hasTag(text) { return /<template>/.test(text); }
const check = text => /<template>/.test(text);
const pattern = check("example") ? /<template>/ : /other/;
const ratio = 6 / 2;
const matches = hasTag(pattern.source) && ratio > 1;
export default <template>{{matches}}</template>;
export const score = text => 1 + /<template>/.test(text);
export const penalty = text => 1 - /<template>/.test(text);
export const missing = text => !/<template>/.test(text);
export const Summary = <template>{{score @text}}</template>;
