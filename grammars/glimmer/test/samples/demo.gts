import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { on } from '@ember/modifier';

interface CartSignature {
  Args: { product: string; price: number };
}

export default class Cart extends Component<CartSignature> {
  @tracked count = 0;

  get total(): number {
    return this.count * this.args.price;
  }

  add = () => this.count++;

  <template>
    <section ...attributes>
      <h2>{{@product}}</h2>
      <button type="button" {{on "click" this.add}}>Add</button>
      {{#if this.count}}
        <output>{{this.count}} items for {{this.total}}</output>
      {{else}}
        <p>Empty cart</p>
      {{/if}}
    </section>
  </template>
}
