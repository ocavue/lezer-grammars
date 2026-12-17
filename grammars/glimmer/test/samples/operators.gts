const x: number | undefined = 8;
const n = x! / 2;
let i = n;
const half = i++ / 2;
const rest = i-- / 2;
export default <template>{{n}} {{half}} {{rest}}</template>;
