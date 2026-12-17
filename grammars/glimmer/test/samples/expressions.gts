type Item<T> = { value: T };
const render = (item: Item<string>) => <template>{{item.value}}</template>;
const wrap = (value: unknown) => value;
wrap(<template><strong>{{if @ok "yes" "no"}}</strong></template>);
