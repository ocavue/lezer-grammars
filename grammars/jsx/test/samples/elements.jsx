const empty = <></>
const closed = <input type="text" disabled />
const member = <Menu.Item icon={<Icon name="x" />}>Close</Menu.Item>
const spaced = <svg:circle data-id="1" aria-label='dot' />
const text = <p>Tom &amp; Jerry &#169; {year} it's "quoted"</p>
const spread = <Button {...props} key={id} onClick={() => run(a < b)} />
const nested = (
  <>
    <ul>
      {items.map((item) => item.visible && <li key={item.id}>{item.label}</li>)}
    </ul>
    {...children}
  </>
)
const compare = a < b
