function hasTag(text) { return /<template>/.test(text); }
const check = text => /<template>/.test(text);
const pattern = check("example") ? /<template>/ : /other/;
const ratio = 6 / 2;
const matches = hasTag(pattern.source) && ratio > 1;
export default <template>{{matches}}</template>;
