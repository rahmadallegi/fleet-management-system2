import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('my-element')
export class MyElement extends LitElement {
  @property()
  greeting = 'Hello';

  @property({ type: Number })
  count = 0;

  render() {
    return html`
      <div class="card">
        <h1>\${this.greeting}, Lit!</h1>
        <button @click=\${this._onClick} part="button">
          Click Count: \${this.count}
        </button>
      </div>
    `;
  }

  _onClick() {
    this.count++;
  }

  static styles = css\`
    :host {
      max-width: 1280px;
      margin: 0 auto;
      padding: 2rem;
      text-align: center;
    }

    .card {
      padding: 2em;
    }

    button {
      border-radius: 8px;
      border: 1px solid transparent;
      padding: 0.6em 1.2em;
      font-size: 1em;
      font-weight: 500;
      font-family: inherit;
      background-color: #1a1a1a;
      cursor: pointer;
      transition: border-color 0.25s;
    }
    button:hover {
      border-color: #646cff;
    }
  \`;
}
