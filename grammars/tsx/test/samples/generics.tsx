interface ListProps<T> {
  items: readonly T[]
  render: (item: T, index: number) => JSX.Element
}

function List<T extends { id: string }>({ items, render }: ListProps<T>) {
  return <ul>{items.map((item, index) => <li key={item.id}>{render(item, index)}</li>)}</ul>
}

const identity = <T,>(value: T): T => value
const element = <List items={users} render={(user) => <b>{user.name as string}</b>} />
const ref = useRef<HTMLDivElement>(null)
const node = ref.current!
const label = (value satisfies string) && <span>{value}</span>
const compare = a < b
