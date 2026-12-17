const Label = <template>{{@name}}</template>;
export default <template>
  <Panel as |panel|>
    <:title><Label @name="Hello {{@user}}" /></:title>
    <:body><panel.Content ...attributes /><@Icon title="Help" /></:body>
  </Panel>
</template>;
